import {
  createPublicationSchema,
  formatPublicationZodErrors,
  listPublicationsQuerySchema,
  publicationStatusSchema,
} from "@/modules/publications/infrastructure/validators/publicationValidators";

export const publicationValidator = {
  publicationStatusSchema,
  createPublicationSchema,
  listPublicationsQuerySchema,
  formatPublicationZodErrors,
};
