import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { CourtService } from './court.service';
import { CourtStatus } from './entities/court.entity';
import { Role } from '../../common/enums/role.enum';
import type { User } from '../users/entities/user.entity';

describe('CourtService', () => {
  const current = {
    id: 'k1',
    venueId: 'v1',
    categoryId: 'c1',
    name: 'Court 1',
    status: CourtStatus.ACTIVE,
    venue: { status: 'ACTIVE', provider: { status: 'ACTIVE' } },
  };
  const customer = { id: 'u1', role: Role.CUSTOMER } as User;
  const staff = { id: 's1', role: Role.STAFF } as User;
  let courts: Record<string, jest.Mock>;
  let venues: Record<string, jest.Mock>;
  let categories: Record<string, jest.Mock>;
  let service: CourtService;

  beforeEach(() => {
    courts = {
      create: jest.fn(async (data) => ({ id: 'k1', ...data })),
      update: jest.fn(async (id, data) => ({ ...current, ...data })),
      findById: jest.fn(async () => current),
      findByVenueAndName: jest.fn(async () => null),
      search: jest.fn(async () => [[current], 1]),
      remove: jest.fn(async () => undefined),
    };
    venues = {
      findById: jest.fn(async () => ({ id: 'v1', status: 'ACTIVE' })),
    };
    categories = { findById: jest.fn(async () => ({ id: 'c1' })) };
    service = new CourtService(
      courts as never,
      venues as never,
      categories as never,
    );
  });

  it('creates an active court with defaults', async () => {
    const court = await service.create({
      venueId: 'v1',
      categoryId: 'c1',
      name: ' Court 2 ',
    });
    expect(court).toMatchObject({
      name: 'Court 2',
      basePrice: 0,
      capacity: 1,
      status: CourtStatus.ACTIVE,
      description: null,
    });
  });

  it('rejects inactive venue, missing category and duplicate name', async () => {
    venues.findById.mockResolvedValueOnce({ status: 'INACTIVE' });
    await expect(
      service.create({ venueId: 'v1', categoryId: 'c1', name: 'X' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    categories.findById.mockResolvedValueOnce(null);
    await expect(
      service.create({ venueId: 'v1', categoryId: 'c1', name: 'X' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    courts.findByVenueAndName.mockResolvedValueOnce({ id: 'k2' });
    await expect(
      service.create({ venueId: 'v1', categoryId: 'c1', name: 'X' }),
    ).rejects.toBeInstanceOf(ConflictException);
    courts.create.mockRejectedValueOnce({ code: '23505' });
    await expect(
      service.create({ venueId: 'v1', categoryId: 'c1', name: 'X' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('lists only visible courts unless staff asks for hidden ones', async () => {
    await expect(
      service.findAll(customer, { page: 1, limit: 20 }),
    ).resolves.toEqual({ items: [current], total: 1, page: 1, limit: 20 });
    expect(courts.search).toHaveBeenLastCalledWith(
      expect.objectContaining({ onlyActive: true }),
    );
    // A customer cannot use status or includeInactive to see hidden courts.
    await service.findAll(customer, {
      page: 1,
      limit: 20,
      status: CourtStatus.MAINTENANCE,
      includeInactive: true,
    });
    expect(courts.search).toHaveBeenLastCalledWith(
      expect.objectContaining({ onlyActive: true, status: undefined }),
    );
    await service.findAll(staff, { page: 1, limit: 20, includeInactive: true });
    expect(courts.search).toHaveBeenLastCalledWith(
      expect.objectContaining({ onlyActive: false }),
    );
  });

  it('hides a court from customers when it, its venue or provider is hidden', async () => {
    await expect(service.findOne(customer, 'k1')).resolves.toBe(current);
    for (const hidden of [
      { ...current, status: CourtStatus.INACTIVE },
      {
        ...current,
        venue: { status: 'INACTIVE', provider: { status: 'ACTIVE' } },
      },
      {
        ...current,
        venue: { status: 'ACTIVE', provider: { status: 'INACTIVE' } },
      },
    ]) {
      courts.findById.mockResolvedValueOnce(hidden);
      await expect(service.findOne(customer, 'k1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    }
    courts.findById.mockResolvedValueOnce({
      ...current,
      status: CourtStatus.INACTIVE,
    });
    await expect(service.findOne(staff, 'k1')).resolves.toMatchObject({
      status: CourtStatus.INACTIVE,
    });
  });

  it('updates fields, moves venue and category, checks name clash', async () => {
    const updated = await service.update('k1', {
      name: 'New',
      description: ' ',
      basePrice: 50,
      capacity: 4,
      venueId: 'v2',
      categoryId: 'c2',
    });
    expect(updated).toMatchObject({
      name: 'New',
      description: null,
      basePrice: 50,
      capacity: 4,
      venueId: 'v2',
      categoryId: 'c2',
    });
    courts.findByVenueAndName.mockResolvedValueOnce({ id: 'k2' });
    await expect(
      service.update('k1', { name: 'Taken' }),
    ).rejects.toBeInstanceOf(ConflictException);
    await expect(service.update('k1', {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
    categories.findById.mockResolvedValueOnce(null);
    await expect(
      service.update('k1', { categoryId: 'c9' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('changes status and 404s on unknown court', async () => {
    await expect(service.activate('k1')).resolves.toMatchObject({
      status: CourtStatus.ACTIVE,
    });
    await expect(service.maintenance('k1')).resolves.toMatchObject({
      status: CourtStatus.MAINTENANCE,
    });
    await expect(service.deactivate('k1')).resolves.toMatchObject({
      status: CourtStatus.INACTIVE,
    });
    await expect(service.remove('k1')).resolves.toBe(current);
    expect(courts.remove).toHaveBeenCalledWith('k1');
    courts.remove.mockRejectedValueOnce({ code: '23503' });
    await expect(service.remove('k1')).rejects.toBeInstanceOf(
      ConflictException,
    );
    courts.findById.mockResolvedValueOnce(null);
    await expect(service.activate('x')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('saves a peak window and rejects an incomplete or reversed one', async () => {
    await expect(
      service.update('k1', {
        peakPrice: 150,
        peakStart: '17:00',
        peakEnd: '21:00',
      }),
    ).resolves.toMatchObject({
      peakPrice: 150,
      peakStart: '17:00',
      peakEnd: '21:00',
    });
    await expect(
      service.update('k1', { peakStart: '17:00' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.update('k1', { peakStart: '21:00', peakEnd: '17:00' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
