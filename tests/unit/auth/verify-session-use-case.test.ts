import { describe, expect, it, vi } from "vitest";
import {
  InactiveAccountError,
  InvalidSessionError,
  UnauthorizedRoleError,
} from "../../../src/core/errors/AuthError";
import { VerifySessionUseCase } from "../../../src/modules/auth/application/usecases/VerifySessionUseCase";
import { UserEntity } from "../../../src/modules/auth/domain/entities/UserEntity";
import type { TokenService } from "../../../src/modules/auth/domain/interfaces/TokenServiceInterfaces";
import type { UserRepository } from "../../../src/modules/auth/domain/interfaces/UserInterfaces";

function createMocks() {
  const tokenService: TokenService = {
    sign: vi.fn(),
    verify: vi.fn(),
  };

  const userRepository: UserRepository = {
    findByEmail: vi.fn(),
    findById: vi.fn(),
    updateLastLoginAt: vi.fn(),
  };

  return { tokenService, userRepository };
}

describe("VerifySessionUseCase", () => {
  it("should return PublicUser when token is valid and role is authorized", async () => {
    // Arrange
    const { tokenService, userRepository } = createMocks();
    const bendahara = new UserEntity({
      id: "user-bendahara-1",
      name: "Bendahara PC LTMNU",
      email: "bendahara@ltmnukotatangerang.com",
      passwordHash: "$argon2id$hashed-secret",
      role: "ADMIN_LTMNU",
      isActive: true,
      lastLoginAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    vi.mocked(tokenService.verify).mockResolvedValue({
      sub: "user-bendahara-1",
      email: "bendahara@ltmnukotatangerang.com",
      role: "ADMIN_LTMNU",
    });
    vi.mocked(userRepository.findById).mockResolvedValue(bendahara);
    const useCase = new VerifySessionUseCase(tokenService, userRepository);

    // Act
    const user = await useCase.execute({
      token: "valid-jwt-token",
      allowedRoles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
    });

    // Assert
    expect(user.id).toBe("user-bendahara-1");
    expect(user.role).toBe("ADMIN_LTMNU");
    expect("passwordHash" in user).toBe(false);
  });

  it("should throw InvalidSessionError when token verification returns null", async () => {
    // Arrange
    const { tokenService, userRepository } = createMocks();
    vi.mocked(tokenService.verify).mockResolvedValue(null);
    const useCase = new VerifySessionUseCase(tokenService, userRepository);

    // Act & Assert
    await expect(
      useCase.execute({
        token: "tampered-or-expired-token",
      }),
    ).rejects.toThrow(InvalidSessionError);
    expect(userRepository.findById).not.toHaveBeenCalled();
  });

  it("should throw InactiveAccountError when user from session is deactivated", async () => {
    // Arrange
    const { tokenService, userRepository } = createMocks();
    const inactiveEditor = new UserEntity({
      id: "user-editor-1",
      name: "Editor Nonaktif",
      email: "editor@ltmnukotatangerang.com",
      passwordHash: "$argon2id$hashed-secret",
      role: "ADMIN_LTMNU",
      isActive: false,
      lastLoginAt: null,
    });
    vi.mocked(tokenService.verify).mockResolvedValue({
      sub: "user-editor-1",
      email: "editor@ltmnukotatangerang.com",
      role: "ADMIN_LTMNU",
    });
    vi.mocked(userRepository.findById).mockResolvedValue(inactiveEditor);
    const useCase = new VerifySessionUseCase(tokenService, userRepository);

    // Act & Assert
    await expect(
      useCase.execute({
        token: "valid-token-inactive-user",
      }),
    ).rejects.toThrow(InactiveAccountError);
  });

  it("should throw UnauthorizedRoleError when user role is not in allowedRoles", async () => {
    // Arrange
    const { tokenService, userRepository } = createMocks();
    const author = new UserEntity({
      id: "user-author-1",
      name: "Author Artikel",
      email: "author@ltmnukotatangerang.com",
      passwordHash: "$argon2id$hashed-secret",
      role: "ADMIN_LTMNU",
      isActive: true,
      lastLoginAt: null,
    });
    vi.mocked(tokenService.verify).mockResolvedValue({
      sub: "user-author-1",
      email: "author@ltmnukotatangerang.com",
      role: "ADMIN_LTMNU",
    });
    vi.mocked(userRepository.findById).mockResolvedValue(author);
    const useCase = new VerifySessionUseCase(tokenService, userRepository);

    // Act & Assert
    await expect(
      useCase.execute({
        token: "valid-author-token",
        allowedRoles: ["SUPER_ADMIN"],
      }),
    ).rejects.toThrow(UnauthorizedRoleError);
  });
});
