import type { PublicationFilter } from "@/modules/publications/domain/types/PublicationFilter";

export class PublicationQueryBuilder {
  private filter: PublicationFilter = {};

  public withCategory(category?: string): this {
    if (category?.trim()) {
      this.filter = { ...this.filter, category: category.trim() };
    }
    return this;
  }

  public withStatus(status?: PublicationFilter["status"]): this {
    if (status) {
      this.filter = { ...this.filter, status };
    }
    return this;
  }

  public withSearch(search?: string): this {
    if (search?.trim()) {
      this.filter = { ...this.filter, search: search.trim() };
    }
    return this;
  }

  public includeDeleted(flag = false): this {
    this.filter = { ...this.filter, includeDeleted: flag };
    return this;
  }

  public build(): PublicationFilter {
    return { ...this.filter };
  }
}
