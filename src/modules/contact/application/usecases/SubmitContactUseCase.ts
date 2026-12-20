import type {
  ContactCategoryType,
  ContactRepository,
  ContactSubmissionRecord,
} from "@/modules/contact/domain/interfaces/ContactInterfaces";
import type { MailerService } from "@/modules/contact/domain/interfaces/MailerInterfaces";

export interface SubmitContactInput {
  readonly type: ContactCategoryType;
  readonly fullName: string;
  readonly email: string;
  readonly phone?: string | null;
  readonly mosqueName?: string | null;
  readonly districtName?: string | null;
  readonly subject: string;
  readonly message: string;
  readonly ipHash?: string | null;
}

export class SubmitContactUseCase {
  private readonly contactRepository: ContactRepository;
  private readonly mailerService: MailerService;

  public constructor(
    contactRepository: ContactRepository,
    mailerService: MailerService,
  ) {
    this.contactRepository = contactRepository;
    this.mailerService = mailerService;
  }

  public async execute(
    input: SubmitContactInput,
  ): Promise<ContactSubmissionRecord> {
    const saved = await this.contactRepository.create({
      type: input.type,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone?.trim() || null,
      mosqueName: input.mosqueName?.trim() || null,
      districtName: input.districtName?.trim() || null,
      subject: input.subject.trim(),
      message: input.message.trim(),
      ipHash: input.ipHash ?? null,
    });

    try {
      await this.mailerService.sendContactNotification({
        submissionId: saved.id,
        type: saved.type,
        fullName: saved.fullName,
        email: saved.email,
        phone: saved.phone,
        mosqueName: saved.mosqueName,
        districtName: saved.districtName,
        subject: saved.subject,
        message: saved.message,
      });
    } catch (error: unknown) {
      console.error(
        "[SubmitContactUseCase] SMTP notification failed (DB record preserved):",
        error instanceof Error ? error.message : String(error),
      );
    }

    return saved;
  }
}
