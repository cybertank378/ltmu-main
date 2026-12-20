import {
  InactiveAccountError,
  InvalidSessionError,
  UnauthorizedRoleError,
} from "@/core/errors/AuthError";
import type {
  PublicUser,
  UserRole,
} from "@/modules/auth/domain/entities/UserEntity";
import type { TokenService } from "@/modules/auth/domain/interfaces/TokenServiceInterfaces";
import type { UserRepository } from "@/modules/auth/domain/interfaces/UserInterfaces";

export interface VerifySessionInput {
  readonly token: string;
  readonly allowedRoles?: readonly UserRole[];
}

export class VerifySessionUseCase {
  private readonly tokenService: TokenService;
  private readonly userRepository: UserRepository;

  public constructor(
    tokenService: TokenService,
    userRepository: UserRepository,
  ) {
    this.tokenService = tokenService;
    this.userRepository = userRepository;
  }

  public async execute(input: VerifySessionInput): Promise<PublicUser> {
    if (!input.token || input.token.trim().length === 0) {
      throw new InvalidSessionError();
    }

    const payload = await this.tokenService.verify(input.token);
    if (!payload) {
      throw new InvalidSessionError();
    }

    const user = await this.userRepository.findById(payload.sub);
    if (!user) {
      throw new InvalidSessionError();
    }

    if (!user.isActive) {
      throw new InactiveAccountError();
    }

    if (
      input.allowedRoles &&
      input.allowedRoles.length > 0 &&
      !input.allowedRoles.includes(user.role)
    ) {
      throw new UnauthorizedRoleError();
    }

    return user.toPublicUser();
  }
}
