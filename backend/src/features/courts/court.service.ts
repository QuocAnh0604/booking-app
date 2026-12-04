import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PgError, rethrowAsConflict } from '../../common/utils/db-error';
import { Paginated, requiredText } from '../../common/utils/text';
import { CategoryRepository } from '../categories/repositories/category.repository';
import { VenueRepository } from '../venues/repositories/venue.repository';
import { VenueStatus } from '../venues/entities/venue.entity';
import { CreateCourtDto } from './dto/create-court.dto';
import { FilterCourtDto } from './dto/filter-court.dto';
import { UpdateCourtDto } from './dto/update-court.dto';
import { Court, CourtStatus } from './entities/court.entity';
import { CourtRepository } from './repositories/court.repository';

@Injectable()
export class CourtService {
  constructor(
    private readonly courtRepository: CourtRepository,
    private readonly venueRepository: VenueRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async create(dto: CreateCourtDto): Promise<Court> {
    const venue = await this.venueRepository.findById(dto.venueId);
    if (!venue || venue.status === VenueStatus.INACTIVE)
      throw new BadRequestException('Venue does not exist or is inactive');
    const category = await this.categoryRepository.findById(dto.categoryId);
    if (!category) throw new BadRequestException('Category does not exist');
    const name = requiredText(dto.name, 255, 'Name');
    if (await this.courtRepository.findByVenueAndName(dto.venueId, name))
      throw new ConflictException('Court name already exists for this venue');
    try {
      return await this.courtRepository.create({
        venueId: dto.venueId,
        categoryId: dto.categoryId,
        name,
        description: dto.description?.trim() || null,
        basePrice: dto.basePrice ?? 0,
        capacity: dto.capacity ?? 1,
        status: CourtStatus.ACTIVE,
      });
    } catch (error) {
      this.rethrowDuplicate(error);
    }
  }

  async findAll(filter: FilterCourtDto): Promise<Paginated<Court>> {
    const [items, total] = await this.courtRepository.search({
      ...filter,
      onlyActive: !filter.status,
    });
    return { items, total, page: filter.page, limit: filter.limit };
  }

  async findOne(id: string): Promise<Court> {
    const court = await this.courtRepository.findById(id);
    if (!court || court.status !== CourtStatus.ACTIVE)
      throw new NotFoundException('Court not found');
    return court;
  }

  async update(id: string, dto: UpdateCourtDto): Promise<Court> {
    const current = await this.getAny(id);
    const data: Partial<Court> = {};
    if (dto.name !== undefined) data.name = requiredText(dto.name, 255, 'Name');
    if (dto.description !== undefined)
      data.description = dto.description.trim() || null;
    if (dto.basePrice !== undefined) data.basePrice = dto.basePrice;
    if (dto.capacity !== undefined) data.capacity = dto.capacity;
    if (dto.venueId !== undefined && dto.venueId !== current.venueId) {
      const venue = await this.venueRepository.findById(dto.venueId);
      if (!venue || venue.status === VenueStatus.INACTIVE)
        throw new BadRequestException('Venue does not exist or is inactive');
      data.venueId = dto.venueId;
    }
    if (dto.categoryId !== undefined && dto.categoryId !== current.categoryId) {
      if (!(await this.categoryRepository.findById(dto.categoryId)))
        throw new BadRequestException('Category does not exist');
      data.categoryId = dto.categoryId;
    }
    if (!Object.keys(data).length)
      throw new BadRequestException('At least one field is required');
    const venueId = data.venueId ?? current.venueId;
    if (data.name && (data.name !== current.name || data.venueId)) {
      const duplicate = await this.courtRepository.findByVenueAndName(
        venueId,
        data.name,
      );
      if (duplicate && duplicate.id !== id)
        throw new ConflictException('Court name already exists for this venue');
    }
    try {
      return (await this.courtRepository.update(id, data)) ?? current;
    } catch (error) {
      this.rethrowDuplicate(error);
    }
  }

  async activate(id: string): Promise<Court> {
    await this.getAny(id);
    return (await this.courtRepository.update(id, {
      status: CourtStatus.ACTIVE,
    }))!;
  }
  async deactivate(id: string): Promise<Court> {
    await this.getAny(id);
    return (await this.courtRepository.update(id, {
      status: CourtStatus.INACTIVE,
    }))!;
  }
  async maintenance(id: string): Promise<Court> {
    await this.getAny(id);
    return (await this.courtRepository.update(id, {
      status: CourtStatus.MAINTENANCE,
    }))!;
  }
  async remove(id: string): Promise<Court> {
    await this.getAny(id);
    return (await this.courtRepository.update(id, {
      status: CourtStatus.INACTIVE,
    }))!;
  }

  private async getAny(id: string): Promise<Court> {
    const court = await this.courtRepository.findById(id);
    if (!court) throw new NotFoundException('Court not found');
    return court;
  }
  private rethrowDuplicate(error: unknown): never {
    rethrowAsConflict(
      error,
      PgError.UNIQUE,
      'Court name already exists for this venue',
    );
  }
}
