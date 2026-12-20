import type { Result, ResultError } from "@/core/base/Result";
import type { CmsActor } from "@/modules/cms/domain/policies/CmsAuthorizationPolicy";
import type {
  UploadMediaCommand,
  UploadMediaUseCase,
} from "@/modules/media/application/usecases/UploadMediaUseCase";
import type { MediaResponseDTO } from "@/modules/media/domain/dto/MediaDTO";
import type { MediaRepositoryPort } from "@/modules/media/domain/interfaces/MediaInterfaces";

export class MediaService {
  private readonly repository: MediaRepositoryPort;
  private readonly uploadUseCase: UploadMediaUseCase;

  public constructor(deps: {
    repository: MediaRepositoryPort;
    uploadUseCase: UploadMediaUseCase;
  }) {
    this.repository = deps.repository;
    this.uploadUseCase = deps.uploadUseCase;
  }

  public upload(
    cmd: UploadMediaCommand,
  ): Promise<Result<MediaResponseDTO, ResultError>> {
    return this.uploadUseCase.execute(cmd);
  }

  public list(search?: string): Promise<readonly MediaResponseDTO[]> {
    return this.repository.list(search);
  }

  public async updateAltText(
    actor: CmsActor | null,
    id: string,
    altTextId: string,
    altTextEn: string,
  ): Promise<MediaResponseDTO | null> {
    if (!actor) {
      return null;
    }
    return this.repository.updateAltText(
      id,
      altTextId.trim(),
      altTextEn.trim(),
    );
  }
}
