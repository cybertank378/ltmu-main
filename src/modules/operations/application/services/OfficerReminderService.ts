import { formatDateJakarta } from "@/libs/DateUtils";
import { logInfo } from "@/libs/serverLog";

export interface OfficerScheduleItem {
  readonly id: string;
  readonly masjidId: string;
  readonly role: "IMAM" | "KHATIB" | "MUADZIN" | "KAJIAN";
  readonly officerName: string;
  readonly whatsappNumber: string;
  readonly scheduleDate: Date;
  readonly reminderH2Sent: boolean;
  readonly reminderH1Sent: boolean;
}

export interface WhatsAppSenderPort {
  sendTextMessage(toNumber: string, message: string): Promise<boolean>;
}

export interface OfficerReminderDispatchSummary {
  readonly h2SentCount: number;
  readonly h1SentCount: number;
}

export async function dispatchOfficerReminders(
  schedules: readonly OfficerScheduleItem[],
  whatsappSender: WhatsAppSenderPort,
  now = new Date(),
): Promise<OfficerReminderDispatchSummary> {
  let h2SentCount = 0;
  let h1SentCount = 0;

  for (const schedule of schedules) {
    const diffHours =
      (schedule.scheduleDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    const shouldSendH2 =
      !schedule.reminderH2Sent && diffHours > 24 && diffHours <= 48;
    const shouldSendH1 =
      !schedule.reminderH1Sent && diffHours > 0 && diffHours <= 24;

    if (!shouldSendH2 && !shouldSendH1) {
      continue;
    }

    const label = shouldSendH2 ? "H-2" : "H-1";
    const text = `Assalamu'alaikum Ustadz/Bpk ${schedule.officerName}, pengingat ${label} jadwal tugas ${schedule.role} pada ${formatDateJakarta(schedule.scheduleDate)}.`;
    const sent = await whatsappSender.sendTextMessage(
      schedule.whatsappNumber,
      text,
    );

    if (sent) {
      if (shouldSendH2) h2SentCount += 1;
      if (shouldSendH1) h1SentCount += 1;

      logInfo("Officer WhatsApp reminder dispatched", {
        scheduleId: schedule.id,
        masjidId: schedule.masjidId,
        role: schedule.role,
        reminderType: label,
        whatsappNumber: schedule.whatsappNumber,
      });
    }
  }

  return { h2SentCount, h1SentCount };
}
