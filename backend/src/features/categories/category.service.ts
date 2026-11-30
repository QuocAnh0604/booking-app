import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CategoryRepository } from './repositories/category.repository';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';
import { PgError, rethrowAsConflict } from '../../common/utils/db-error';

@Injectable()
export class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async create(dto: CreateCategoryDto): Promise<Category> {
    const name = this.normalizeName(dto.name);
    const slug = this.normalizeSlug(dto.slug);
    if (await this.categoryRepository.findBySlug(slug)) {
      throw new ConflictException('Category slug already exists');
    }

    try {
      return await this.categoryRepository.create({
        slug,
        name,
        description: dto.description?.trim() || null,
      });
    } catch (error) {
      this.rethrowIfDuplicate(error);
    }
  }

  findAll(): Promise<Category[]> {
    return this.categoryRepository.findAll();
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findById(id);
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const current = await this.findOne(id);
    const data: Partial<Category> = {};

    if (dto.slug !== undefined) data.slug = this.normalizeSlug(dto.slug);
    if (dto.name !== undefined) data.name = this.normalizeName(dto.name);
    if (dto.description !== undefined)
      data.description = dto.description.trim() || null;

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('At least one field is required');
    }

    if (data.slug && data.slug !== current.slug) {
      const duplicate = await this.categoryRepository.findBySlug(data.slug);
      if (duplicate && duplicate.id !== id)
        throw new ConflictException('Category slug already exists');
    }

    try {
      return (await this.categoryRepository.update(id, data)) ?? current;
    } catch (error) {
      this.rethrowIfDuplicate(error);
    }
  }

  async remove(id: string): Promise<{ message: string }> {
    await this.findOne(id);
    try {
      await this.categoryRepository.remove(id);
    } catch (error) {
      rethrowAsConflict(
        error,
        PgError.FOREIGN_KEY,
        'Category is still used by one or more courts',
      );
    }
    return { message: 'Category deleted successfully' };
  }

  private normalizeName(value: string): string {
    const name = value.trim();
    if (!name) throw new BadRequestException('Category name is required');
    return name;
  }

  private normalizeSlug(value: string): string {
    return value.trim().toLowerCase();
  }

  private rethrowIfDuplicate(error: unknown): never {
    rethrowAsConflict(error, PgError.UNIQUE, 'Category slug already exists');
  }
}
