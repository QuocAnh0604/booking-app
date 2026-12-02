import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { CourtPricingRule } from '../entities/court-pricing-rule.entity';

@Injectable()
export class PricingRuleRepository {
  constructor(
    @InjectRepository(CourtPricingRule)
    private readonly repository: Repository<CourtPricingRule>,
  ) {}

  findByCourt(courtId: string): Promise<CourtPricingRule[]> {
    return this.repository.find({
      where: { courtId },
      order: { isActive: 'DESC', createdAt: 'ASC' },
    });
  }

  findActiveByCourt(courtId: string): Promise<CourtPricingRule[]> {
    return this.repository.find({ where: { courtId, isActive: true } });
  }

  findById(id: string): Promise<CourtPricingRule | null> {
    return this.repository.findOneBy({ id });
  }

  create(data: DeepPartial<CourtPricingRule>): Promise<CourtPricingRule> {
    return this.repository.save(this.repository.create(data));
  }

  async update(
    id: string,
    data: DeepPartial<CourtPricingRule>,
  ): Promise<CourtPricingRule | null> {
    await this.repository.update(id, data);
    return this.findById(id);
  }
}
