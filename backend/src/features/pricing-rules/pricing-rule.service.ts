import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CourtRepository } from '../courts/repositories/court.repository';
import { parseSlot } from '../../common/utils/time';
import {
  CreatePricingRuleDto,
  UpdatePricingRuleDto,
} from './dto/pricing-rule.dto';
import { CourtPricingRule } from './entities/court-pricing-rule.entity';
import { PriceQuote, quotePrice } from './price-calculator';
import { PricingRuleRepository } from './repositories/pricing-rule.repository';

@Injectable()
export class PricingRuleService {
  constructor(
    private readonly rules: PricingRuleRepository,
    private readonly courts: CourtRepository,
  ) {}

  async list(courtId: string): Promise<CourtPricingRule[]> {
    await this.getCourt(courtId);
    return this.rules.findByCourt(courtId);
  }

  async create(courtId: string, dto: CreatePricingRuleDto) {
    await this.getCourt(courtId);
    const data = this.normalize(dto);
    this.assertConsistent(data);
    return this.rules.create({ ...data, courtId, isActive: true });
  }

  async update(id: string, dto: UpdatePricingRuleDto) {
    const current = await this.getRule(id);
    const data = this.normalize(dto);
    this.assertConsistent({ ...current, ...data });
    return (await this.rules.update(id, data)) ?? current;
  }

  /** Soft delete: old bookings keep their price snapshot, the rule just stops applying. */
  async deactivate(id: string) {
    await this.getRule(id);
    return this.rules.update(id, { isActive: false });
  }

  async quote(courtId: string, start: string, end: string) {
    const court = await this.getCourt(courtId);
    const { startAt, endAt } = parseSlot(start, end);
    return {
      courtId,
      ...(await this.quoteFor(court.id, court.basePrice, startAt, endAt)),
    };
  }

  /** Price of one unit of [startAt, endAt) on a court, with its active rules. */
  async quoteFor(
    courtId: string,
    basePrice: number,
    startAt: Date,
    endAt: Date,
  ): Promise<PriceQuote> {
    const rules = await this.rules.findActiveByCourt(courtId);
    return quotePrice(basePrice, rules, startAt, endAt);
  }

  private normalize(dto: UpdatePricingRuleDto): Partial<CourtPricingRule> {
    const data: Partial<CourtPricingRule> = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.surchargePercent !== undefined)
      data.surchargePercent = dto.surchargePercent;
    if (dto.daysOfWeek !== undefined)
      data.daysOfWeek = dto.daysOfWeek.length
        ? [...dto.daysOfWeek].sort((a, b) => a - b)
        : null;
    if (dto.startTime !== undefined) data.startTime = dto.startTime || null;
    if (dto.endTime !== undefined) data.endTime = dto.endTime || null;
    if (dto.validFrom !== undefined) data.validFrom = dto.validFrom || null;
    if (dto.validTo !== undefined) data.validTo = dto.validTo || null;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    return data;
  }

  // Same rules as the table's CHECK constraints, reported as 400 instead of 500.
  private assertConsistent(rule: Partial<CourtPricingRule>) {
    if (rule.name !== undefined && !rule.name)
      throw new BadRequestException('name is required');
    if (!rule.startTime !== !rule.endTime)
      throw new BadRequestException('startTime and endTime go together');
    if (
      rule.startTime &&
      rule.startTime.slice(0, 5) === rule.endTime?.slice(0, 5)
    )
      throw new BadRequestException('startTime and endTime must differ');
    if (rule.validFrom && rule.validTo && rule.validFrom > rule.validTo)
      throw new BadRequestException('validFrom must not be after validTo');
  }

  private async getCourt(courtId: string) {
    const court = await this.courts.findById(courtId);
    if (!court) throw new NotFoundException('Court not found');
    return court;
  }

  private async getRule(id: string) {
    const rule = await this.rules.findById(id);
    if (!rule) throw new NotFoundException('Pricing rule not found');
    return rule;
  }
}
