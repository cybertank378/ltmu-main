import { slugifyTitle } from "@/modules/publications/domain/entities/PublicationEntity";

export class PublicationCode {
  public readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static create(raw: string): PublicationCode {
    const normalized = slugifyTitle(raw);
    if (normalized.length < 3) {
      throw new Error("Kode/slug publikasi minimal 3 karakter.");
    }
    return new PublicationCode(normalized);
  }
}
