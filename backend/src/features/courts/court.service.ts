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
import type { User } from '../users/entities/user.entity';
import { isManagementRole } from '../../common/utils/roles';
import { isCourtVisible } from './court-visibility';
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
        ...this.peakFields(dto, null),
        status: CourtStatus.ACTIVE,
      });
    } catch (error) {
      this.rethrowDuplicate(error);
    }
  }

  async findAll(
    user: User | null,
    filter: FilterCourtDto,
  ): Promise<Paginated<Court>> {
    const manage = isManagementRole(user);
    const [items, total] = await this.courtRepository.search({
      ...filter,
      status: manage ? filter.status : undefined,
      onlyActive: !(manage && (filter.includeInactive || filter.status)),
    });
    return { items, total, page: filter.page, limit: filter.limit };
  }

  /** Customers see a court only while it, its venue and its provider are active; staff and admin see any. */
  async findOne(user: User | null, id: string): Promise<Court> {
    const court = await this.courtRepository.findById(id);
    if (!court || (!isManagementRole(user) && !isCourtVisible(court)))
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
    Object.assign(data, this.peakFields(dto, current));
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
  /** Hard delete; a court that has bookings must be hidden instead. */
  async remove(id: string): Promise<Court> {
    const court = await this.getAny(id);
    try {
      await this.courtRepository.remove(id);
    } catch (error) {
      rethrowAsConflict(
        error,
        PgError.FOREIGN_KEY,
        'Court has bookings; hide it instead',
      );
    }
    return court;
  }

  /** Picks the peak fields present in `dto`; start and end are checked together with what is stored. */
  private peakFields(
    dto: Pick<UpdateCourtDto, 'peakPrice' | 'peakStart' | 'peakEnd'>,
    current: Court | null,
  ): Partial<Court> {
    const data: Partial<Court> = {};
    if (dto.peakPrice !== undefined) data.peakPrice = dto.peakPrice;
    if (dto.peakStart !== undefined) data.peakStart = dto.peakStart || null;
    if (dto.peakEnd !== undefined) data.peakEnd = dto.peakEnd || null;
    const start = (
      data.peakStart !== undefined ? data.peakStart : current?.peakStart
    )?.slice(0, 5);
    const end = (
      data.peakEnd !== undefined ? data.peakEnd : current?.peakEnd
    )?.slice(0, 5);
    if (!start !== !end)
      throw new BadRequestException('peakStart and peakEnd go together');
    if (start && end && start >= end)
      throw new BadRequestException('peakStart must be before peakEnd');
    return data;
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
