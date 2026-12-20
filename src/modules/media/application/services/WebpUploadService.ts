import type {
  StorageService,
  UploadedImageResult,
} from "@/modules/media/domain/interfaces/StorageServiceInterfaces";

export class WebpUploadService {
  private readonly storageService: StorageService;

  public constructor(storageService: StorageService) {
    this.storageService = storageService;
  }

  public async uploadImage(params: {
    readonly buffer: Buffer;
    readonly mimeType: string;
    readonly originalFilename: string;
    readonly folder?: string;
  }): Promise<UploadedImageResult> {
    return this.storageService.uploadImage(params);
  }
}
