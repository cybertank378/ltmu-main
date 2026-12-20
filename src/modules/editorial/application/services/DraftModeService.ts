import { draftMode } from "next/headers";
import type { TokenService } from "@/modules/auth/domain/interfaces/TokenServiceInterfaces";

export class DraftModeService {
  private readonly tokenService: TokenService;

  public constructor(tokenService: TokenService) {
    this.tokenService = tokenService;
  }

  public async verifyAdminToken(token: string | undefined): Promise<boolean> {
    if (!token) {
      return false;
    }
    const session = await this.tokenService.verify(token);
    return session !== null;
  }

  public async enableDraftMode(): Promise<void> {
    const draft = await draftMode();
    draft.enable();
  }

  public async disableDraftMode(): Promise<void> {
    const draft = await draftMode();
    draft.disable();
  }

  public sanitizeReturnPath(returnTo: string | null): string {
    if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
      return returnTo;
    }
    return "/dashboard/publikasi";
  }
}
