import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PgError, rethrowAsConflict } from '../../common/utils/db-error';
import { Paginated, requiredText } from '../../common/utils/text';
import { ProviderRepository } from '../providers/repositories/provider.repository';
import { CreateVenueDto } from './dto/create-venue.dto';
import { FilterVenueDto } from './dto/filter-venue.dto';
import { UpdateVenueDto } from './dto/update-venue.dto';
import { Venue, VenueStatus } from './entities/venue.entity';
import type { User } from '../users/entities/user.entity';
import { isManagementRole } from '../../common/utils/roles';
import { isVenueVisible } from './venue-visibility';
import { VenueRepository } from './repositories/venue.repository';

@Injectable()
export class VenueService {
  constructor(
    private readonly venueRepository: VenueRepository,
    private readonly providerRepository: ProviderRepository,
  ) {}

  async create(dto: CreateVenueDto): Promise<Venue> {
    const name = requiredText(dto.name, 255, 'Name');
    const provider = await this.providerRepository.findById(dto.providerId);
    if (!provider) throw new BadRequestException('Provider does not exist');
    if (
      await this.venueRepository.findByProviderAndName(dto.providerId, name)
    ) {
      throw new ConflictException(
        'Venue name already exists for this provider',
      );
    }
    try {
      return await this.venueRepository.create({
        providerId: dto.providerId,
        name,
        address: requiredText(dto.address, 500, 'Address'),
        openTime: dto.openTime ?? '06:00',
        closeTime: dto.closeTime ?? '22:00',
        phoneNumber: dto.phoneNumber?.trim() || null,
        description: dto.description?.trim() || null,
        imageUrl: dto.imageUrl?.trim() || null,
        status: VenueStatus.ACTIVE,
      });
    } catch (error) {
      this.rethrowDuplicate(error);
    }
  }

  async findAll(
    user: User | null,
    filter: FilterVenueDto,
  ): Promise<Paginated<Venue>> {
    const [items, total] = await this.venueRepository.search({
      ...filter,
      onlyActive: !(filter.includeInactive && isManagementRole(user)),
    });
    return { items, total, page: filter.page, limit: filter.limit };
  }

  /** Customers see a venue only while it and its provider are active; staff and admin see any. */
  async findOne(user: User | null, id: string): Promise<Venue> {
    const venue = await this.venueRepository.findById(id);
    if (!venue || (!isManagementRole(user) && !isVenueVisible(venue)))
      throw new NotFoundException('Venue not found');
    return venue;
  }

  async update(id: string, dto: UpdateVenueDto): Promise<Venue> {
    const current = await this.getAny(id);
    const data: Partial<Venue> = {};
    if (dto.name !== undefined) data.name = requiredText(dto.name, 255, 'Name');
    if (dto.address !== undefined)
      data.address = requiredText(dto.address, 500, 'Address');
    if (dto.openTime !== undefined) data.openTime = dto.openTime;
    if (dto.closeTime !== undefined) data.closeTime = dto.closeTime;
    if (dto.phoneNumber !== undefined)
      data.phoneNumber = dto.phoneNumber.trim() || null;
    if (dto.description !== undefined)
      data.description = dto.description.trim() || null;
    if (dto.imageUrl !== undefined) data.imageUrl = dto.imageUrl.trim() || null;
    if (dto.providerId !== undefined && dto.providerId !== current.providerId) {
      if (!(await this.providerRepository.findById(dto.providerId)))
        throw new BadRequestException('Provider does not exist');
      data.providerId = dto.providerId;
    }
    if (!Object.keys(data).length)
      throw new BadRequestException('At least one field is required');
    const providerId = data.providerId ?? current.providerId;
    if (data.name && (data.name !== current.name || data.providerId)) {
      const duplicate = await this.venueRepository.findByProviderAndName(
        providerId,
        data.name,
      );
      if (duplicate && duplicate.id !== id)
        throw new ConflictException(
          'Venue name already exists for this provider',
        );
    }
    try {
      return (await this.venueRepository.update(id, data)) ?? current;
    } catch (error) {
      this.rethrowDuplicate(error);
    }
  }

  async activate(id: string): Promise<Venue> {
    await this.getAny(id);
    return (await this.venueRepository.update(id, {
      status: VenueStatus.ACTIVE,
    }))!;
  }

  async deactivate(id: string): Promise<Venue> {
    await this.getAny(id);
    return (await this.venueRepository.update(id, {
      status: VenueStatus.INACTIVE,
    }))!;
  }

  /** Hard delete; a venue that still has courts must be hidden instead. */
  async remove(id: string): Promise<Venue> {
    const venue = await this.getAny(id);
    try {
      await this.venueRepository.remove(id);
    } catch (error) {
      rethrowAsConflict(
        error,
        PgError.FOREIGN_KEY,
        'Venue still has courts; hide it instead',
      );
    }
    return venue;
  }

  private async getAny(id: string): Promise<Venue> {
    const venue = await this.venueRepository.findById(id);
    if (!venue) throw new NotFoundException('Venue not found');
    return venue;
  }
  private rethrowDuplicate(error: unknown): never {
    rethrowAsConflict(
      error,
      PgError.UNIQUE,
      'Venue name already exists for this provider',
    );
  }
}
