import type { PriceQuote, PricingRule, PricingRuleInput } from '../types';
import { api } from './client';

export const pricingRulesApi = {
  quote: (courtId: string, startAt: string, endAt: string): Promise<PriceQuote> =>
    api.get<PriceQuote>(`/courts/${courtId}/price`, { params: { startAt, endAt } }).then((r) => r.data),
  list: (courtId: string): Promise<PricingRule[]> =>
    api.get<PricingRule[]>(`/courts/${courtId}/pricing-rules`).then((r) => r.data),
  create: (courtId: string, data: PricingRuleInput): Promise<PricingRule> =>
    api.post<PricingRule>(`/courts/${courtId}/pricing-rules`, data).then((r) => r.data),
  update: (id: string, data: Partial<PricingRuleInput>): Promise<PricingRule> =>
    api.patch<PricingRule>(`/pricing-rules/${id}`, data).then((r) => r.data),
  deactivate: (id: string): Promise<PricingRule> =>
    api.delete<PricingRule>(`/pricing-rules/${id}`).then((r) => r.data),
};
