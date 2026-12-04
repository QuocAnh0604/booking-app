import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  PasswordHasher,
  RefreshTokenError,
  TokenService,
} from '@nestjs/authentication';
import { UserService } from '../users/user.service';
import { LoginDto } from './dto/auth.dto';
import { RegisterDto } from './dto/auth.dto';
import { RefreshTokenStore } from './stores/refresh-token.store';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UserService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
    private readonly refreshTokens: RefreshTokenStore,
  ) {}

  async register(dto: RegisterDto) {
    const name = typeof dto?.fullName === 'string' ? dto.fullName.trim() : '';
    const email =
      typeof dto?.email === 'string' ? dto.email.trim().toLowerCase() : '';
    const phone = typeof dto?.phone === 'string' ? dto.phone.trim() : '';
    const password = typeof dto?.password === 'string' ? dto.password : '';

    if (password.length < 8 || password.length > 128) {
      throw new BadRequestException(
        'Password must be between 8 and 128 characters',
      );
    }
    if (await this.usersService.findByEmail(email)) {
      throw new BadRequestException('Email already exists');
    }

    const passwordHash = await this.passwordHasher.hash(password);
    return this.usersService.create({ name, email, phone }, passwordHash);
  }

  async login(dto: LoginDto) {
    const email =
      typeof dto?.email === 'string' ? dto.email.trim().toLowerCase() : '';
    const password = typeof dto?.password === 'string' ? dto.password : '';
    if (
      !email ||
      email.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !password
    ) {
      throw new BadRequestException('Email and password are required');
    }

    const user = await this.usersService.findByEmail(email);
    const valid = await this.passwordHasher.verify(
      password,
      user?.passwordHash,
    );
    if (!user || !user.passwordHash || !valid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.tokenService.issue(String(user.id), { method: 'password' });
  }

  async refresh(refreshToken: string) {
    if (typeof refreshToken !== 'string' || !refreshToken.trim()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Keep the owner before TokenService spends the token. It is used only
    // when the library reports a reuse, in which case every active device is
    // signed out; ordinary refresh failures reveal nothing further.
    const userId = await this.refreshTokens.findUserId(refreshToken);
    try {
      return await this.tokenService.refresh(refreshToken);
    } catch (error) {
      if (
        error instanceof RefreshTokenError &&
        error.reason === 'reused' &&
        userId
      ) {
        await this.refreshTokens.revokeUserRefreshTokens(userId);
      }
      throw error;
    }
  }

  logout(refreshToken: string) {
    if (typeof refreshToken !== 'string' || !refreshToken.trim()) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    return this.tokenService.revoke(refreshToken);
  }
}
