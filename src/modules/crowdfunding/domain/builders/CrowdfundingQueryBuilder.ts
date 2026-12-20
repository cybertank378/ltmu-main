import type { CrowdfundingFilter } from "@/modules/crowdfunding/domain/types/CrowdfundingFilter";

export class CrowdfundingQueryBuilder {
  private filter: CrowdfundingFilter = {};

  public withType(type?: CrowdfundingFilter["type"]): this {
    if (type) {
      this.filter = { ...this.filter, type };
    }
    return this;
  }

  public withMasjidId(masjidId?: string): this {
    if (masjidId?.trim()) {
      this.filter = { ...this.filter, masjidId: masjidId.trim() };
    }
    return this;
  }

  public build(): CrowdfundingFilter {
    return { ...this.filter };
  }
}
