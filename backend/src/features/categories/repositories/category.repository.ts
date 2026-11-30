import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Category } from '../entities/category.entity';

@Injectable()
export class CategoryRepository {
  constructor(
    @InjectRepository(Category)
    private readonly repository: Repository<Category>,
  ) {}

  create(data: DeepPartial<Category>): Promise<Category> {
    return this.repository.save(this.repository.create(data));
  }

  findAll(): Promise<Category[]> {
    return this.repository.find({
      relations: { courts: true },
      order: { name: 'ASC' },
    });
  }

  findById(id: string): Promise<Category | null> {
    return this.repository.findOne({
      where: { id },
      relations: { courts: true },
    });
  }

  findBySlug(slug: string): Promise<Category | null> {
    return this.repository.findOne({ where: { slug } });
  }

  async update(
    id: string,
    data: DeepPartial<Category>,
  ): Promise<Category | null> {
    await this.repository.update(id, data);
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
