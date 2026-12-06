import { quoteCourtPrice } from './court-price';

const vn = (iso: string) => new Date(`${iso}+07:00`);
const court = {
  basePrice: 100,
  peakPrice: 150,
  peakStart: '17:00:00',
  peakEnd: '21:00:00',
};

describe('quoteCourtPrice', () => {
  it('uses the base price when the court has no peak window', () => {
    expect(
      quoteCourtPrice(
        { basePrice: 100 },
        vn('2026-12-02T18:00:00'),
        vn('2026-12-02T20:00:00'),
      ),
    ).toMatchObject({ totalPrice: 200, unitPrice: 100, peakHours: 0 });
  });

  it('charges the peak price only for minutes inside the window', () => {
    // 16:00–18:00: one base hour + one peak hour.
    expect(
      quoteCourtPrice(
        court,
        vn('2026-12-02T16:00:00'),
        vn('2026-12-02T18:00:00'),
      ),
    ).toMatchObject({ totalPrice: 250, unitPrice: 125, peakHours: 1 });
    // 20:30–21:30: half peak, half base.
    expect(
      quoteCourtPrice(
        court,
        vn('2026-12-02T20:30:00'),
        vn('2026-12-02T21:30:00'),
      ).totalPrice,
    ).toBe(125);
    expect(
      quoteCourtPrice(
        court,
        vn('2026-12-02T21:00:00'),
        vn('2026-12-02T22:00:00'),
      ).totalPrice,
    ).toBe(100);
  });

  it('applies the window on every day a slot touches', () => {
    // 20:00 to 18:00 next day: 1 peak hour on day one, 1 on day two, 20 base.
    expect(
      quoteCourtPrice(
        court,
        vn('2026-12-02T20:00:00'),
        vn('2026-12-03T18:00:00'),
      ),
    ).toMatchObject({ peakHours: 2, totalPrice: 2 * 150 + 20 * 100 });
  });
});
