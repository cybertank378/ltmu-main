export type UserRole = "SUPER_ADMIN" | "EDITOR" | "BENDAHARA" | "AUTHOR";

export interface PublicUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly isActive: boolean;
  readonly lastLoginAt: Date | null;
}

export interface UserAuthRecord extends PublicUser {
  readonly passwordHash: string;
}

export class UserEntity {
  private readonly props: UserAuthRecord;

  public constructor(props: UserAuthRecord) {
    this.props = props;
  }

  public get id(): string {
    return this.props.id;
  }

  public get name(): string {
    return this.props.name;
  }

  public get email(): string {
    return this.props.email;
  }

  public get role(): UserRole {
    return this.props.role;
  }

  public get isActive(): boolean {
    return this.props.isActive;
  }

  public get passwordHash(): string {
    return this.props.passwordHash;
  }

  public toPublicUser(): PublicUser {
    return {
      id: this.props.id,
      name: this.props.name,
      email: this.props.email,
      role: this.props.role,
      isActive: this.props.isActive,
      lastLoginAt: this.props.lastLoginAt,
    };
  }
}
