import nodemailer from "nodemailer";
import type {
  ContactNotificationPayload,
  MailerService,
} from "@/modules/contact/domain/interfaces/MailerInterfaces";

export interface SmtpMailerConfig {
  readonly host?: string;
  readonly port: number;
  readonly user?: string;
  readonly pass?: string;
  readonly from: string;
  readonly adminNotifyEmail: string;
}

export class SmtpMailerAdapter implements MailerService {
  private readonly config: SmtpMailerConfig;

  public constructor(config: SmtpMailerConfig) {
    this.config = config;
  }

  public async sendContactNotification(
    payload: ContactNotificationPayload,
  ): Promise<void> {
    if (!this.config.host || !this.config.user || !this.config.pass) {
      console.info(
        "[SmtpMailerAdapter] SMTP belum dikonfigurasi. Fallback log notifikasi:",
        {
          to: this.config.adminNotifyEmail,
          submissionId: payload.submissionId,
          type: payload.type,
          subject: payload.subject,
          fromName: payload.fullName,
        },
      );
      return;
    }

    const transporter = nodemailer.createTransport({
      host: this.config.host,
      port: this.config.port,
      secure: this.config.port === 465,
      auth: {
        user: this.config.user,
        pass: this.config.pass,
      },
    });

    const lines = [
      `Kategori: ${payload.type}`,
      `Nama: ${payload.fullName}`,
      `Email: ${payload.email}`,
      ...(payload.phone ? [`Telepon/WA: ${payload.phone}`] : []),
      ...(payload.mosqueName ? [`Nama Masjid: ${payload.mosqueName}`] : []),
      ...(payload.districtName ? [`Kecamatan: ${payload.districtName}`] : []),
      `Subjek: ${payload.subject}`,
      "",
      payload.message,
    ];

    await transporter.sendMail({
      from: this.config.from,
      to: this.config.adminNotifyEmail,
      replyTo: payload.email,
      subject: `[LTMNU Kontak] ${payload.subject}`,
      text: lines.join("\n"),
    });
  }
}
