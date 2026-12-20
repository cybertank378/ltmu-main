import { type NextRequest, NextResponse } from "next/server";
import { BaseController } from "@/core/base/BaseController";
import type { PrivateFileService } from "@/modules/files/application/services/PrivateFileService";
import { getAuthenticatedActorFromRequest } from "@/security/AuthContext";

export class PrivateFileController extends BaseController {
  private readonly service: PrivateFileService;

  public constructor(service: PrivateFileService) {
    super();
    this.service = service;
  }

  public async streamDocument(
    request: NextRequest,
    documentId: string,
  ): Promise<NextResponse> {
    const actor = await getAuthenticatedActorFromRequest(request);
    const result = await this.service.readPrivateDocument(actor, documentId);
    if (result.isFailure) {
      return this.fail(result.getError());
    }

    const file = result.getValue();
    return new NextResponse(new Uint8Array(file.buffer), {
      status: 200,
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": `inline; filename="${file.safeFileName}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
}
