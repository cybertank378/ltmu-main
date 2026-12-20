import {
  InactiveAccountError,
  InvalidCredentialsError,
} from "@/core/errors/AuthError";
import type { PublicUser } from "@/modules/auth/domain/entities/UserEntity";
import type { PasswordHasher } from "@/modules/auth/domain/interfaces/PasswordHasherInterfaces";
import type { TokenService } from "@/modules/auth/domain/interfaces/TokenServiceInterfaces";
import type { UserRepository } from "@/modules/auth/domain/interfaces/UserInterfaces";

export interface LoginInput {
  readonly email: string;
  readonly password: string;
}

export interface LoginOutput {
  readonly token: string;
  readonly user: PublicUser;
}

export class LoginUseCase {
  private readonly userRepository: UserRepository;
  private readonly passwordHasher: PasswordHasher;
  private readonly tokenService: TokenService;

  public constructor(
    userRepository: UserRepository,
    passwordHasher: PasswordHasher,
    tokenService: TokenService,
  ) {
    this.userRepository = userRepository;
    this.passwordHasher = passwordHasher;
    this.tokenService = tokenService;
  }

  public async execute(input: LoginInput): Promise<LoginOutput> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const user = await this.userRepository.findByEmail(normalizedEmail);

    if (!user) {
      throw new InvalidCredentialsError();
    }

    if (!user.isActive) {
      throw new InactiveAccountError();
    }

    const isPasswordValid = await this.passwordHasher.verify(
      user.passwordHash,
      input.password,
    );

    if (!isPasswordValid) {
      throw new InvalidCredentialsError();
    }

    const token = await this.tokenService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    await this.userRepository.updateLastLoginAt(user.id, new Date());

    return {
      token,
      user: user.toPublicUser(),
    };
  }
}
