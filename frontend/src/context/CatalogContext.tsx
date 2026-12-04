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
import { pricingRulesApi } from '../api/pricingRules.api';
import { venuesApi } from '../api/venues.api';
import type {
  Availability,
  Court,
  CourtInput,
  CourtView,
  PricingRule,
  Venue,
  VenueInput,
  VenueView,
} from '../types';
import { useAuth } from './AuthContext';

export interface CatalogContextValue {
  readonly venues: readonly VenueView[];
  readonly courts: readonly CourtView[];
  readonly loading: boolean;
  readonly error: unknown;
  readonly loadAvailability: (id: string, date: string) => Promise<Availability>;
  readonly loadPricingRules: (id: string) => Promise<PricingRule[]>;
  readonly upsertVenue: (data: VenueInput) => Promise<void>;
  readonly removeVenue: (id: string) => Promise<void>;
  readonly upsertCourt: (data: CourtInput) => Promise<void>;
  readonly removeCourt: (id: string) => Promise<void>;
  readonly reload: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

const courtView = (court: Court): CourtView => ({
  ...court,
  active: court.status === 'ACTIVE',
  sport: court.category?.name || '',
  price: court.basePrice,
});

const venueView = (venue: Venue, courts: readonly CourtView[]): VenueView => {
  const venueCourts = courts.filter((court) => court.venueId === venue.id);
  const firstCourt = venueCourts[0];
  return {
    ...venue,
    area: venue.address,
    open: `${venue.openTime}–${venue.closeTime}`,
    courts: venueCourts.length,
    sport: firstCourt?.category?.name || '',
    price: firstCourt?.basePrice || 0,
    peak: firstCourt?.basePrice || 0,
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
      const [venueResult, courtResult] = await Promise.all([
        venuesApi.list({ limit: 100 }),
        courtsApi.list({ limit: 100 }),
      ]);
      const nextCourts = courtResult.items.map(courtView);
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

  const value = useMemo<CatalogContextValue>(
    () => ({
      venues: user ? venues : [],
      courts: user ? courts : [],
      loading,
      error: user ? error : null,
      loadAvailability: (id: string, date: string) => courtsApi.availability(id, date),
      loadPricingRules: (id: string) => pricingRulesApi.list(id),
      upsertVenue: async (data: VenueInput): Promise<void> => {
        if (data.id) await venuesApi.update(data.id, data);
        else await venuesApi.create(data);
        await reload();
      },
      removeVenue: async (id: string): Promise<void> => {
        await venuesApi.remove(id);
        await reload();
      },
      upsertCourt: async (data: CourtInput): Promise<void> => {
        if (data.id) await courtsApi.update(data.id, data);
        else await courtsApi.create(data);
        await reload();
      },
      removeCourt: async (id: string): Promise<void> => {
        await courtsApi.remove(id);
        await reload();
      },
      reload,
    }),
    [user, venues, courts, loading, error, reload],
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
