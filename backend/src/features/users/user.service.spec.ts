import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { Role } from '../../common/enums/role.enum';
import type { User } from './entities/user.entity';

describe('UserService', () => {
  const stored = {
    id: 'u1',
    fullName: 'Ann',
    email: 'ann@x.io',
    passwordHash: 'h',
    role: Role.CUSTOMER,
  } as User;
  const actor = { id: 'u1', role: Role.CUSTOMER } as User;
  let repo: Record<string, jest.Mock>;
  let authz: { authorize: jest.Mock };
  let service: UserService;

  beforeEach(() => {
    repo = {
      create: jest.fn(async (data) => ({ id: 'u2', ...data })),
      update: jest.fn(async (id, data) => ({ ...stored, ...data })),
      findById: jest.fn(async () => stored),
      findByEmail: jest.fn(async () => null),
      findAll: jest.fn(async () => [stored]),
      remove: jest.fn(async () => undefined),
    };
    authz = { authorize: jest.fn(async () => undefined) };
    service = new UserService(authz as never, repo as never);
  });

  it('creates a customer and never returns the hash', async () => {
    const user = await service.create(
      { name: ' Bob ', email: ' BOB@X.IO ' },
      'hash',
    );
    expect(user).toMatchObject({
      fullName: 'Bob',
      email: 'bob@x.io',
      role: Role.CUSTOMER,
    });
    expect(user).not.toHaveProperty('passwordHash');
  });

  it('rejects bad email, taken email and a unique-index race', async () => {
    await expect(
      service.create({ name: 'B', email: 'nope' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    repo.findByEmail.mockResolvedValueOnce(stored);
    await expect(
      service.create({ name: 'B', email: 'ann@x.io' }),
    ).rejects.toBeInstanceOf(ConflictException);
    repo.create.mockRejectedValueOnce({ code: '23505' });
    await expect(
      service.create({ name: 'B', email: 'b@x.io' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('checks the policy and strips the hash on findOne and findAll', async () => {
    await expect(service.findOne(actor, 'u1')).resolves.not.toHaveProperty(
      'passwordHash',
    );
    expect(authz.authorize).toHaveBeenCalledWith(
      expect.anything(),
      'access',
      actor,
      'u1',
    );
    authz.authorize.mockRejectedValueOnce(new Error('denied'));
    await expect(service.findOne(actor, 'u9')).rejects.toThrow('denied');
    expect((await service.findAll())[0]).not.toHaveProperty('passwordHash');
    repo.findById.mockResolvedValueOnce(null);
    await expect(service.findOne(actor, 'u1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates name and email, blocks taken email and empty updates', async () => {
    await expect(
      service.update(actor, 'u1', { fullName: ' Anna ', email: 'ANNA@x.io' }),
    ).resolves.toMatchObject({ fullName: 'Anna', email: 'anna@x.io' });
    repo.findByEmail.mockResolvedValueOnce({ id: 'u2' });
    await expect(
      service.update(actor, 'u1', { email: 'b@x.io' }),
    ).rejects.toBeInstanceOf(ConflictException);
    await expect(service.update(actor, 'u1', {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(
      service.update(actor, 'u1', { email: 'bad' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('removes a user, 409 if bookings still reference them', async () => {
    await expect(service.remove('u1')).resolves.not.toHaveProperty(
      'passwordHash',
    );
    repo.remove.mockRejectedValueOnce({ code: '23503' });
    await expect(service.remove('u1')).rejects.toBeInstanceOf(
      ConflictException,
    );
    repo.findById.mockResolvedValueOnce(null);
    await expect(service.remove('x')).rejects.toBeInstanceOf(NotFoundException);
  });
});
