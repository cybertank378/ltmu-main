import { BaseEntity } from "@/core/base/BaseEntity";
import type { CampaignDTO } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";

export class CrowdfundingEntity extends BaseEntity<Omit<CampaignDTO, "id">> {
  private constructor(id: string, props: Omit<CampaignDTO, "id">) {
    super(id, props);
  }

  public static create(dto: CampaignDTO): CrowdfundingEntity {
    const { id, ...props } = dto;
    return new CrowdfundingEntity(id, props);
  }

  public get title(): string {
    return this.props.title;
  }

  public get masjidId(): string {
    return this.props.masjidId;
  }

  public get type(): CampaignDTO["type"] {
    return this.props.type;
  }
}
