import { Injectable, Logger } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';

export interface Mail {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/** Sends emails through SMTP (Gmail, Resend, ...), see SMTP_* in .env.example.
 *
 * Without SMTP_HOST nothing is sent: in development the email is written to
 * the log, so its links can still be used.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly from = process.env.MAIL_FROM || process.env.SMTP_USER;
  private readonly transport: Transporter | null = this.createTransport();

  async send(mail: Mail): Promise<void> {
    if (this.transport) {
      await this.transport.sendMail({ from: this.from, ...mail });
      return;
    }
    if (process.env.NODE_ENV === 'production') {
      // Never write reset links to production logs
      this.logger.error(`SMTP_HOST is not set, "${mail.subject}" was not sent`);
      return;
    }
    this.logger.warn(
      `SMTP_HOST is not set, email not sent:\nTo: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}`,
    );
  }

  private createTransport(): Transporter | null {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
    if (!SMTP_HOST) return null;
    const port = Number(SMTP_PORT) || 587;
    return createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      // Never send the password over an unencrypted connection
      requireTLS: !!SMTP_USER && port !== 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
    });
  }
}
