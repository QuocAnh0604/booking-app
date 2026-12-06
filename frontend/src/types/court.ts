export type CourtStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';

export interface CourtCategorySummary {
  readonly id?: string;
  readonly name: string;
  readonly slug?: string;
}

export interface CourtVenueSummary {
  readonly id?: string;
  readonly name: string;
  readonly openTime?: string;
  readonly closeTime?: string;
}

export interface Court {
  readonly id: string;
  readonly venueId: string;
  readonly categoryId: string;
  readonly name: string;
  readonly description: string | null;
  readonly basePrice: number;
  readonly capacity: number;
  readonly peakPrice: number | null;
  readonly peakStart: string | null;
  readonly peakEnd: string | null;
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
  readonly peakPrice?: number | null;
  readonly peakStart?: string | null;
  readonly peakEnd?: string | null;
}

export interface CourtFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly venueId?: string;
  readonly categoryId?: string;
  readonly search?: string;
  readonly status?: CourtStatus;
  /** Staff and admin only: include hidden courts. */
  readonly includeInactive?: boolean;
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

export interface CourtView extends Court {
  /** The court's own status is ACTIVE. */
  readonly active: boolean;
  /** Customers can see and book it: the court, its venue and its provider are all active. */
  readonly visible: boolean;
  readonly sport: string;
  readonly price: number;
}
