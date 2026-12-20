import type { CampaignDTO } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import type { CrowdfundingEntity } from "@/modules/crowdfunding/domain/entities/CrowdfundingEntity";

export function mapCrowdfundingEntityToDTO(
  entity: CrowdfundingEntity,
): CampaignDTO {
  return entity.toObject();
}
