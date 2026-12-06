import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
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
    phone: '0901000001',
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
      findByPhone: jest.fn(async () => null),
      findAll: jest.fn(async () => [stored]),
      remove: jest.fn(async () => undefined),
    };
    authz = { authorize: jest.fn(async () => undefined) };
    service = new UserService(authz as never, repo as never);
  });

  it('creates a customer and never returns the hash', async () => {
    const user = await service.create(
      { name: ' Bob ', email: ' BOB@X.IO ', phone: ' 0902000001 ' },
      'hash',
    );
    expect(user).toMatchObject({
      fullName: 'Bob',
      email: 'bob@x.io',
      phone: '0902000001',
      role: Role.CUSTOMER,
    });
    expect(user).not.toHaveProperty('passwordHash');
  });

  it('rejects bad email, taken email and a unique-index race', async () => {
    await expect(
      service.create({ name: 'B', email: 'nope', phone: '0902000002' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    repo.findByEmail.mockResolvedValueOnce(stored);
    await expect(
      service.create({ name: 'B', email: 'ann@x.io', phone: '0902000003' }),
    ).rejects.toBeInstanceOf(ConflictException);
    repo.create.mockRejectedValueOnce({ code: '23505' });
    await expect(
      service.create({ name: 'B', email: 'b@x.io', phone: '0902000004' }),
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

  it('updates name, email and phone, blocks duplicates and empty updates', async () => {
    await expect(
      service.update(actor, 'u1', {
        fullName: ' Anna ',
        email: 'ANNA@x.io',
        phone: '0901000002',
      }),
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
    repo.findByPhone.mockResolvedValueOnce({ id: 'u2' });
    await expect(
      service.update(actor, 'u1', { phone: '0901000002' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('lets only an admin change roles', async () => {
    const admin = { id: 'a1', role: Role.ADMIN } as User;
    await expect(
      service.update(admin, 'u1', { role: Role.STAFF }),
    ).resolves.toMatchObject({ role: Role.STAFF });
    await expect(
      service.update(actor, 'u1', { role: Role.ADMIN }),
    ).rejects.toBeInstanceOf(ForbiddenException);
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
