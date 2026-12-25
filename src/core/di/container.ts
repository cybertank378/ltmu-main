import { env } from "@/core/config/env";
import { CloudflareR2StorageService } from "@/core/utils/CloudflareR2StorageService";
import { createFileStorageService } from "@/core/utils/createFileStorageService";
import { RecordAuditLogUseCase } from "@/modules/audit/application/usecases/RecordAuditLogUseCase";
import { RollbackEntityUseCase } from "@/modules/audit/application/usecases/RollbackEntityUseCase";
import { PrismaAuditLogRepository } from "@/modules/audit/infrastructure/repo/PrismaAuditLogRepository";
import { LoginUseCase } from "@/modules/auth/application/usecases/LoginUseCase";
import { VerifySessionUseCase } from "@/modules/auth/application/usecases/VerifySessionUseCase";
import { PrismaUserRepository } from "@/modules/auth/infrastructure/repo/PrismaUserRepository";
import { Argon2PasswordHasher } from "@/modules/auth/infrastructure/security/Argon2PasswordHasher";
import { JoseTokenService } from "@/modules/auth/infrastructure/security/JoseTokenService";
import { DeleteTransactionUseCase } from "@/modules/cashbook/application/usecases/DeleteTransactionUseCase";
import { GetFinancialSummaryUseCase } from "@/modules/cashbook/application/usecases/GetFinancialSummaryUseCase";
import { RecordTransactionUseCase } from "@/modules/cashbook/application/usecases/RecordTransactionUseCase";
import { PrismaFinanceRepository } from "@/modules/cashbook/infrastructure/repo/PrismaFinanceRepository";
import { SubmitContactUseCase } from "@/modules/contact/application/usecases/SubmitContactUseCase";
import { UpdateContactStatusUseCase } from "@/modules/contact/application/usecases/UpdateContactStatusUseCase";
import type { MailerService } from "@/modules/contact/domain/interfaces/MailerInterfaces";
import { SmtpMailerAdapter } from "@/modules/contact/infrastructure/mail/SmtpMailerAdapter";
import { PrismaContactRepository } from "@/modules/contact/infrastructure/repo/PrismaContactRepository";
import { CreateDonationUseCase } from "@/modules/donation/application/usecases/CreateDonationUseCase";
import { ListActiveCampaignsUseCase } from "@/modules/donation/application/usecases/ListActiveCampaignsUseCase";
import { RejectDonationUseCase } from "@/modules/donation/application/usecases/RejectDonationUseCase";
import { UpsertCampaignUseCase } from "@/modules/donation/application/usecases/UpsertCampaignUseCase";
import { VerifyDonationUseCase } from "@/modules/donation/application/usecases/VerifyDonationUseCase";
import { PrismaCrowdfundingRepository } from "@/modules/donation/infrastructure/repo/PrismaCrowdfundingRepository";
import { DeleteGalleryItemUseCase } from "@/modules/editorial/application/usecases/DeleteGalleryItemUseCase";
import { DeletePostUseCase } from "@/modules/editorial/application/usecases/DeletePostUseCase";
import { SavePostUseCase } from "@/modules/editorial/application/usecases/SavePostUseCase";
import { UpsertGalleryItemUseCase } from "@/modules/editorial/application/usecases/UpsertGalleryItemUseCase";
import { PrismaPublicationRepository } from "@/modules/editorial/infrastructure/repo/PrismaPublicationRepository";
import { DeleteHeroSlideUseCase } from "@/modules/hero/application/usecases/DeleteHeroSlideUseCase";
import { UpsertHeroSlideUseCase } from "@/modules/hero/application/usecases/UpsertHeroSlideUseCase";
import { PrismaHeroSlideRepository } from "@/modules/hero/infrastructure/repo/PrismaHeroSlideRepository";
import type { StorageService } from "@/modules/media/domain/interfaces/StorageServiceInterfaces";
import { WebpCloudflareR2Adapter } from "@/modules/media/infrastructure/storage/WebpCloudflareR2Adapter";
import { LocalStorageAdapter } from "@/modules/media/infrastructure/storage/WebpLocalStorageAdapter";
import { S3StorageAdapter } from "@/modules/media/infrastructure/storage/WebpS3StorageAdapter";
import { DeleteBoardMemberUseCase } from "@/modules/organization/application/usecases/DeleteBoardMemberUseCase";
import { DeleteOrganizationTimelineUseCase } from "@/modules/organization/application/usecases/DeleteOrganizationTimelineUseCase";
import { UpdateOrgProfileUseCase } from "@/modules/organization/application/usecases/UpdateOrgProfileUseCase";
import { UpsertBoardMemberUseCase } from "@/modules/organization/application/usecases/UpsertBoardMemberUseCase";
import { UpsertOrganizationTimelineUseCase } from "@/modules/organization/application/usecases/UpsertOrganizationTimelineUseCase";
import { PrismaBoardMemberRepository } from "@/modules/organization/infrastructure/repo/PrismaBoardMemberRepository";
import { PrismaOrganizationProfileRepository } from "@/modules/organization/infrastructure/repo/PrismaOrganizationProfileRepository";
import { PrismaOrganizationTimelineRepository } from "@/modules/organization/infrastructure/repo/PrismaOrganizationTimelineRepository";
import { DeleteActivityScheduleUseCase } from "@/modules/program/application/usecases/DeleteActivityScheduleUseCase";
import { DeletePriorityProgramUseCase } from "@/modules/program/application/usecases/DeletePriorityProgramUseCase";
import { ListActivitySchedulesUseCase } from "@/modules/program/application/usecases/ListActivitySchedulesUseCase";
import { ListPriorityProgramsUseCase } from "@/modules/program/application/usecases/ListPriorityProgramsUseCase";
import { UpsertActivityScheduleUseCase } from "@/modules/program/application/usecases/UpsertActivityScheduleUseCase";
import { UpsertPriorityProgramUseCase } from "@/modules/program/application/usecases/UpsertPriorityProgramUseCase";
import { PrismaActivityScheduleRepository } from "@/modules/program/infrastructure/repo/PrismaActivityScheduleRepository";
import { PrismaPriorityProgramRepository } from "@/modules/program/infrastructure/repo/PrismaPriorityProgramRepository";
import { UpdateSiteSettingUseCase } from "@/modules/settings/application/usecases/UpdateSiteSettingUseCase";
import { UpdateTakmirDigitalSectionUseCase } from "@/modules/settings/application/usecases/UpdateTakmirDigitalSectionUseCase";
import { PrismaSiteSettingRepository } from "@/modules/settings/infrastructure/repo/PrismaSiteSettingRepository";
import { PrismaTakmirDigitalSectionRepository } from "@/modules/settings/infrastructure/repo/PrismaTakmirDigitalSectionRepository";

