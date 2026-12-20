import type { FinanceFilter } from "@/modules/finance/domain/types/FinanceFilter";

export class FinanceQueryBuilder {
  private filter: FinanceFilter;

  public constructor(masjidId: string) {
    this.filter = { masjidId };
  }

  public withWallet(walletType?: FinanceFilter["walletType"]): this {
    if (walletType) {
      this.filter = { ...this.filter, walletType };
    }
    return this;
  }

  public withPeriod(periodStart: Date, periodEnd: Date): this {
    this.filter = { ...this.filter, periodStart, periodEnd };
    return this;
  }

  public build(): FinanceFilter {
    return { ...this.filter };
  }
}
