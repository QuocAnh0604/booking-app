import { Injectable, NotFoundException } from '@nestjs/common';
import { PgError, rethrowAsConflict } from '../../common/utils/db-error';
import { CreateProviderDto } from './dto/create-provider.dto';
import { UpdateProviderDto } from './dto/update-provider.dto';
import { Provider, ProviderStatus } from './entities/provider.entity';
import { ProviderRepository } from './repositories/provider.repository';

@Injectable()
export class ProvidersService {
  constructor(private readonly repository: ProviderRepository) {}

  create(dto: CreateProviderDto): Promise<Provider> {
    return this.repository.create({
      name: dto.name.trim(),
      address: dto.address.trim(),
      phoneNumber: dto.phoneNumber?.trim() || null,
      description: dto.description?.trim() || null,
      imageUrl: dto.imageUrl?.trim() || null,
    });
  }

  findAll(): Promise<Provider[]> {
    return this.repository.findAll();
  }

  async findOne(id: string): Promise<Provider> {
    const provider = await this.repository.findById(id);
    if (!provider) throw new NotFoundException('Provider not found');
    return provider;
  }

  async update(id: string, dto: UpdateProviderDto): Promise<Provider> {
    await this.findOne(id);
    const updated = await this.repository.update(id, {
      ...dto,
      name: dto.name?.trim(),
      address: dto.address?.trim(),
      phoneNumber:
        dto.phoneNumber === undefined
          ? undefined
          : dto.phoneNumber.trim() || null,
      description:
        dto.description === undefined
          ? undefined
          : dto.description.trim() || null,
      imageUrl:
        dto.imageUrl === undefined ? undefined : dto.imageUrl.trim() || null,
    });
    if (!updated) throw new NotFoundException('Provider not found');
    return updated;
  }

  async activate(id: string): Promise<Provider> {
    return this.setStatus(id, ProviderStatus.ACTIVE);
  }

  async deactivate(id: string): Promise<Provider> {
    return this.setStatus(id, ProviderStatus.INACTIVE);
  }

  private async setStatus(
    id: string,
    status: ProviderStatus,
  ): Promise<Provider> {
    await this.findOne(id);
    const updated = await this.repository.update(id, { status });
    if (!updated) throw new NotFoundException('Provider not found');
    return updated;
  }

  async remove(id: string): Promise<Provider> {
    const provider = await this.findOne(id);
    try {
      await this.repository.remove(id);
    } catch (error) {
      rethrowAsConflict(
        error,
        PgError.FOREIGN_KEY,
        'Provider is still used by one or more venues',
      );
    }
    return provider;
  }
}
