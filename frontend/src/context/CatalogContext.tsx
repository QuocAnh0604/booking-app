import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { courtsApi } from '../api/courts.api';
import { venuesApi } from '../api/venues.api';
import type {
  Availability,
  Court,
  CourtInput,
  CourtView,
  Venue,
  VenueInput,
  VenueView,
} from '../types';
import { isManagementRole } from '../utils';
import { useAuth } from './AuthContext';

export interface CatalogContextValue {
  /** What customers see: hidden venues and courts (or of a hidden provider) are left out. */
  readonly venues: readonly VenueView[];
  readonly courts: readonly CourtView[];
  /** Everything, hidden included; filled for staff and admin only. */
  readonly allVenues: readonly VenueView[];
  readonly allCourts: readonly CourtView[];
  readonly setVenueActive: (id: string, active: boolean) => Promise<void>;
  readonly setCourtActive: (id: string, active: boolean) => Promise<void>;
  readonly loading: boolean;
  readonly error: unknown;
  readonly loadAvailability: (id: string, date: string) => Promise<Availability>;
  readonly upsertVenue: (data: VenueInput) => Promise<void>;
  readonly removeVenue: (id: string) => Promise<void>;
  readonly upsertCourt: (data: CourtInput) => Promise<void>;
  readonly removeCourt: (id: string) => Promise<void>;
  readonly reload: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

const isVenueVisible = (venue: Venue): boolean =>
  venue.status === 'ACTIVE' && venue.provider?.status !== 'INACTIVE';

const courtView = (court: Court, visibleVenueIds: ReadonlySet<string>): CourtView => ({
  ...court,
  active: court.status === 'ACTIVE',
  visible: court.status === 'ACTIVE' && visibleVenueIds.has(court.venueId),
  sport: court.category?.name || '',
  price: court.basePrice,
});

const venueView = (venue: Venue, courts: readonly CourtView[]): VenueView => {
  const venueCourts = courts.filter((court) => court.venueId === venue.id);
  const firstCourt = venueCourts[0];
  return {
    ...venue,
    visible: isVenueVisible(venue),
    area: venue.address,
    open: `${venue.openTime}–${venue.closeTime}`,
    courts: venueCourts.length,
    sport: firstCourt?.category?.name || '',
    price: firstCourt?.basePrice || 0,
    peak: firstCourt?.peakPrice ?? firstCourt?.basePrice ?? 0,
  };
};

export function CatalogProvider({ children }: { readonly children: ReactNode }) {
  const { user } = useAuth();
  const [venues, setVenues] = useState<VenueView[]>([]);
  const [courts, setCourts] = useState<CourtView[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async (): Promise<void> => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const includeInactive = isManagementRole(user.role);
      const [venueResult, courtResult] = await Promise.all([
        venuesApi.list({ limit: 100, includeInactive }),
        courtsApi.list({ limit: 100, includeInactive }),
      ]);
      const visibleVenueIds = new Set(
        venueResult.items.filter(isVenueVisible).map((venue) => venue.id),
      );
      const nextCourts = courtResult.items.map((court) => courtView(court, visibleVenueIds));
      setCourts(nextCourts);
      setVenues(venueResult.items.map((venue) => venueView(venue, nextCourts)));
    } catch (nextError: unknown) {
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    void Promise.resolve()
      .then(() => (active ? reload() : undefined))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [user, reload]);

  // Customer-facing lists; venue court counts only count courts customers can book.
  const visibleCourts = useMemo(() => courts.filter((court) => court.visible), [courts]);
  const visibleVenues = useMemo(
    () =>
      venues
        .filter((venue) => venue.visible)
        .map((venue) => ({
          ...venue,
          courts: visibleCourts.filter((court) => court.venueId === venue.id).length,
        })),
    [venues, visibleCourts],
  );

  const value = useMemo<CatalogContextValue>(
    () => ({
      venues: user ? visibleVenues : [],
      courts: user ? visibleCourts : [],
      allVenues: user ? venues : [],
      allCourts: user ? courts : [],
      setVenueActive: async (id: string, active: boolean): Promise<void> => {
        await (active ? venuesApi.activate(id) : venuesApi.deactivate(id));
        await reload();
      },
      setCourtActive: async (id: string, active: boolean): Promise<void> => {
        await (active ? courtsApi.activate(id) : courtsApi.deactivate(id));
        await reload();
      },
      loading,
      error: user ? error : null,
      loadAvailability: (id: string, date: string) => courtsApi.availability(id, date),
      upsertVenue: async ({ id, ...data }: VenueInput): Promise<void> => {
        if (id) await venuesApi.update(id, data);
        else await venuesApi.create(data);
        await reload();
      },
      removeVenue: async (id: string): Promise<void> => {
        await venuesApi.remove(id);
        await reload();
      },
      upsertCourt: async ({ id, ...data }: CourtInput): Promise<void> => {
        if (id) await courtsApi.update(id, data);
        else await courtsApi.create(data);
        await reload();
      },
      removeCourt: async (id: string): Promise<void> => {
        await courtsApi.remove(id);
        await reload();
      },
      reload,
    }),
    [user, venues, courts, visibleVenues, visibleCourts, loading, error, reload],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCatalog = (): CatalogContextValue => {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error('useCatalog must be used within CatalogProvider');
  }
  return context;
};
