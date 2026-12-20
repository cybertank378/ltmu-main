import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";

export interface TokenPayload {
  readonly sub: string;
  readonly email: string;
  readonly role: UserRole;
}

export interface TokenService {
  sign(payload: TokenPayload): Promise<string>;
  verify(token: string): Promise<TokenPayload | null>;
}