export interface AuthContainer {
  readonly userRepository: PrismaUserRepository;
  readonly passwordHasher: Argon2PasswordHasher;
  readonly tokenService: JoseTokenService;
  readonly loginUseCase: LoginUseCase;
  readonly verifySessionUseCase: VerifySessionUseCase;
}

export interface CmsContainer {
  readonly storageService: StorageService;
  readonly mailerService: MailerService;
  readonly auditLogRepository: PrismaAuditLogRepository;
  readonly heroSlideRepository: PrismaHeroSlideRepository;
  readonly organizationProfileRepository: PrismaOrganizationProfileRepository;
  readonly organizationTimelineRepository: PrismaOrganizationTimelineRepository;
  readonly boardMemberRepository: PrismaBoardMemberRepository;
  readonly siteSettingRepository: PrismaSiteSettingRepository;
  readonly takmirDigitalSectionRepository: PrismaTakmirDigitalSectionRepository;
  readonly priorityProgramRepository: PrismaPriorityProgramRepository;
  readonly activityScheduleRepository: PrismaActivityScheduleRepository;
  readonly crowdfundingRepository: PrismaCrowdfundingRepository;
  readonly financeRepository: PrismaFinanceRepository;
  readonly publicationRepository: PrismaPublicationRepository;
  readonly contactRepository: PrismaContactRepository;
  readonly recordAuditLogUseCase: RecordAuditLogUseCase;
  readonly rollbackEntityUseCase: RollbackEntityUseCase;
  readonly upsertHeroSlideUseCase: UpsertHeroSlideUseCase;
  readonly deleteHeroSlideUseCase: DeleteHeroSlideUseCase;
  readonly updateOrgProfileUseCase: UpdateOrgProfileUseCase;
  readonly upsertBoardMemberUseCase: UpsertBoardMemberUseCase;
  readonly deleteBoardMemberUseCase: DeleteBoardMemberUseCase;
  readonly upsertOrganizationTimelineUseCase: UpsertOrganizationTimelineUseCase;
  readonly deleteOrganizationTimelineUseCase: DeleteOrganizationTimelineUseCase;
  readonly updateSiteSettingUseCase: UpdateSiteSettingUseCase;
  readonly updateTakmirDigitalSectionUseCase: UpdateTakmirDigitalSectionUseCase;
  readonly upsertPriorityProgramUseCase: UpsertPriorityProgramUseCase;
  readonly deletePriorityProgramUseCase: DeletePriorityProgramUseCase;
  readonly listPriorityProgramsUseCase: ListPriorityProgramsUseCase;
  readonly upsertActivityScheduleUseCase: UpsertActivityScheduleUseCase;
  readonly deleteActivityScheduleUseCase: DeleteActivityScheduleUseCase;
  readonly listActivitySchedulesUseCase: ListActivitySchedulesUseCase;
  readonly upsertCampaignUseCase: UpsertCampaignUseCase;
  readonly listActiveCampaignsUseCase: ListActiveCampaignsUseCase;
  readonly createDonationUseCase: CreateDonationUseCase;
  readonly verifyDonationUseCase: VerifyDonationUseCase;
  readonly rejectDonationUseCase: RejectDonationUseCase;
  readonly recordTransactionUseCase: RecordTransactionUseCase;
  readonly deleteTransactionUseCase: DeleteTransactionUseCase;
  readonly getFinancialSummaryUseCase: GetFinancialSummaryUseCase;
  readonly savePostUseCase: SavePostUseCase;
  readonly deletePostUseCase: DeletePostUseCase;
  readonly upsertGalleryItemUseCase: UpsertGalleryItemUseCase;
  readonly deleteGalleryItemUseCase: DeleteGalleryItemUseCase;
  readonly submitContactUseCase: SubmitContactUseCase;
  readonly updateContactStatusUseCase: UpdateContactStatusUseCase;
}

