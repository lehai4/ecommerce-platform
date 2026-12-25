import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Role } from '@prisma/client';
import { hash } from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { MailService } from 'src/common/mail/mail.service';
import { hashConfig } from 'src/config/hash.config';
import { UserService } from 'src/models/user/user.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { table } from 'src/util/raw-sql';

const VALID_MINUTES = 60;
/** Links that can be open at once, so nobody can flood an inbox */
const MAX_OPEN_LINKS = 3;

/** Page that opens from the email: admins and customers use different sites */
const resetUrl = (isAdmin: boolean) =>
  isAdmin
    ? process.env.PASSWORD_RESET_URL ||
      'http://localhost:5173/auth/reset-password'
    : process.env.SHOP_PASSWORD_RESET_URL ||
      'http://localhost:3000/dat-lai-mat-khau';

const button = (link: string, text: string) =>
  `<p><a href="${link}" style="display:inline-block;padding:12px 20px;border-radius:8px;background:#17130f;color:#ffffff;text-decoration:none">${text}</a></p>`;

/** The admin site is in English, the shop in Vietnamese */
const resetMail = (isAdmin: boolean, link: string) => {
  const [subject, intro, open, action, ignore] = isAdmin
    ? [
        'Reset your password',
        'We received a request to reset the password of your account.',
        `Open this link to choose a new one. It works once, for ${VALID_MINUTES} minutes:`,
        'Choose a new password',
        "If you didn't ask for this, ignore this email. Your password stays the same.",
      ]
    : [
        'Đặt lại mật khẩu',
        'Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.',
        `Mở đường dẫn dưới đây để chọn mật khẩu mới. Đường dẫn dùng được một lần, trong ${VALID_MINUTES} phút:`,
        'Chọn mật khẩu mới',
        'Nếu bạn không yêu cầu, hãy bỏ qua email này. Mật khẩu của bạn không thay đổi.',
      ];
  return {
    subject,
    text: [intro, open, link, ignore].join('\n\n'),
    html: `<p>${intro}</p>\n<p>${open}</p>\n${button(link, action)}\n<p>${ignore}</p>`,
  };
};

const changedMail = (isAdmin: boolean) =>
  isAdmin
    ? {
        subject: 'Your password was changed',
        text: "The password of your account was just changed and all devices were signed out.\n\nIf this wasn't you, reset your password again and contact the shop.",
      }
    : {
        subject: 'Mật khẩu đã được thay đổi',
        text: 'Mật khẩu tài khoản của bạn vừa được thay đổi và mọi thiết bị đã được đăng xuất.\n\nNếu không phải bạn làm, hãy đặt lại mật khẩu lần nữa và liên hệ với shop.',
      };

/** Only the hash is stored: a database leak must not give working links */
const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

/** Lets users choose a new password through a link sent to their email */
@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly userService: UserService,
    private readonly mailService: MailService,
  ) {}

  /** Starts sending the link in the background.
   *
   * The caller learns nothing about the account, neither from the answer nor
   * from how long it takes.
   */
  request(email: string): void {
    this.sendLink(email).catch((error) =>
      this.logger.error(
        `Could not send the password reset email: ${error?.message}`,
      ),
    );
  }

  /** Emails a link, unless the account is unknown, locked or has enough open links */
  async sendLink(email: string): Promise<void> {
    const user = await this.userService.findByEmail(email);
    if (!user || user.blockedAt) return;

    const now = Date.now();
    await this.prisma.passwordReset.deleteMany({
      where: { userId: user.id, expiresAt: { lte: new Date(now) } },
    });
    const open = await this.prisma.passwordReset.count({
      where: { userId: user.id },
    });
    if (open >= MAX_OPEN_LINKS) return;

    const token = randomBytes(32).toString('base64url');
    const { id } = await this.prisma.passwordReset.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(now + VALID_MINUTES * 60_000),
      },
    });

    const isAdmin = user.role === Role.ADMIN;
    // In the fragment, so the token is not sent to web servers or in referrers
    const link = `${resetUrl(isAdmin)}#token=${token}`;
    try {
      await this.mailService.send({
        to: user.email,
        ...resetMail(isAdmin, link),
      });
    } catch (error) {
      // A link nobody received must not count towards the limit
      await this.prisma.passwordReset.deleteMany({ where: { id } });
      throw error;
    }
  }

  /** Sets the new password, closes every open link and signs out all sessions */
  async reset(token: string, password: string): Promise<void> {
    const hashedPassword = await hash(password, hashConfig.saltRounds);

    const user = await this.prisma.$transaction(async (tx) => {
      const request = await tx.passwordReset.findUnique({
        where: { tokenHash: hashToken(token) },
        include: {
          user: { select: { id: true, email: true, role: true, blockedAt: true } },
        },
      });
      // Deleting it first means only one of two simultaneous requests can win.
      // Raw SQL because deleteMany in Prisma 3 returns how many rows it read
      // beforehand, not how many it really deleted.
      const claimed =
        request &&
        (await tx.$executeRaw`DELETE FROM ${table(
          'PasswordReset',
        )} WHERE "id" = ${request.id}`) === 1;
      if (
        !claimed ||
        request.expiresAt <= new Date() ||
        request.user.blockedAt
      ) {
        throw new BadRequestException('This link is invalid or has expired');
      }

      const { id: userId } = request.user;
      await tx.user.update({
        where: { id: userId },
        data: { password: hashedPassword, updatedAt: new Date() },
      });
      await tx.passwordReset.deleteMany({ where: { userId } });
      await tx.userTokens.deleteMany({ where: { userId } });
      return request.user;
    });

    this.mailService
      .send({ to: user.email, ...changedMail(user.role === Role.ADMIN) })
      .catch((error) =>
        this.logger.error(
          `Could not send the password changed email: ${error?.message}`,
        ),
      );
  }
}
