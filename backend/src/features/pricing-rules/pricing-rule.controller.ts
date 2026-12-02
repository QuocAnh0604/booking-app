import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import {
  CreatePricingRuleDto,
  PriceQueryDto,
  UpdatePricingRuleDto,
} from './dto/pricing-rule.dto';
import { PricingRulePolicy } from './pricing-rule.policy';
import { PricingRuleService } from './pricing-rule.service';

@Controller()
export class PricingRuleController {
  constructor(private readonly pricing: PricingRuleService) {}

  @Get('courts/:id/price')
  @Can.Anyone()
  price(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query() query: PriceQueryDto,
  ) {
    return this.pricing.quote(id, query.startAt, query.endAt);
  }

  @Get('courts/:id/pricing-rules')
  @Can(PricingRulePolicy, 'manage')
  list(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.pricing.list(id);
  }

  @Post('courts/:id/pricing-rules')
  @HttpCode(HttpStatus.CREATED)
  @Can(PricingRulePolicy, 'manage')
  create(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreatePricingRuleDto,
  ) {
    return this.pricing.create(id, dto);
  }

  @Patch('pricing-rules/:id')
  @Can(PricingRulePolicy, 'manage')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdatePricingRuleDto,
  ) {
    return this.pricing.update(id, dto);
  }

  @Delete('pricing-rules/:id')
  @Can(PricingRulePolicy, 'manage')
  deactivate(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.pricing.deactivate(id);
  }
}