let cachedAuthContainer: AuthContainer | null = null;
let cachedCmsContainer: CmsContainer | null = null;

function createStorageService(): StorageService {
  const fileStorage = createFileStorageService(process.env);
  if (fileStorage instanceof CloudflareR2StorageService) {
    const publicBaseUrl =
      env.R2_PUBLIC_URL ?? process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
    return new WebpCloudflareR2Adapter(fileStorage, publicBaseUrl);
  }

  if (
    env.STORAGE_DRIVER === "s3" &&
    env.S3_BUCKET &&
    env.S3_ACCESS_KEY_ID &&
    env.S3_SECRET_ACCESS_KEY &&
    env.S3_PUBLIC_URL
  ) {
    return new S3StorageAdapter({
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      bucket: env.S3_BUCKET,
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      publicUrl: env.S3_PUBLIC_URL,
    });
  }

  if (env.NODE_ENV === "production" && env.STORAGE_DRIVER === "r2") {
    throw new Error(
      "STORAGE_DRIVER=r2 di produksi gagal menginisialisasi CloudflareR2StorageService. Periksa variabel R2_* di Environment Variables.",
    );
  }

  return new LocalStorageAdapter();
}

export function getAuthContainer(): AuthContainer {
  if (cachedAuthContainer) {
    return cachedAuthContainer;
  }

  const userRepository = new PrismaUserRepository();
  const passwordHasher = new Argon2PasswordHasher();
  const tokenService = new JoseTokenService(env.JWT_SECRET, "8h");

  cachedAuthContainer = {
    userRepository,
    passwordHasher,
    tokenService,
    loginUseCase: new LoginUseCase(
      userRepository,
      passwordHasher,
      tokenService,
    ),
    verifySessionUseCase: new VerifySessionUseCase(
      tokenService,
      userRepository,
    ),
  };

  return cachedAuthContainer;
}

