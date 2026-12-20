import type { Result, ResultError } from "@/core/base/Result";
import type { FinanceRepository } from "@/modules/finance/domain/interfaces/FinanceRepository";
import type {
  AssetHibahSyncResult,
  PublishAssetToHibahCommand,
  PublishAssetToHibahUseCase,
} from "@/modules/inventory/application/usecases/PublishAssetToHibahUseCase";
import type {
  BookFacilityCommand,
  BookFacilityUseCase,
  FacilityBookingOutput,
} from "@/modules/operations/application/usecases/BookFacilityUseCase";
import type {
  RedeemQurbanCouponCommand,
  RedeemQurbanCouponOutput,
  RedeemQurbanCouponUseCase,
} from "@/modules/qurban/application/usecases/RedeemQurbanCouponUseCase";

export interface TvSummaryPayload {
  readonly masjidName: string;
  readonly operasionalBalance: number;
  readonly pembangunanBalance: number;
  readonly yatimBalance: number;
  readonly sosialBalance: number;
  readonly runningText: string;
}

export class PremiumEcosystemService {
  private readonly redeemQurbanUseCase: RedeemQurbanCouponUseCase;
  private readonly publishAssetUseCase: PublishAssetToHibahUseCase;
  private readonly bookFacilityUseCase: BookFacilityUseCase;
  private readonly financeRepository: FinanceRepository;

  public constructor(deps: {
    redeemQurbanUseCase: RedeemQurbanCouponUseCase;
    publishAssetUseCase: PublishAssetToHibahUseCase;
    bookFacilityUseCase: BookFacilityUseCase;
    financeRepository: FinanceRepository;
  }) {
    this.redeemQurbanUseCase = deps.redeemQurbanUseCase;
    this.publishAssetUseCase = deps.publishAssetUseCase;
    this.bookFacilityUseCase = deps.bookFacilityUseCase;
    this.financeRepository = deps.financeRepository;
  }

  public redeemQurbanCoupon(
    cmd: RedeemQurbanCouponCommand,
  ): Promise<Result<RedeemQurbanCouponOutput, ResultError>> {
    return this.redeemQurbanUseCase.execute(cmd);
  }

  public publishAssetToHibah(
    cmd: PublishAssetToHibahCommand,
  ): Promise<Result<AssetHibahSyncResult, ResultError>> {
    return this.publishAssetUseCase.execute(cmd);
  }

  public bookFacility(
    cmd: BookFacilityCommand,
  ): Promise<Result<FacilityBookingOutput, ResultError>> {
    return this.bookFacilityUseCase.execute(cmd);
  }

  public async getTvSummary(masjidId?: string): Promise<TvSummaryPayload> {
    if (!masjidId) {
      return {
        masjidName: "Masjid Jami LTMNU Kota Tangerang",
        operasionalBalance: 0,
        pembangunanBalance: 0,
        yatimBalance: 0,
        sosialBalance: 0,
        runningText:
          "Luruskan dan rapatkan shaf sholat berjamaah • Mohon nonaktifkan nada dering ponsel saat di dalam masjid.",
      };
    }

    const balances = await this.financeRepository.getWalletBalances(masjidId);
    const lookup = new Map(balances.map((b) => [b.walletType, b.balance]));

    return {
      masjidName: "Masjid Terverifikasi LTMNU Kota Tangerang",
      operasionalBalance: lookup.get("OPERASIONAL") ?? 0,
      pembangunanBalance: lookup.get("PEMBANGUNAN") ?? 0,
      yatimBalance: lookup.get("YATIM") ?? 0,
      sosialBalance: lookup.get("SOSIAL") ?? 0,
      runningText:
        "Transparansi Kas Real-Time • Luruskan dan rapatkan shaf • Kajian Rutin Ahlussunnah wal Jamaah setiap pekan.",
    };
  }
}
