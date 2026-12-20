import { slugifyTitle } from "@/modules/publications/domain/entities/PublicationEntity";

export class CrowdfundingCode {
  public readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static create(raw: string): CrowdfundingCode {
    const slug = slugifyTitle(raw);
    if (slug.length < 3) {
      throw new Error("Kode campaign crowdfunding minimal 3 karakter.");
    }
    return new CrowdfundingCode(slug);
  }
}
