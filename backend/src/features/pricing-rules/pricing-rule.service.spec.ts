import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PricingRuleService } from './pricing-rule.service';

describe('PricingRuleService', () => {
  const court = { id: 'c1', basePrice: 100_000 };
  let rules: Record<string, jest.Mock>;
  let courts: { findById: jest.Mock };
  let service: PricingRuleService;

  beforeEach(() => {
    rules = {
      findByCourt: jest.fn(async () => []),
      findActiveByCourt: jest.fn(async () => []),
      findById: jest.fn(),
      create: jest.fn(async (data) => ({ id: 'r1', ...data })),
      update: jest.fn(async (id, data) => ({ id, ...data })),
    };
    courts = { findById: jest.fn(async () => court) };
    service = new PricingRuleService(rules as never, courts as never);
  });

  it('creates an active rule with sorted weekdays', async () => {
    const rule = await service.create('c1', {
      name: ' weekend ',
      surchargePercent: 30,
      daysOfWeek: [6, 0],
    });
    expect(rule).toMatchObject({
      courtId: 'c1',
      name: 'weekend',
      daysOfWeek: [0, 6],
      isActive: true,
    });
  });

  it('rejects inconsistent rules with 400', async () => {
    await expect(
      service.create('c1', {
        name: 'x',
        surchargePercent: 10,
        startTime: '18:00',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.create('c1', {
        name: 'x',
        surchargePercent: 10,
        startTime: '18:00',
        endTime: '18:00',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.create('c1', {
        name: 'x',
        surchargePercent: 10,
        validFrom: '2027-02-07',
        validTo: '2027-02-06',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('checks the merged rule on update', async () => {
    rules.findById.mockResolvedValue({
      id: 'r1',
      name: 'evening',
      startTime: '18:00:00',
      endTime: '22:00:00',
    });
    await expect(
      service.update('r1', { endTime: '18:00' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.update('r1', { surchargePercent: 40 }),
    ).resolves.toMatchObject({ surchargePercent: 40 });
  });

  it('deactivates instead of deleting, and 404s on unknown ids', async () => {
    rules.findById.mockResolvedValueOnce({ id: 'r1' });
    await service.deactivate('r1');
    expect(rules.update).toHaveBeenCalledWith('r1', { isActive: false });
    rules.findById.mockResolvedValueOnce(null);
    await expect(service.deactivate('nope')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    courts.findById.mockResolvedValueOnce(null);
    await expect(service.list('nope')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('quotes with the court active rules', async () => {
    rules.findActiveByCourt.mockResolvedValue([
      {
        name: 'evening',
        surchargePercent: 50,
        daysOfWeek: null,
        startTime: '18:00:00',
        endTime: '22:00:00',
        validFrom: null,
        validTo: null,
      },
    ]);
    const quote = await service.quote(
      'c1',
      '2026-12-02T18:00:00+07:00',
      '2026-12-02T20:00:00+07:00',
    );
    expect(quote).toMatchObject({
      courtId: 'c1',
      unitPrice: 150_000,
      totalPrice: 300_000,
      appliedRules: ['evening'],
    });
    expect(rules.findActiveByCourt).toHaveBeenCalledWith('c1');
    await expect(
      service.quote('c1', '2026-12-02T18:00:00', '2026-12-02T20:00:00'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
