import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { CategoryService } from './category.service';

describe('CategoryService', () => {
  let repo: Record<string, jest.Mock>;
  let service: CategoryService;

  beforeEach(() => {
    repo = {
      create: jest.fn(async (data) => ({ id: 'c1', ...data })),
      update: jest.fn(async (id, data) => ({ id, ...data })),
      findById: jest.fn(async () => ({
        id: 'c1',
        slug: 'tennis',
        name: 'Tennis',
      })),
      findBySlug: jest.fn(async () => null),
      findAll: jest.fn(async () => []),
      remove: jest.fn(async () => undefined),
    };
    service = new CategoryService(repo as never);
  });

  it('creates with a trimmed name and lower-case slug', async () => {
    const category = await service.create({
      name: ' Padel ',
      slug: ' PADEL ',
      description: '  ',
    });
    expect(category).toMatchObject({
      name: 'Padel',
      slug: 'padel',
      description: null,
    });
  });

  it('rejects a duplicate slug, before and during insert', async () => {
    repo.findBySlug.mockResolvedValueOnce({ id: 'other' });
    await expect(
      service.create({ name: 'A', slug: 'a' }),
    ).rejects.toBeInstanceOf(ConflictException);
    repo.create.mockRejectedValueOnce({ code: '23505' });
    await expect(
      service.create({ name: 'A', slug: 'a' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('rejects a blank name', async () => {
    await expect(
      service.create({ name: '  ', slug: 'a' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('lists and 404s on a missing category', async () => {
    await expect(service.findAll()).resolves.toEqual([]);
    repo.findById.mockResolvedValueOnce(null);
    await expect(service.findOne('x')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates fields and checks the new slug', async () => {
    await expect(
      service.update('c1', { name: 'Tennis 2', description: ' d ' }),
    ).resolves.toMatchObject({ name: 'Tennis 2', description: 'd' });
    repo.findBySlug.mockResolvedValueOnce({ id: 'other' });
    await expect(
      service.update('c1', { slug: 'padel' }),
    ).rejects.toBeInstanceOf(ConflictException);
    await expect(service.update('c1', {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('turns a foreign key error on delete into 409', async () => {
    await expect(service.remove('c1')).resolves.toEqual({
      message: 'Category deleted successfully',
    });
    repo.remove.mockRejectedValueOnce({ driverError: { code: '23503' } });
    await expect(service.remove('c1')).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
