export class AuthError extends Error {
  public readonly code: string;

  public constructor(code: string, message: string) {
    super(message);
    this.name = new.target.name;
    this.code = code;
  }
}

export class InvalidCredentialsError extends AuthError {
  public constructor(message = "Email atau kata sandi tidak valid.") {
    super("INVALID_CREDENTIALS", message);
  }
}

export class InactiveAccountError extends AuthError {
  public constructor(message = "Akun tidak aktif. Hubungi Super Admin LTMNU.") {
    super("INACTIVE_ACCOUNT", message);
  }
}

export class InvalidSessionError extends AuthError {
  public constructor(message = "Sesi tidak valid atau telah kedaluwarsa.") {
    super("INVALID_SESSION", message);
  }
}

export class UnauthorizedRoleError extends AuthError {
  public constructor(
    message = "Anda tidak memiliki izin role untuk mengakses fitur ini.",
  ) {
    super("UNAUTHORIZED_ROLE", message);
  }
}
