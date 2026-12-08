export type VenueStatus = 'ACTIVE' | 'INACTIVE';

export interface Venue {
  readonly id: string;
  readonly providerId: string;
  readonly name: string;
  readonly address: string;
  readonly openTime: string;
  readonly closeTime: string;
  readonly phoneNumber: string | null;
  readonly description: string | null;
  readonly imageUrl: string | null;
  readonly status: VenueStatus;
  readonly provider?: {
    readonly id: string;
    readonly name: string;
    readonly phoneNumber: string | null;
    readonly status: VenueStatus;
  };
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface VenueInput {
  readonly id?: string;
  readonly providerId: string;
  readonly name: string;
  readonly address: string;
  readonly openTime?: string;
  readonly closeTime?: string;
  readonly phoneNumber?: string;
  readonly description?: string;
  readonly imageUrl?: string;
}

export interface VenueFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly providerId?: string;
  readonly search?: string;
  /** Staff and admin only: include hidden venues. */
  readonly includeInactive?: boolean;
}

export interface VenueView extends Venue {
  /** Customers can see it: the venue and its provider are active. */
  readonly visible: boolean;
  readonly area: string;
  readonly open: string;
  readonly courts: number;
  readonly sport: string;
  readonly price: number;
  readonly peak: number;
}
