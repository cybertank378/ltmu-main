import { describe, expect, it } from "vitest";
import { CENTRAL_MASJID_ID } from "@/core/constants/finance";
import {
  mapLegacyCampaignToUnifiedCampaign,
  mapLegacyDonationStatusToPaymentStatus,
} from "@/modules/crowdfunding/domain/mappers/DonationBridgeMapper";

describe("DonationBridgeMapper", () => {
  it("memetakan status donasi legacy ke DonationPaymentStatus", () => {
    expect(mapLegacyDonationStatusToPaymentStatus("PENDING")).toBe("PENDING");
    expect(mapLegacyDonationStatusToPaymentStatus("VERIFIED")).toBe("PAID");
    expect(mapLegacyDonationStatusToPaymentStatus("REJECTED")).toBe("FAILED");
  });

  it("memetakan CrowdfundingCampaign ke Campaign bertipe MONEY milik pusat", () => {
    const mapped = mapLegacyCampaignToUnifiedCampaign(
      {
        slug: "renovasi-mushola-al-ikhlas",
        title: "Renovasi Mushola Al-Ikhlas",
        summary: "Penggalangan dana perbaikan atap dan tempat wudhu.",
        targetAmount: 50000000,
        collectedAmount: 12500000,
        status: "ACTIVE",
      },
      "user-superadmin-1",
    );

    expect(mapped).toEqual({
      type: "MONEY",
      title: "Renovasi Mushola Al-Ikhlas",
      slug: "renovasi-mushola-al-ikhlas",
      description: "Penggalangan dana perbaikan atap dan tempat wudhu.",
      creatorUserId: "user-superadmin-1",
      masjidId: CENTRAL_MASJID_ID,
      targetAmount: 50000000,
      collectedAmount: 12500000,
      status: "ACTIVE",
    });
  });
});
