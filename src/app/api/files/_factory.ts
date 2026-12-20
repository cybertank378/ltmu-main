import { PrivateFileService } from "@/modules/files/application/services/PrivateFileService";
import { PrivateFileController } from "@/modules/files/infrastructure/http/PrivateFileController";
import { PrivateFileRepository } from "@/modules/files/infrastructure/repo/PrivateFileRepository";
import { PrismaAuditLogger } from "@/security/auditLogger";

export function createPrivateFileController(): PrivateFileController {
  const repository = new PrivateFileRepository();
  const auditLogger = new PrismaAuditLogger();
  const service = new PrivateFileService(repository, auditLogger);
  return new PrivateFileController(service);
}
