import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { VenueService } from './venue.service';
import { VenueStatus } from './entities/venue.entity';
import { Role } from '../../common/enums/role.enum';
import type { User } from '../users/entities/user.entity';

describe('VenueService', () => {
  const current = {
    id: 'v1',
    providerId: 'p1',
    name: 'Venue 1',
    status: VenueStatus.ACTIVE,
    provider: { status: 'ACTIVE' },
  };
  const customer = { id: 'u1', role: Role.CUSTOMER } as User;
  const staff = { id: 's1', role: Role.STAFF } as User;
  const dto = { providerId: 'p1', name: ' Venue 2 ', address: ' 1 Main St ' };
  let venues: Record<string, jest.Mock>;
  let providers: Record<string, jest.Mock>;
  let service: VenueService;

  beforeEach(() => {
    venues = {
      create: jest.fn(async (data) => ({ id: 'v1', ...data })),
      update: jest.fn(async (id, data) => ({ ...current, ...data })),
      findById: jest.fn(async () => current),
      findByProviderAndName: jest.fn(async () => null),
      search: jest.fn(async () => [[current], 1]),
      remove: jest.fn(async () => undefined),
    };
    providers = { findById: jest.fn(async () => ({ id: 'p1' })) };
    service = new VenueService(venues as never, providers as never);
  });

  it('creates an active venue with trimmed fields', async () => {
    await expect(service.create(dto)).resolves.toMatchObject({
      name: 'Venue 2',
      address: '1 Main St',
      phoneNumber: null,
      status: VenueStatus.ACTIVE,
    });
  });

  it('rejects unknown provider, blank address and duplicates', async () => {
    providers.findById.mockResolvedValueOnce(null);
    await expect(service.create(dto)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(
      service.create({ ...dto, address: ' ' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    venues.findByProviderAndName.mockResolvedValueOnce({ id: 'v2' });
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    venues.create.mockRejectedValueOnce({ code: '23505' });
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it('lists active venues and hides inactive ones', async () => {
    await expect(
      service.findAll(customer, { page: 2, limit: 5 }),
    ).resolves.toEqual({ items: [current], total: 1, page: 2, limit: 5 });
    expect(venues.search).toHaveBeenLastCalledWith(
      expect.objectContaining({ onlyActive: true }),
    );
    // includeInactive is honoured for staff only.
    await service.findAll(customer, {
      page: 1,
      limit: 5,
      includeInactive: true,
    });
    expect(venues.search).toHaveBeenLastCalledWith(
      expect.objectContaining({ onlyActive: true }),
    );
    await service.findAll(staff, { page: 1, limit: 5, includeInactive: true });
    expect(venues.search).toHaveBeenLastCalledWith(
      expect.objectContaining({ onlyActive: false }),
    );
    await expect(service.findOne(customer, 'v1')).resolves.toBe(current);
    venues.findById.mockResolvedValue({
      ...current,
      status: VenueStatus.INACTIVE,
    });
    await expect(service.findOne(customer, 'v1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(service.findOne(staff, 'v1')).resolves.toMatchObject({
      status: VenueStatus.INACTIVE,
    });
    // A hidden provider hides its venue.
    venues.findById.mockResolvedValue({
      ...current,
      provider: { status: 'INACTIVE' },
    });
    await expect(service.findOne(customer, 'v1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates fields and checks provider and name', async () => {
    const updated = await service.update('v1', {
      name: 'New',
      address: 'Addr',
      phoneNumber: ' ',
      description: 'D',
      imageUrl: ' u ',
      providerId: 'p2',
    });
    expect(updated).toMatchObject({
      name: 'New',
      phoneNumber: null,
      imageUrl: 'u',
      providerId: 'p2',
    });
    providers.findById.mockResolvedValueOnce(null);
    await expect(
      service.update('v1', { providerId: 'p9' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    venues.findByProviderAndName.mockResolvedValueOnce({ id: 'v2' });
    await expect(
      service.update('v1', { name: 'Taken' }),
    ).rejects.toBeInstanceOf(ConflictException);
    await expect(service.update('v1', {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('activates, hides, deletes, 404 on unknown', async () => {
    await expect(service.activate('v1')).resolves.toMatchObject({
      status: VenueStatus.ACTIVE,
    });
    await expect(service.deactivate('v1')).resolves.toMatchObject({
      status: VenueStatus.INACTIVE,
    });
    await expect(service.remove('v1')).resolves.toBe(current);
    expect(venues.remove).toHaveBeenCalledWith('v1');
    venues.remove.mockRejectedValueOnce({ code: '23503' });
    await expect(service.remove('v1')).rejects.toBeInstanceOf(
      ConflictException,
    );
    venues.findById.mockResolvedValueOnce(null);
    await expect(service.remove('x')).rejects.toBeInstanceOf(NotFoundException);
  });
});
