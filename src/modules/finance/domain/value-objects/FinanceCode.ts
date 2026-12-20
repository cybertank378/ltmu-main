import type { WalletType } from "@/modules/finance/domain/dto/FinanceDTO";

export class FinanceCode {
  public readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static forWallet(
    masjidId: string,
    walletType: WalletType,
  ): FinanceCode {
    return new FinanceCode(`KAS-${masjidId.toUpperCase()}-${walletType}`);
  }
}
