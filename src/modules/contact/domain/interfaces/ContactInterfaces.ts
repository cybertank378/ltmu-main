export type ContactCategoryType = "GENERAL" | "TAKMIR_REGISTRATION";
export type ContactInboxStatus = "NEW" | "READ" | "REPLIED";

export interface ContactSubmissionRecord {
  readonly id: string;
  readonly type: ContactCategoryType;
  readonly fullName: string;
  readonly email: string;
  readonly phone: string | null;
  readonly mosqueName: string | null;
  readonly districtName: string | null;
  readonly subject: string;
  readonly message: string;
  readonly status: ContactInboxStatus;
  readonly repliedById: string | null;
  readonly repliedAt: Date | null;
  readonly createdAt: Date;
}

export interface CreateContactSubmissionData {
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

export interface ContactRepository {
  list(limit?: number): Promise<readonly ContactSubmissionRecord[]>;
  findById(id: string): Promise<ContactSubmissionRecord | null>;
  create(data: CreateContactSubmissionData): Promise<ContactSubmissionRecord>;
  updateStatus(
    id: string,
    status: ContactInboxStatus,
    repliedById?: string | null,
  ): Promise<ContactSubmissionRecord>;
}
