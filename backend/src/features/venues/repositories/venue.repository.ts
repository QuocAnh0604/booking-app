import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Venue, VenueStatus } from '../entities/venue.entity';
import { ProviderStatus } from '../../providers/entities/provider.entity';

export interface VenueSearchOptions {
  page: number;
  limit: number;
  providerId?: string;
  search?: string;
  onlyActive?: boolean;
}

@Injectable()
export class VenueRepository {
  constructor(
    @InjectRepository(Venue) private readonly repository: Repository<Venue>,
  ) {}

  create(data: DeepPartial<Venue>): Promise<Venue> {
    return this.repository.save(this.repository.create(data));
  }

  findById(id: string): Promise<Venue | null> {
    return this.repository.findOne({
      where: { id },
      relations: { provider: true, courts: true },
    });
  }

  findByProviderAndName(
    providerId: string,
    name: string,
  ): Promise<Venue | null> {
    return this.repository.findOne({ where: { providerId, name } });
  }

  async search(options: VenueSearchOptions): Promise<[Venue[], number]> {
    const query = this.repository.createQueryBuilder('venue');
    if (options.providerId)
      query.andWhere('venue.providerId = :providerId', {
        providerId: options.providerId,
      });
    if (options.search)
      query.andWhere('venue.name ILIKE :search', {
        search: `%${options.search}%`,
      });
    query.leftJoinAndSelect('venue.provider', 'provider');
    if (options.onlyActive)
      query
        .andWhere('venue.status = :status', { status: VenueStatus.ACTIVE })
        .andWhere('provider.status = :providerStatus', {
          providerStatus: ProviderStatus.ACTIVE,
        });
    query
      .orderBy('venue.createdAt', 'DESC')
      .skip((options.page - 1) * options.limit)
      .take(options.limit);
    return query.getManyAndCount();
  }

  async remove(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async update(id: string, data: DeepPartial<Venue>): Promise<Venue | null> {
    await this.repository.update(id, data);
    return this.findById(id);
  }
}
