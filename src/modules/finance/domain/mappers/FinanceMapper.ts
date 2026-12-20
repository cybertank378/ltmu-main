import type { FinanceLedgerDTO } from "@/modules/finance/domain/dto/FinanceDTO";
import type { FinanceEntity } from "@/modules/finance/domain/entities/FinanceEntity";

export function mapFinanceEntityToDTO(entity: FinanceEntity): FinanceLedgerDTO {
  return entity.toObject();
}
