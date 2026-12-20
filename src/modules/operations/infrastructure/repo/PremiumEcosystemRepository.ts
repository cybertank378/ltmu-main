import { PrismaTransaction } from "@/libs/PrismaTransaction";
import { prisma } from "@/libs/prisma";
import type { AssetHibahRepository } from "@/modules/inventory/application/usecases/PublishAssetToHibahUseCase";
import type { FacilityBookingRepository } from "@/modules/operations/application/usecases/BookFacilityUseCase";
import type { QurbanCouponRepository } from "@/modules/qurban/application/usecases/RedeemQurbanCouponUseCase";

export function createQurbanRepository(): QurbanCouponRepository {
  return {
    async findByQrHash(couponQrHash) {
      return prisma.qurbanParticipant.findUnique({ where: { couponQrHash } });
    },
    async atomicRedeem({ id, masjidId, redeemedById, redeemedAt }) {
      const updated = await prisma.qurbanParticipant.updateMany({
        where: {
          id,
          masjidId,
          redeemedAt: null,
          status: { not: "DISTRIBUTED" },
        },
        data: {
          status: "DISTRIBUTED",
          redeemedAt,
          redeemedById,
        },
      });
      if (updated.count === 0) {
        return null;
      }
      return prisma.qurbanParticipant.findUnique({ where: { id } });
    },
  };
}

export function createAssetHibahRepository(): AssetHibahRepository {
  const txRunner = new PrismaTransaction(prisma);
  return {
    async findAssetById(assetId) {
      return prisma.masjidAsset.findUnique({ where: { id: assetId } });
    },
    async publishAssetToHibahTransaction(params) {
      return txRunner.run(async (tx) => {
        const campaign = await tx.campaign.create({
          data: {
            type: "GOODS_OFFER",
            title: params.title,
            slug: params.slug,
            description: params.description,
            creatorUserId: params.creatorUserId,
            masjidId: params.asset.masjidId,
            status: "ACTIVE",
            items: {
              create: {
                itemName: params.asset.name,
                category: params.asset.category,
                condition: params.asset.condition,
                qtyTotal: params.qtyToOffer,
                qtyAvailable: params.qtyToOffer,
                unit: params.asset.unit,
                sourceAssetId: params.asset.id,
              },
            },
          },
          include: { items: true },
        });

        await tx.masjidAsset.update({
          where: { id: params.asset.id },
          data: {
            isPublishedToHibah: true,
            linkedCampaignId: campaign.id,
          },
        });

        return {
          assetId: params.asset.id,
          campaignId: campaign.id,
          campaignItemId: campaign.items[0].id,
          sourceAssetId: params.asset.id,
          slug: campaign.slug,
        };
      });
    },
  };
}

export function createFacilityBookingRepository(): FacilityBookingRepository {
  const txRunner = new PrismaTransaction(prisma);
  return {
    async hasOverlappingBooking(masjidId, facilityName, startTime, endTime) {
      const count = await prisma.facilityBooking.count({
        where: {
          masjidId,
          facilityName,
          status: "CONFIRMED",
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
      });
      return count > 0;
    },
    async createBookingWithLedger(params) {
      return txRunner.run(async (tx) => {
        let ledgerId: string | null = null;
        if (params.infaqAmount > 0) {
          const ledger = await tx.financeLedger.create({
            data: {
              masjidId: params.masjidId,
              walletType: "OPERASIONAL",
              type: "IN",
              amount: params.infaqAmount,
              category: "Infaq Reservasi Fasilitas",
              description: `Booking ${params.facilityName} oleh ${params.bookerName}`,
              recordedByUserId: params.recordedByUserId,
              transactionDate: new Date(),
            },
          });
          ledgerId = ledger.id;
        }

        const booking = await tx.facilityBooking.create({
          data: {
            masjidId: params.masjidId,
            facilityName: params.facilityName,
            bookerName: params.bookerName,
            startTime: params.startTime,
            endTime: params.endTime,
            infaqAmount: params.infaqAmount,
            ledgerId,
            status: "CONFIRMED",
          },
        });

        return {
          bookingId: booking.id,
          masjidId: booking.masjidId,
          facilityName: booking.facilityName,
          ledgerId,
          status: "CONFIRMED",
        };
      });
    },
  };
}
