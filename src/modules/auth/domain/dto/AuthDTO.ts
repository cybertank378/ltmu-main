export interface LoginRequestDTO {
  readonly identifier: string;
  readonly password: string;
}

export interface RegisterRequestDTO {
  readonly managerName: string;
  readonly email: string;
  readonly phone: string;
  readonly username: string;
  readonly password: string;
  readonly worshipPlaceType: "MASJID" | "MUSHOLLA";
  readonly mosqueName: string;
  readonly districtCode: string;
  readonly subDistrictCode: string;
  readonly fullAddress: string;
}

export interface RefreshTokenRequestDTO {
  readonly refreshToken: string;
}

export interface VerifyEmailRequestDTO {
  readonly email: string;
  readonly otp: string;
}

export interface ForgotPasswordRequestDTO {
  readonly email: string;
}

export interface ResetPasswordRequestDTO {
  readonly email: string;
  readonly otp: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}

export interface ChangePasswordRequestDTO {
  readonly currentPassword: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
  readonly sessionToken: string;
}

export interface LogoutRequestDTO {
  readonly accessToken?: string;
  readonly refreshToken?: string;
}

export interface AuthUserDTO {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: string;
  readonly masjidId?: string;
  readonly isPremium?: boolean;
  readonly subdomainSlug?: string;
}

export interface AuthSessionDTO {
  readonly accessToken: string;
  readonly refreshToken?: string;
  readonly expiresIn?: number;
  readonly user?: AuthUserDTO;
}

export interface AuthMessageDTO {
  readonly message: string;
}
