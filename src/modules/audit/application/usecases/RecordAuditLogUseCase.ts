import type {
  AuditLogRecord,
  AuditLogRepository,
  CreateAuditLogInput,
} from "@/modules/audit/domain/interfaces/AuditLogInterfaces";

export class RecordAuditLogUseCase {
  private readonly auditLogRepository: AuditLogRepository;

  public constructor(auditLogRepository: AuditLogRepository) {
    this.auditLogRepository = auditLogRepository;
  }

  public async execute(input: CreateAuditLogInput): Promise<AuditLogRecord> {
    return this.auditLogRepository.create(input);
  }
}
