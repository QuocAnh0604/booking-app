import { ProviderStatus } from '../providers/entities/provider.entity';
import { Venue, VenueStatus } from './entities/venue.entity';

/** Customers see a venue only while it and its provider are active. */
export const isVenueVisible = (venue: Pick<Venue, 'status' | 'provider'>) =>
  venue.status === VenueStatus.ACTIVE &&
  venue.provider?.status !== ProviderStatus.INACTIVE;
