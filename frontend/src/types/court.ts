export type CourtStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';

export interface CourtCategorySummary {
  readonly id?: string;
  readonly name: string;
  readonly slug?: string;
}

export interface CourtVenueSummary {
  readonly id?: string;
  readonly name: string;
}

export interface Court {
  readonly id: string;
  readonly venueId: string;
  readonly categoryId: string;
  readonly name: string;
  readonly description: string | null;
  readonly basePrice: number;
  readonly capacity: number;
  readonly status: CourtStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly category?: CourtCategorySummary;
  readonly venue?: CourtVenueSummary;
}

export interface CourtInput {
  readonly id?: string;
  readonly venueId: string;
  readonly categoryId: string;
  readonly name: string;
  readonly description?: string;
  readonly basePrice?: number;
  readonly capacity?: number;
}

export interface CourtFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly venueId?: string;
  readonly categoryId?: string;
  readonly search?: string;
  readonly status?: CourtStatus;
}

export interface BusyBooking {
  readonly id: string;
  readonly startAt: string;
  readonly endAt: string;
  readonly status: string;
}

export interface Availability {
  readonly courtId: string;
  readonly date: string;
  readonly openTime: string;
  readonly closeTime: string;
  readonly busy: readonly BusyBooking[];
}

export interface PricingRule {
  readonly id: string;
  readonly courtId: string;
  readonly name: string;
  readonly surchargePercent: number;
  readonly daysOfWeek: readonly number[] | null;
  readonly startTime: string | null;
  readonly endTime: string | null;
  readonly validFrom: string | null;
  readonly validTo: string | null;
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface PricingRuleInput {
  readonly name: string;
  readonly surchargePercent: number;
  readonly daysOfWeek?: readonly number[];
  readonly startTime?: string;
  readonly endTime?: string;
  readonly validFrom?: string;
  readonly validTo?: string;
  readonly isActive?: boolean;
}

export interface PriceQuote {
  readonly basePrice: number;
  readonly hours: number;
  readonly unitPrice: number;
  readonly totalPrice: number;
  readonly appliedRules: readonly string[];
}

export interface CourtView extends Court {
  readonly active: boolean;
  readonly sport: string;
  readonly price: number;
}
