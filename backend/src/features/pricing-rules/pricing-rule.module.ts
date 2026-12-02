import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CourtModule } from '../courts/court.module';
import { CourtPricingRule } from './entities/court-pricing-rule.entity';
import { PricingRuleController } from './pricing-rule.controller';
import { PricingRulePolicy } from './pricing-rule.policy';
import { PricingRuleService } from './pricing-rule.service';
import { PricingRuleRepository } from './repositories/pricing-rule.repository';

@Module({
  imports: [TypeOrmModule.forFeature([CourtPricingRule]), CourtModule],
  controllers: [PricingRuleController],
  providers: [PricingRuleService, PricingRuleRepository, PricingRulePolicy],
  exports: [PricingRuleService],
})
export class PricingRuleModule {}
