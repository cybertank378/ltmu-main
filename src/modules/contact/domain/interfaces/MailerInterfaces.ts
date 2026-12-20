export interface ContactNotificationPayload {
  readonly submissionId: string;
  readonly type: string;
  readonly fullName: string;
  readonly email: string;
  readonly phone?: string | null;
  readonly mosqueName?: string | null;
  readonly districtName?: string | null;
  readonly subject: string;
  readonly message: string;
}

export interface MailerService {
  sendContactNotification(payload: ContactNotificationPayload): Promise<void>;
}
