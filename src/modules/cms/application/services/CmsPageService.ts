import type { Result, ResultError } from "@/core/base/Result";
import type { GetCmsLandingPageUseCase } from "@/modules/cms/application/usecases/GetCmsLandingPageUseCase";
import type {
  UpsertCmsPageCommand,
  UpsertCmsPageUseCase,
} from "@/modules/cms/application/usecases/UpsertCmsPageUseCase";
import type { CmsPageResponseDTO } from "@/modules/cms/domain/dto/CmsPageDTO";

export class CmsPageService {
  private readonly getLandingPageUseCase: GetCmsLandingPageUseCase;
  private readonly upsertPageUseCase: UpsertCmsPageUseCase;

  public constructor(deps: {
    getLandingPageUseCase: GetCmsLandingPageUseCase;
    upsertPageUseCase: UpsertCmsPageUseCase;
  }) {
    this.getLandingPageUseCase = deps.getLandingPageUseCase;
    this.upsertPageUseCase = deps.upsertPageUseCase;
  }

  public getPage(params: {
    readonly slug: string;
    readonly locale: string;
    readonly includeDraft?: boolean;
  }): Promise<Result<CmsPageResponseDTO, ResultError>> {
    return this.getLandingPageUseCase.execute(params);
  }

  public upsertPage(
    cmd: UpsertCmsPageCommand,
  ): Promise<Result<CmsPageResponseDTO, ResultError>> {
    return this.upsertPageUseCase.execute(cmd);
  }
}
