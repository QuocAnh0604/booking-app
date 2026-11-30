import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Provider } from '../entities/provider.entity';

@Injectable()
export class ProviderRepository {
  constructor(
    @InjectRepository(Provider)
    private readonly repository: Repository<Provider>,
  ) {}

  create(data: DeepPartial<Provider>): Promise<Provider> {
    return this.repository.save(this.repository.create(data));
  }

  findAll(): Promise<Provider[]> {
    return this.repository.find({ relations: { venues: true } });
  }

  findById(id: string): Promise<Provider | null> {
    return this.repository.findOne({
      where: { id },
      relations: { venues: true },
    });
  }

  async update(
    id: string,
    data: DeepPartial<Provider>,
  ): Promise<Provider | null> {
    await this.repository.update(id, data);
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
