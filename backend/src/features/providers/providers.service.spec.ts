import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProvidersService } from './providers.service';

describe('ProvidersService', () => {
  const provider = { id: 'p1', name: 'P', address: 'A' };
  let repo: Record<string, jest.Mock>;
  let service: ProvidersService;

  beforeEach(() => {
    repo = {
      create: jest.fn(async (data) => ({ id: 'p1', ...data })),
      update: jest.fn(async (id, data) => ({ ...provider, ...data })),
      findById: jest.fn(async () => provider),
      findAll: jest.fn(async () => [provider]),
      remove: jest.fn(async () => undefined),
    };
    service = new ProvidersService(repo as never);
  });

  it('creates with trimmed fields and nulls for blanks', async () => {
    await expect(
      service.create({ name: ' P ', address: ' A ', phoneNumber: ' ' }),
    ).resolves.toMatchObject({
      name: 'P',
      address: 'A',
      phoneNumber: null,
      description: null,
      imageUrl: null,
    });
  });

  it('finds, lists and 404s', async () => {
    await expect(service.findAll()).resolves.toEqual([provider]);
    await expect(service.findOne('p1')).resolves.toBe(provider);
    repo.findById.mockResolvedValueOnce(null);
    await expect(service.findOne('x')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates only given fields', async () => {
    await service.update('p1', { phoneNumber: ' 0909 ', description: '' });
    expect(repo.update).toHaveBeenCalledWith(
      'p1',
      expect.objectContaining({
        phoneNumber: '0909',
        description: null,
        imageUrl: undefined,
      }),
    );
    repo.update.mockResolvedValueOnce(null);
    await expect(service.update('p1', { name: 'X' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('refuses to delete a provider that still has venues', async () => {
    await expect(service.remove('p1')).resolves.toBe(provider);
    repo.remove.mockRejectedValueOnce({ code: '23503' });
    await expect(service.remove('p1')).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('hides and shows a provider', async () => {
    repo.update.mockImplementation(async (_id: string, data: object) => ({
      id: 'p1',
      ...data,
    }));
    await expect(service.deactivate('p1')).resolves.toMatchObject({
      status: 'INACTIVE',
    });
    await expect(service.activate('p1')).resolves.toMatchObject({
      status: 'ACTIVE',
    });
  });
});
