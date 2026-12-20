import { describe, expect, it, vi } from "vitest";
import {
  InactiveAccountError,
  InvalidCredentialsError,
} from "../../../src/core/errors/AuthError";
import { LoginUseCase } from "../../../src/modules/auth/application/usecases/LoginUseCase";
import { UserEntity } from "../../../src/modules/auth/domain/entities/UserEntity";
import type { PasswordHasher } from "../../../src/modules/auth/domain/interfaces/PasswordHasherInterfaces";
import type { TokenService } from "../../../src/modules/auth/domain/interfaces/TokenServiceInterfaces";
import type { UserRepository } from "../../../src/modules/auth/domain/interfaces/UserInterfaces";

function createMocks() {
  const userRepository: UserRepository = {
    findByEmail: vi.fn(),
    findById: vi.fn(),
    updateLastLoginAt: vi.fn(),
  };

  const passwordHasher: PasswordHasher = {
    hash: vi.fn(),
    verify: vi.fn(),
  };

  const tokenService: TokenService = {
    sign: vi.fn(),
    verify: vi.fn(),
  };

  return { userRepository, passwordHasher, tokenService };
}

describe("LoginUseCase", () => {
  it("should authenticate active user with valid credentials and return token without passwordHash", async () => {
    // Arrange
    const { userRepository, passwordHasher, tokenService } = createMocks();
    const activeUser = new UserEntity({
      id: "user-admin-1",
      name: "Super Admin LTMNU",
      email: "admin@ltmnukotatangerang.com",
      passwordHash: "$argon2id$hashed-secret",
      role: "SUPER_ADMIN",
      isActive: true,
      lastLoginAt: null,
    });
    vi.mocked(userRepository.findByEmail).mockResolvedValue(activeUser);
    vi.mocked(passwordHasher.verify).mockResolvedValue(true);
    vi.mocked(tokenService.sign).mockResolvedValue("signed-jwt-token");
    const useCase = new LoginUseCase(
      userRepository,
      passwordHasher,
      tokenService,
    );

    // Act
    const result = await useCase.execute({
      email: "  ADMIN@ltmnukotatangerang.com ",
      password: "ValidPassword#2026",
    });

    // Assert
    expect(userRepository.findByEmail).toHaveBeenCalledWith(
      "admin@ltmnukotatangerang.com",
    );
    expect(passwordHasher.verify).toHaveBeenCalledWith(
      "$argon2id$hashed-secret",
      "ValidPassword#2026",
    );
    expect(tokenService.sign).toHaveBeenCalledWith({
      sub: "user-admin-1",
      email: "admin@ltmnukotatangerang.com",
      role: "SUPER_ADMIN",
    });
    expect(userRepository.updateLastLoginAt).toHaveBeenCalledWith(
      "user-admin-1",
      expect.any(Date),
    );
    expect(result.token).toBe("signed-jwt-token");
    expect(result.user.email).toBe("admin@ltmnukotatangerang.com");
    expect("passwordHash" in result.user).toBe(false);
  });

  it("should throw InvalidCredentialsError when user email is not found", async () => {
    // Arrange
    const { userRepository, passwordHasher, tokenService } = createMocks();
    vi.mocked(userRepository.findByEmail).mockResolvedValue(null);
    const useCase = new LoginUseCase(
      userRepository,
      passwordHasher,
      tokenService,
    );

    // Act & Assert
    await expect(
      useCase.execute({
        email: "unknown@ltmnukotatangerang.com",
        password: "AnyPassword#2026",
      }),
    ).rejects.toThrow(InvalidCredentialsError);
    expect(passwordHasher.verify).not.toHaveBeenCalled();
  });

  it("should throw InvalidCredentialsError when password verification fails", async () => {
    // Arrange
    const { userRepository, passwordHasher, tokenService } = createMocks();
    const activeUser = new UserEntity({
      id: "user-bendahara-1",
      name: "Bendahara LTMNU",
      email: "bendahara@ltmnukotatangerang.com",
      passwordHash: "$argon2id$hashed-secret",
      role: "ADMIN_LTMNU",
      isActive: true,
      lastLoginAt: null,
    });
    vi.mocked(userRepository.findByEmail).mockResolvedValue(activeUser);
    vi.mocked(passwordHasher.verify).mockResolvedValue(false);
    const useCase = new LoginUseCase(
      userRepository,
      passwordHasher,
      tokenService,
    );

    // Act & Assert
    await expect(
      useCase.execute({
        email: "bendahara@ltmnukotatangerang.com",
        password: "WrongPassword#2026",
      }),
    ).rejects.toThrow(InvalidCredentialsError);
    expect(tokenService.sign).not.toHaveBeenCalled();
  });

  it("should throw InactiveAccountError when user account is inactive", async () => {
    // Arrange
    const { userRepository, passwordHasher, tokenService } = createMocks();
    const inactiveUser = new UserEntity({
      id: "user-inactive-1",
      name: "Suspended Author",
      email: "author@ltmnukotatangerang.com",
      passwordHash: "$argon2id$hashed-secret",
      role: "ADMIN_LTMNU",
      isActive: false,
      lastLoginAt: null,
    });
    vi.mocked(userRepository.findByEmail).mockResolvedValue(inactiveUser);
    const useCase = new LoginUseCase(
      userRepository,
      passwordHasher,
      tokenService,
    );

    // Act & Assert
    await expect(
      useCase.execute({
        email: "author@ltmnukotatangerang.com",
        password: "ValidPassword#2026",
      }),
    ).rejects.toThrow(InactiveAccountError);
    expect(passwordHasher.verify).not.toHaveBeenCalled();
    expect(tokenService.sign).not.toHaveBeenCalled();
  });
});
