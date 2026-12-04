import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const user = { id: 'u1', email: 'ann@x.io', passwordHash: 'h' };
  let users: Record<string, jest.Mock>;
  let hasher: Record<string, jest.Mock>;
  let tokens: Record<string, jest.Mock>;
  let service: AuthService;

  beforeEach(() => {
    users = {
      findByEmail: jest.fn(async () => null),
      create: jest.fn(async (input) => ({ id: 'u2', ...input })),
    };
    hasher = {
      hash: jest.fn(async () => 'hashed'),
      verify: jest.fn(async () => true),
    };
    tokens = {
      issue: jest.fn(async () => ({ accessToken: 'a', refreshToken: 'r' })),
      refresh: jest.fn(async () => ({ accessToken: 'a2' })),
      revoke: jest.fn(async () => undefined),
    };
    service = new AuthService(
      users as never,
      hasher as never,
      tokens as never,
      { findUserId: jest.fn(async () => undefined) } as never,
    );
  });

  it('registers with a hashed password and normalized email', async () => {
    await service.register({
      fullName: ' Ann ',
      phone: '0901000001',
      email: ' ANN@X.IO ',
      password: 'secret123',
      confirmPassword: 'secret123',
    });
    expect(users.create).toHaveBeenCalledWith(
      { name: 'Ann', email: 'ann@x.io', phone: '0901000001' },
      'hashed',
    );
  });

  it('rejects short passwords and taken emails', async () => {
    await expect(
      service.register({
        fullName: 'A',
        phone: '0901000002',
        email: 'a@x.io',
        password: 'short',
        confirmPassword: 'short',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    users.findByEmail.mockResolvedValueOnce(user);
    await expect(
      service.register({
        fullName: 'A',
        phone: '0901000003',
        email: 'ann@x.io',
        password: 'secret123',
        confirmPassword: 'secret123',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('issues tokens on a valid login', async () => {
    users.findByEmail.mockResolvedValueOnce(user);
    await expect(
      service.login({ email: 'ANN@x.io', password: 'secret123' }),
    ).resolves.toEqual({ accessToken: 'a', refreshToken: 'r' });
    expect(tokens.issue).toHaveBeenCalledWith('u1', { method: 'password' });
  });

  it('answers 401 for unknown email or wrong password, 400 for bad input', async () => {
    await expect(
      service.login({ email: 'who@x.io', password: 'secret123' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    users.findByEmail.mockResolvedValueOnce(user);
    hasher.verify.mockResolvedValueOnce(false);
    await expect(
      service.login({ email: 'ann@x.io', password: 'wrong123' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(
      service.login({ email: 'not-an-email', password: 'x' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('refreshes and revokes, rejecting blank tokens', async () => {
    await expect(service.refresh('r')).resolves.toEqual({ accessToken: 'a2' });
    await service.logout('r');
    expect(tokens.revoke).toHaveBeenCalledWith('r');
    await expect(service.refresh(' ')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(() => service.logout('')).toThrow(UnauthorizedException);
  });
});
