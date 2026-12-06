import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Court, CourtStatus } from '../entities/court.entity';
import { VenueStatus } from '../../venues/entities/venue.entity';
import { ProviderStatus } from '../../providers/entities/provider.entity';

export interface CourtSearchOptions {
  page: number;
  limit: number;
  venueId?: string;
  categoryId?: string;
  search?: string;
  status?: CourtStatus;
  onlyActive?: boolean;
}

@Injectable()
export class CourtRepository {
  constructor(
    @InjectRepository(Court) private readonly repository: Repository<Court>,
  ) {}

  create(data: DeepPartial<Court>): Promise<Court> {
    return this.repository.save(this.repository.create(data));
  }

  findById(id: string): Promise<Court | null> {
    return this.repository.findOne({
      where: { id },
      relations: { venue: { provider: true }, category: true },
    });
  }

  findByVenueAndName(venueId: string, name: string): Promise<Court | null> {
    return this.repository.findOne({ where: { venueId, name } });
  }

  async search(options: CourtSearchOptions): Promise<[Court[], number]> {
    const query = this.repository
      .createQueryBuilder('court')
      .leftJoinAndSelect('court.venue', 'venue')
      .leftJoin('venue.provider', 'provider')
      .leftJoinAndSelect('court.category', 'category');
    if (options.venueId)
      query.andWhere('court.venueId = :venueId', { venueId: options.venueId });
    if (options.categoryId)
      query.andWhere('court.categoryId = :categoryId', {
        categoryId: options.categoryId,
      });
    if (options.search)
      query.andWhere('court.name ILIKE :search', {
        search: `%${options.search}%`,
      });
    if (options.status)
      query.andWhere('court.status = :status', { status: options.status });
    if (options.onlyActive)
      query
        .andWhere('court.status = :active', { active: CourtStatus.ACTIVE })
        .andWhere('venue.status = :venueActive', {
          venueActive: VenueStatus.ACTIVE,
        })
        .andWhere('provider.status = :providerActive', {
          providerActive: ProviderStatus.ACTIVE,
        });
    query
      .orderBy('court.createdAt', 'DESC')
      .skip((options.page - 1) * options.limit)
      .take(options.limit);
    return query.getManyAndCount();
  }

  async remove(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async update(id: string, data: DeepPartial<Court>): Promise<Court | null> {
    await this.repository.update(id, data);
    return this.findById(id);
  }
}
