import { BaseEntity } from "@/core/base/BaseEntity";
import type { FinanceLedgerDTO } from "@/modules/finance/domain/dto/FinanceDTO";

export class FinanceEntity extends BaseEntity<Omit<FinanceLedgerDTO, "id">> {
  private constructor(id: string, props: Omit<FinanceLedgerDTO, "id">) {
    super(id, props);
  }

  public static create(dto: FinanceLedgerDTO): FinanceEntity {
    const { id, ...props } = dto;
    return new FinanceEntity(id, props);
  }

  public get masjidId(): string {
    return this.props.masjidId;
  }

  public get walletType(): FinanceLedgerDTO["walletType"] {
    return this.props.walletType;
  }

  public get amount(): number {
    return this.props.amount;
  }
}
