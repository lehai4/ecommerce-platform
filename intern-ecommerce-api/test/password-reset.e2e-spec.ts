import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import { ExceptionInterceptor } from 'src/common/interceptors/exception.interceptor';
import { Mail, MailService } from 'src/common/mail/mail.service';
import { PrismaService } from 'src/prisma/prisma.service';
import request from 'supertest';

const email = 'tester0@example.com';
const oldPassword = 'abc123456';
const newPassword = 'newpass789';

describe('Password reset (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let mails: Mail[];
  let mailFails: boolean;
  let failedMails: number;

  const post = (path: string, body: object) =>
    request(app.getHttpServer()).post(path).send(body);
  const login = (password: string) => post('/login', { email, password });
  const tokenOf = (mail: Mail) => mail.text.match(/#token=([\w-]+)/)[1];

  /** The email is sent in the background, so wait until it settles */
  const waitFor = async (check: () => boolean | Promise<boolean>) => {
    for (let i = 0; i < 100; i++) {
      if (await check()) return;
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    throw new Error('Timed out');
  };
  const settle = () => new Promise((resolve) => setTimeout(resolve, 300));

  const requestToken = async (): Promise<string> => {
    const before = mails.length;
    await post('/password/forgot', { email }).expect(204);
    await waitFor(() => mails.length > before);
    return tokenOf(mails[mails.length - 1]);
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MailService)
      .useValue({
        send: async (mail: Mail) => {
          if (mailFails) {
            failedMails++;
            throw new Error('SMTP is down');
          }
          mails.push(mail);
        },
      })
      .compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalInterceptors(new ExceptionInterceptor());
    await app.init();
    prisma = app.get<PrismaService>(PrismaService);
  });

  beforeEach(async () => {
    mails = [];
    mailFails = false;
    failedMails = 0;
    await prisma.user.deleteMany();
    await post('/user', { email, password: oldPassword }).expect(201);
  });

  afterAll(async () => {
    await prisma.user.deleteMany();
    await prisma.$disconnect();
    await app.close();
  });

  it('should change the password, sign out all sessions and work once', async () => {
    const { refreshToken } = (await login(oldPassword).expect(200)).body;
    const other = await requestToken();
    const token = await requestToken();
    expect(mails[1].to).toBe(email);

    await post('/password/reset', { token, password: newPassword }).expect(204);

    await login(oldPassword).expect(401);
    await post('/refresh', { refreshToken }).expect(401);
    await login(newPassword).expect(200);

    // Neither this link nor the other open one works any more
    await post('/password/reset', { token, password: 'another123' }).expect(
      400,
    );
    await post('/password/reset', {
      token: other,
      password: 'another123',
    }).expect(400);

    await waitFor(() => mails.length === 3);
    expect(mails[2].subject).toBe('Your password was changed');
  });

  it('should let only one of two simultaneous resets win', async () => {
    // A race does not show every time, so try it a few times
    for (let i = 0; i < 5; i++) {
      const token = await requestToken();
      const results = await Promise.all(
        ['first12345', 'second12345'].map((password) =>
          post('/password/reset', { token, password }),
        ),
      );
      expect(results.map((r) => r.status).sort()).toEqual([204, 400]);
      // The background "password changed" email must not mix with the next link
      await waitFor(() => mails.length === 2 * (i + 1));
    }
  });

  it('should send admins to the admin site and customers to the shop', async () => {
    // The first account is an admin
    await requestToken();
    await prisma.user.update({ where: { email }, data: { role: 'USER' } });
    const token = await requestToken();
    expect(mails.map((m) => m.subject)).toEqual([
      'Reset your password',
      'Đặt lại mật khẩu',
    ]);
    expect(mails[0].text).toContain('/auth/reset-password#token=');
    expect(mails[1].text).toContain('/dat-lai-mat-khau#token=');
    await post('/password/reset', { token, password: newPassword }).expect(204);
  });

  it('should store only a hash of the token', async () => {
    const token = await requestToken();
    const [row] = await prisma.passwordReset.findMany();
    expect(row.tokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(row.tokenHash).not.toBe(token);
    await post('/password/reset', {
      token: row.tokenHash,
      password: newPassword,
    }).expect(400);
  });

  it('should answer the same for unknown and locked accounts, without an email', async () => {
    await post('/password/forgot', { email: 'nobody@example.com' }).expect(204);
    await prisma.user.update({
      where: { email },
      data: { blockedAt: new Date() },
    });
    await post('/password/forgot', { email }).expect(204);
    await settle();
    expect(mails).toHaveLength(0);
  });

  it('should refuse expired links, locked accounts and weak passwords', async () => {
    const token = await requestToken();
    await post('/password/reset', { token, password: 'short' }).expect(400);

    await prisma.user.update({
      where: { email },
      data: { blockedAt: new Date() },
    });
    await post('/password/reset', { token, password: newPassword }).expect(400);
    await prisma.user.update({ where: { email }, data: { blockedAt: null } });

    await prisma.passwordReset.updateMany({ data: { expiresAt: new Date(0) } });
    await post('/password/reset', { token, password: newPassword }).expect(400);
    await login(oldPassword).expect(200);
  });

  it('should stop sending after 3 open links', async () => {
    for (let i = 0; i < 3; i++) await requestToken();
    await post('/password/forgot', { email }).expect(204);
    await settle();
    expect(mails).toHaveLength(3);
  });

  it('should not count a link that could not be sent', async () => {
    mailFails = true;
    await post('/password/forgot', { email }).expect(204);
    await waitFor(() => failedMails === 1);
    await waitFor(async () => (await prisma.passwordReset.count()) === 0);
    mailFails = false;
    await requestToken();
  });
});
