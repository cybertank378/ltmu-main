import { jwtVerify, SignJWT } from "jose";
import type { UserRole } from "@/modules/auth/domain/entities/UserEntity";
import type {
  TokenPayload,
  TokenService,
} from "@/modules/auth/domain/interfaces/TokenServiceInterfaces";

const ROLE_NORMALIZATION_MAP: Readonly<Record<string, UserRole>> = {
  SUPER_ADMIN: "SUPER_ADMIN",
  SuperAdmin: "SUPER_ADMIN",
  EDITOR: "EDITOR",
  ADMIN_LTMNU: "EDITOR",
  AdminLtmnu: "EDITOR",
  BENDAHARA: "BENDAHARA",
  BendaharaMasjid: "BENDAHARA",
  AUTHOR: "AUTHOR",
  PENGURUS_MASJID: "AUTHOR",
  PengurusMasjid: "AUTHOR",
};

export function normalizeCmsRole(value: unknown): UserRole | null {
  if (typeof value !== "string") {
    return null;
  }
  return ROLE_NORMALIZATION_MAP[value] ?? null;
}

export class JoseTokenService implements TokenService {
  private readonly secretKey: Uint8Array;
  private readonly expiresIn: string;

  public constructor(secret: string, expiresIn = "8h") {
    this.secretKey = new TextEncoder().encode(secret);
    this.expiresIn = expiresIn;
  }

  public async sign(payload: TokenPayload): Promise<string> {
    return new SignJWT({
      email: payload.email,
      role: payload.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(payload.sub)
      .setIssuedAt()
      .setExpirationTime(this.expiresIn)
      .sign(this.secretKey);
  }

  public async verify(token: string): Promise<TokenPayload | null> {
    try {
      const { payload } = await jwtVerify(token, this.secretKey, {
        algorithms: ["HS256"],
      });

      const normalizedRole = normalizeCmsRole(payload.role);
      if (typeof payload.sub !== "string" || !normalizedRole) {
        return null;
      }

      const email =
        typeof payload.email === "string" && payload.email.trim().length > 0
          ? payload.email
          : "";

      return {
        sub: payload.sub,
        email,
        role: normalizedRole,
      };
    } catch {
      return null;
    }
  }
}
