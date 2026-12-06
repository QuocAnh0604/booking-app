import { isVenueVisible } from '../venues/venue-visibility';
import { Court, CourtStatus } from './entities/court.entity';

/** A court is bookable and listed for customers only while it, its venue and its provider are active. */
export const isCourtVisible = (court: Pick<Court, 'status' | 'venue'>) =>
  court.status === CourtStatus.ACTIVE &&
  !!court.venue &&
  isVenueVisible(court.venue);
