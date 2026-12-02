import { api } from './api';
export interface PricingRule { id: string; courtId: string; name: string; surchargePercent: number; daysOfWeek: number[] | null; startTime: string | null; endTime: string | null; validFrom: string | null; validTo: string | null; isActive: boolean; createdAt: string; updatedAt: string }
export interface PricingRuleInput { name: string; surchargePercent: number; daysOfWeek?: number[]; startTime?: string; endTime?: string; validFrom?: string; validTo?: string; isActive?: boolean }
export interface PriceQuote { basePrice: number; hours: number; unitPrice: number; totalPrice: number; appliedRules: string[] }
export const pricingRulesApi = {
    quote: (courtId: string, startAt: string, endAt: string) => api.get<PriceQuote>(`/courts/${courtId}/price`, { params: { startAt, endAt } }).then((r) => r.data),
    list: (courtId: string) => api.get<PricingRule[]>(`/courts/${courtId}/pricing-rules`).then((r) => r.data),
    create: (courtId: string, data: PricingRuleInput) => api.post<PricingRule>(`/courts/${courtId}/pricing-rules`, data).then((r) => r.data),
    update: (id: string, data: Partial<PricingRuleInput>) => api.patch<PricingRule>(`/pricing-rules/${id}`, data).then((r) => r.data),
    deactivate: (id: string) => api.delete<PricingRule>(`/pricing-rules/${id}`).then((r) => r.data),
};
