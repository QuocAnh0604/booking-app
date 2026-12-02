import { Role } from './enums/role.enum';
import type { User } from '../features/users/entities/user.entity';
import type { Booking } from '../features/bookings/entities/booking.entity';
import { BookingPolicy } from '../features/bookings/booking.policy';
import { CategoryPolicy } from '../features/categories/category.policy';
import { CourtPolicy } from '../features/courts/court.policy';
import { VenuePolicy } from '../features/venues/venue.policy';
import { ProvidersPolicy } from '../features/providers/providers.policy';
import { UserPolicy } from '../features/users/policies/user.policy';

const as = (role: Role, id = 'u1') => ({ id, role }) as User;
const admin = as(Role.ADMIN);
const staff = as(Role.STAFF);
const customer = as(Role.CUSTOMER);

describe('catalog policies', () => {
  it.each([CategoryPolicy, CourtPolicy, VenuePolicy, ProvidersPolicy])(
    '%p: admin bypasses, staff manages, customer cannot',
    (P) => {
      const policy = new P() as unknown as Record<
        string,
        (u: User | null) => boolean | undefined
      >;
      expect(policy.before(admin)).toBe(true);
      expect(policy.before(customer)).toBeUndefined();
      for (const action of ['create', 'update', 'remove']) {
        expect(policy[action](staff)).toBe(true);
        expect(policy[action](customer)).toBe(false);
      }
    },
  );

  it('court and venue view needs a logged-in user', () => {
    expect(new CourtPolicy().view(customer)).toBe(true);
    expect(new VenuePolicy().view(null)).toBe(false);
  });
});

describe('UserPolicy', () => {
  it('lets a user access only themselves; admin-only otherwise', () => {
    const p = new UserPolicy();
    expect(p.before(admin)).toBe(true);
    expect(p.access(customer, 'u1')).toBe(true);
    expect(p.access(customer, 'u2')).toBe(false);
    expect(p.list(customer)).toBe(false);
  });
});

describe('BookingPolicy', () => {
  const p = new BookingPolicy();
  const mine = { userId: 'u1' } as Booking;
  const theirs = { userId: 'u2' } as Booking;

  it('customers see and cancel only their own bookings', () => {
    expect(p.canView(customer, mine)).toBe(true);
    expect(p.canView(customer, theirs)).toBe(false);
    expect(p.canCancel(customer, theirs)).toBe(false);
    expect(p.canCancel(staff, theirs)).toBe(true);
  });

  it('only staff/admin change status and see reports; only admin deletes', () => {
    expect(p.canChangeStatus(customer)).toBe(false);
    expect(p.canViewReports(staff)).toBe(true);
    expect(p.canDelete(staff)).toBe(false);
    expect(p.canDelete(admin)).toBe(true);
    expect(p.canCreate(customer)).toBe(true);
  });
});
