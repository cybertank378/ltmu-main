import { describe, expect, it, vi } from "vitest";
import { SubmitContactUseCase } from "../../../src/modules/contact/application/usecases/SubmitContactUseCase";
import type {
  ContactRepository,
  ContactSubmissionRecord,
} from "../../../src/modules/contact/domain/interfaces/ContactInterfaces";
import type { MailerService } from "../../../src/modules/contact/domain/interfaces/MailerInterfaces";

describe("SubmitContactUseCase", () => {
  it("should save contact submission and trigger SMTP mailer notification", async () => {
    // Arrange
    const savedRecord: ContactSubmissionRecord = {
      id: "contact-1",
      type: "TAKMIR_REGISTRATION",
      fullName: "Ust. Hasan Basri",
      email: "hasan@masjid.id",
      phone: "08123456789",
      mosqueName: "Masjid Jami Al-Falah",
      districtName: "Cipondoh",
      subject: "Pendaftaran Takmir Masjid",
      message: "Mohon verifikasi pendaftaran masjid kami.",
      status: "NEW",
      repliedById: null,
      repliedAt: null,
      createdAt: new Date("2026-06-01T00:00:00.000Z"),
    };
    const contactRepo: ContactRepository = {
      list: vi.fn(),
      findById: vi.fn(),
      create: vi.fn().mockResolvedValue(savedRecord),
      updateStatus: vi.fn(),
    };
    const mailer: MailerService = {
      sendContactNotification: vi.fn().mockResolvedValue(undefined),
    };
    const useCase = new SubmitContactUseCase(contactRepo, mailer);

    // Act
    const result = await useCase.execute({
      type: "TAKMIR_REGISTRATION",
      fullName: "Ust. Hasan Basri",
      email: "HASAN@masjid.id",
      phone: "08123456789",
      mosqueName: "Masjid Jami Al-Falah",
      districtName: "Cipondoh",
      subject: "Pendaftaran Takmir Masjid",
      message: "Mohon verifikasi pendaftaran masjid kami.",
    });

    // Assert
    expect(contactRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "hasan@masjid.id",
        mosqueName: "Masjid Jami Al-Falah",
      }),
    );
    expect(mailer.sendContactNotification).toHaveBeenCalledTimes(1);
    expect(result.id).toBe("contact-1");
  });

  it("should still succeed and return saved DB record even if MailerService throws an error", async () => {
    // Arrange
    const savedRecord: ContactSubmissionRecord = {
      id: "contact-2",
      type: "GENERAL",
      fullName: "Jamaah Tangerang",
      email: "jamaah@email.com",
      phone: null,
      mosqueName: null,
      districtName: null,
      subject: "Pertanyaan Jadwal Kajian",
      message: "Kapan jadwal kajian bulanan di Kecamatan Karawaci?",
      status: "NEW",
      repliedById: null,
      repliedAt: null,
      createdAt: new Date("2026-06-01T00:00:00.000Z"),
    };
    const contactRepo: ContactRepository = {
      list: vi.fn(),
      findById: vi.fn(),
      create: vi.fn().mockResolvedValue(savedRecord),
      updateStatus: vi.fn(),
    };
    const mailer: MailerService = {
      sendContactNotification: vi
        .fn()
        .mockRejectedValue(new Error("SMTP connection refused")),
    };
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const useCase = new SubmitContactUseCase(contactRepo, mailer);

    // Act
    const result = await useCase.execute({
      type: "GENERAL",
      fullName: "Jamaah Tangerang",
      email: "jamaah@email.com",
      subject: "Pertanyaan Jadwal Kajian",
      message: "Kapan jadwal kajian bulanan di Kecamatan Karawaci?",
    });

    // Assert
    expect(result.id).toBe("contact-2");
    expect(mailer.sendContactNotification).toHaveBeenCalledTimes(1);
    expect(consoleSpy).toHaveBeenCalled();
  });
});
