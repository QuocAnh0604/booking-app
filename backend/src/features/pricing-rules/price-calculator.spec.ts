import { PriceRule, quotePrice } from './price-calculator';

const rule = (
  r: Partial<PriceRule> & Pick<PriceRule, 'name' | 'surchargePercent'>,
): PriceRule => ({
  daysOfWeek: null,
  startTime: null,
  endTime: null,
  validFrom: null,
  validTo: null,
  ...r,
});
const vn = (iso: string) => new Date(`${iso}+07:00`);
const evening = rule({
  name: 'evening',
  surchargePercent: 50,
  startTime: '18:00',
  endTime: '22:00',
});
const weekend = rule({
  name: 'weekend',
  surchargePercent: 30,
  daysOfWeek: [0, 6],
});

describe('quotePrice', () => {
  it('uses the base price when no rule applies', () => {
    // 2026-12-02 is a Wednesday.
    expect(
      quotePrice(
        100_000,
        [evening, weekend],
        vn('2026-12-02T08:00:00'),
        vn('2026-12-02T10:00:00'),
      ),
    ).toEqual({
      basePrice: 100_000,
      hours: 2,
      unitPrice: 100_000,
      totalPrice: 200_000,
      appliedRules: [],
    });
  });

  it('adds stacked rules together (DB.md example: 100k → 180k)', () => {
    // 2026-12-05 is a Saturday.
    expect(
      quotePrice(
        100_000,
        [evening, weekend],
        vn('2026-12-05T18:00:00'),
        vn('2026-12-05T20:00:00'),
      ),
    ).toMatchObject({
      unitPrice: 180_000,
      totalPrice: 360_000,
      appliedRules: ['evening', 'weekend'],
    });
  });

  it('prices each part of a slot that crosses a rule edge', () => {
    // 17:00–18:00 at base, 18:00–19:00 at +50%.
    expect(
      quotePrice(
        100_000,
        [evening],
        vn('2026-12-02T17:00:00'),
        vn('2026-12-02T19:00:00'),
      ),
    ).toMatchObject({
      totalPrice: 250_000,
      unitPrice: 125_000,
      appliedRules: ['evening'],
    });
  });

  it('handles rules that wrap past midnight and slots that cross midnight', () => {
    const night = rule({
      name: 'night',
      surchargePercent: -20,
      startTime: '22:00',
      endTime: '06:00',
    });
    // 21:00–23:00 Wed: 1h base + 1h at -20%; then Thu 05:00–07:00: 1h -20% + 1h base.
    expect(
      quotePrice(
        100_000,
        [night],
        vn('2026-12-02T21:00:00'),
        vn('2026-12-02T23:00:00'),
      ).totalPrice,
    ).toBe(180_000);
    expect(
      quotePrice(
        100_000,
        [night],
        vn('2026-12-03T05:00:00'),
        vn('2026-12-03T07:00:00'),
      ).totalPrice,
    ).toBe(180_000);
  });

  it('applies weekday rules by venue time, not UTC', () => {
    // Saturday 06:00 in Vietnam is still Friday 23:00 UTC.
    expect(
      quotePrice(
        100_000,
        [weekend],
        vn('2026-12-05T06:00:00'),
        vn('2026-12-05T07:00:00'),
      ).appliedRules,
    ).toEqual(['weekend']);
  });

  it('limits holiday rules to their date range', () => {
    const tet = rule({
      name: 'tet',
      surchargePercent: 100,
      validFrom: '2027-02-06',
      validTo: '2027-02-06',
    });
    // 23:00 on 02-05 to 01:00 on 02-06: only the second hour is a holiday.
    expect(
      quotePrice(
        100_000,
        [tet],
        vn('2027-02-05T23:00:00'),
        vn('2027-02-06T01:00:00'),
      ).totalPrice,
    ).toBe(300_000);
  });

  it('never prices below zero', () => {
    const free = rule({ name: 'free', surchargePercent: -100 });
    expect(
      quotePrice(
        100_000,
        [free],
        vn('2026-12-02T08:00:00'),
        vn('2026-12-02T09:00:00'),
      ).totalPrice,
    ).toBe(0);
  });
});