export function getCmsContainer(): CmsContainer {
  if (cachedCmsContainer) {
    return cachedCmsContainer;
  }

  const storageService = createStorageService();
  const mailerService = new SmtpMailerAdapter({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
    from: env.SMTP_FROM,
    adminNotifyEmail: env.ADMIN_NOTIFY_EMAIL,
  });
  const auditLogRepository = new PrismaAuditLogRepository();
  const heroSlideRepository = new PrismaHeroSlideRepository();
  const organizationProfileRepository =
    new PrismaOrganizationProfileRepository();
  const organizationTimelineRepository =
    new PrismaOrganizationTimelineRepository();
  const boardMemberRepository = new PrismaBoardMemberRepository();
  const siteSettingRepository = new PrismaSiteSettingRepository();
  const takmirDigitalSectionRepository =
    new PrismaTakmirDigitalSectionRepository();
  const priorityProgramRepository = new PrismaPriorityProgramRepository();
  const activityScheduleRepository = new PrismaActivityScheduleRepository();
  const crowdfundingRepository = new PrismaCrowdfundingRepository();
  const financeRepository = new PrismaFinanceRepository();
  const publicationRepository = new PrismaPublicationRepository();
  const contactRepository = new PrismaContactRepository();

  const recordAuditLogUseCase = new RecordAuditLogUseCase(auditLogRepository);
  const rollbackEntityUseCase = new RollbackEntityUseCase(auditLogRepository);

  cachedCmsContainer = {
    storageService,
    mailerService,
    auditLogRepository,
    heroSlideRepository,
    organizationProfileRepository,
    organizationTimelineRepository,
    boardMemberRepository,
    siteSettingRepository,
    takmirDigitalSectionRepository,
    priorityProgramRepository,
    activityScheduleRepository,
    crowdfundingRepository,
    financeRepository,
    publicationRepository,
    contactRepository,
    recordAuditLogUseCase,
    rollbackEntityUseCase,
    upsertHeroSlideUseCase: new UpsertHeroSlideUseCase(
      heroSlideRepository,
      recordAuditLogUseCase,
    ),
    deleteHeroSlideUseCase: new DeleteHeroSlideUseCase(
      heroSlideRepository,
      recordAuditLogUseCase,
    ),
    updateOrgProfileUseCase: new UpdateOrgProfileUseCase(
      organizationProfileRepository,
      recordAuditLogUseCase,
    ),
    upsertBoardMemberUseCase: new UpsertBoardMemberUseCase(
      boardMemberRepository,
      recordAuditLogUseCase,
    ),
    deleteBoardMemberUseCase: new DeleteBoardMemberUseCase(
      boardMemberRepository,
      recordAuditLogUseCase,
    ),
    upsertOrganizationTimelineUseCase: new UpsertOrganizationTimelineUseCase(
      organizationTimelineRepository,
      recordAuditLogUseCase,
    ),
    deleteOrganizationTimelineUseCase: new DeleteOrganizationTimelineUseCase(
      organizationTimelineRepository,
      recordAuditLogUseCase,
    ),
    updateSiteSettingUseCase: new UpdateSiteSettingUseCase(
      siteSettingRepository,
      recordAuditLogUseCase,
    ),
    updateTakmirDigitalSectionUseCase: new UpdateTakmirDigitalSectionUseCase(
      takmirDigitalSectionRepository,
      recordAuditLogUseCase,
    ),
    upsertPriorityProgramUseCase: new UpsertPriorityProgramUseCase(
      priorityProgramRepository,
      recordAuditLogUseCase,
    ),
    deletePriorityProgramUseCase: new DeletePriorityProgramUseCase(
      priorityProgramRepository,
      recordAuditLogUseCase,
    ),
    listPriorityProgramsUseCase: new ListPriorityProgramsUseCase(
      priorityProgramRepository,
    ),
    upsertActivityScheduleUseCase: new UpsertActivityScheduleUseCase(
      activityScheduleRepository,
      recordAuditLogUseCase,
    ),
    deleteActivityScheduleUseCase: new DeleteActivityScheduleUseCase(
      activityScheduleRepository,
      recordAuditLogUseCase,
    ),
    listActivitySchedulesUseCase: new ListActivitySchedulesUseCase(
      activityScheduleRepository,
    ),
    upsertCampaignUseCase: new UpsertCampaignUseCase(
      crowdfundingRepository,
      recordAuditLogUseCase,
    ),
    listActiveCampaignsUseCase: new ListActiveCampaignsUseCase(
      crowdfundingRepository,
    ),
    createDonationUseCase: new CreateDonationUseCase(crowdfundingRepository),
    verifyDonationUseCase: new VerifyDonationUseCase(
      crowdfundingRepository,
      recordAuditLogUseCase,
    ),
    rejectDonationUseCase: new RejectDonationUseCase(
      crowdfundingRepository,
      recordAuditLogUseCase,
    ),
    recordTransactionUseCase: new RecordTransactionUseCase(
      financeRepository,
      recordAuditLogUseCase,
    ),
    deleteTransactionUseCase: new DeleteTransactionUseCase(
      financeRepository,
      recordAuditLogUseCase,
    ),
    getFinancialSummaryUseCase: new GetFinancialSummaryUseCase(
      financeRepository,
    ),
    savePostUseCase: new SavePostUseCase(
      publicationRepository,
      recordAuditLogUseCase,
    ),
    deletePostUseCase: new DeletePostUseCase(
      publicationRepository,
      recordAuditLogUseCase,
    ),
    upsertGalleryItemUseCase: new UpsertGalleryItemUseCase(
      publicationRepository,
      recordAuditLogUseCase,
    ),
    deleteGalleryItemUseCase: new DeleteGalleryItemUseCase(
      publicationRepository,
      recordAuditLogUseCase,
    ),
    submitContactUseCase: new SubmitContactUseCase(
      contactRepository,
      mailerService,
    ),
    updateContactStatusUseCase: new UpdateContactStatusUseCase(
      contactRepository,
      recordAuditLogUseCase,
    ),
  };

  return cachedCmsContainer;
}
