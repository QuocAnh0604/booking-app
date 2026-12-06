export type Role = 'CUSTOMER' | 'STAFF' | 'ADMIN';

export interface PublicUser {
  readonly id: string;
  readonly fullName: string;
  readonly email: string;
  readonly role: Role;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly name?: string;
  readonly phone?: string;
  readonly scope?: string;
}

export interface AuthTokens {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface RegisterRequest extends LoginRequest {
  readonly fullName: string;
  readonly confirmPassword: string;
}

export interface UpdateUserInput {
  readonly fullName?: string;
  readonly email?: string;
  readonly phone?: string;
  readonly role?: Role;
}
