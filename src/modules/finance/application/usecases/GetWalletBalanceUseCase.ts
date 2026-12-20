import { BaseUseCase } from "@/core/base/BaseUseCase";
import { Result, type ResultError } from "@/core/base/Result";
import {
  type MasjidBalancesSummaryDTO,
  WALLET_TYPES,
  type WalletBalanceDTO,
} from "@/modules/finance/domain/dto/FinanceDTO";
import type { FinanceRepository } from "@/modules/finance/domain/interfaces/FinanceRepository";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export interface GetWalletBalanceCommand {
  readonly actor: AuthenticatedActor | null;
  readonly masjidId: string;
}

export class GetWalletBalanceUseCase extends BaseUseCase<
  GetWalletBalanceCommand,
  MasjidBalancesSummaryDTO
> {
  private readonly repository: FinanceRepository;

  public constructor(repository: FinanceRepository) {
    super();
    this.repository = repository;
  }

  public async execute(
    input: GetWalletBalanceCommand,
  ): Promise<Result<MasjidBalancesSummaryDTO, ResultError>> {
    const auth = validateAuthorization(input.actor, "finance:read", {
      targetMasjidId: input.masjidId,
    });
    if (auth.isFailure) {
      return Result.fail(auth.getError());
    }

    const rawBalances = await this.repository.getWalletBalances(input.masjidId);
    const byWallet = new Map(
      rawBalances.map((item) => [item.walletType, item]),
    );

    const wallets: WalletBalanceDTO[] = WALLET_TYPES.map((walletType) => {
      const existing = byWallet.get(walletType);
      return (
        existing ?? {
          walletType,
          totalIn: 0,
          totalOut: 0,
          balance: 0,
        }
      );
    });

    const grandTotalBalance = wallets.reduce(
      (sum, item) => sum + item.balance,
      0,
    );

    return Result.ok({
      masjidId: input.masjidId,
      wallets,
      grandTotalBalance,
    });
  }
}
