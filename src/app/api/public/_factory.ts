import {
  PublicPortalController,
  PublicPortalQueryService,
} from "@/modules/directory/infrastructure/http/PublicPortalController";

export function createPublicPortalController(): PublicPortalController {
  const service = new PublicPortalQueryService();
  return new PublicPortalController(service);
}
