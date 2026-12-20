import { describe, expect, it } from "vitest";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "@/modules/auth/infrastructure/validators/authValidators";

describe("SSO Auth Zod Validators", () => {
  it("should validate a complete registration payload including MUSHOLLA type", () => {
    // Arrange
    const payload = {
      managerName: "Ahmad Fauzi",
      email: "takmir@masjid-alikhlas.id",
      phone: "081234567890",
      username: "ahmad.fauzi",
      password: "PasswordKuat123",
      worshipPlaceType: "MUSHOLLA",
      mosqueName: "Musholla Al-Ikhlas",
      districtCode: "367101",
      subDistrictCode: "3671011001",
      fullAddress: "Jl. Raya Batuceper No. 12, Kota Tangerang",
    };

    // Act
    const result = registerSchema.safeParse(payload);

    // Assert
    expect(result.success).toBe(true);
  });

  it("should reject verify-email when OTP is not 6 digits", () => {
    // Arrange
    const invalidPayload = {
      email: "takmir@masjid-alikhlas.id",
      otp: "1234",
    };

    // Act
    const result = verifyEmailSchema.safeParse(invalidPayload);

    // Assert
    expect(result.success).toBe(false);
  });

  it("should validate forgot-password, reset-password, and change-password payloads", () => {
    // Arrange
    const forgot = { email: "admin@ltmnukotatangerang.com" };
    const reset = {
      email: "admin@ltmnukotatangerang.com",
      otp: "654321",
      newPassword: "NewStrongPassword123",
      confirmPassword: "NewStrongPassword123",
    };
    const change = {
      currentPassword: "OldPassword123",
      newPassword: "NewStrongPassword123",
      confirmPassword: "NewStrongPassword123",
    };

    // Act
    const forgotResult = forgotPasswordSchema.safeParse(forgot);
    const resetResult = resetPasswordSchema.safeParse(reset);
    const changeResult = changePasswordSchema.safeParse(change);

    // Assert
    expect(forgotResult.success).toBe(true);
    expect(resetResult.success).toBe(true);
    expect(changeResult.success).toBe(true);
  });
});
