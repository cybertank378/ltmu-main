import argon2 from "argon2";
import type { PasswordHasher } from "@/modules/auth/domain/interfaces/PasswordHasherInterfaces";

export class Argon2PasswordHasher implements PasswordHasher {
  public async hash(plainPassword: string): Promise<string> {
    return argon2.hash(plainPassword, {
      type: argon2.argon2id,
    });
  }

  public async verify(
    passwordHash: string,
    plainPassword: string,
  ): Promise<boolean> {
    try {
      return await argon2.verify(passwordHash, plainPassword);
    } catch {
      return false;
    }
  }
}
