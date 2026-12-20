import type { UserEntity } from "@/modules/auth/domain/entities/UserEntity";

export interface UserRepository {
  findByEmail(email: string): Promise<UserEntity | null>;
  findById(id: string): Promise<UserEntity | null>;
  updateLastLoginAt(id: string, loginAt: Date): Promise<void>;
}
