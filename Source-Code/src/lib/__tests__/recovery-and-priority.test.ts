import type { Damage, Room } from '@/db';
import { getDaysWaiting, rankOpenDamages } from '@/lib/damage-priority';
import { calculateWeightedRecovery } from '@/lib/recovery-progress';

function makeRoom(id: number, name: string): Room {
  const iso = '2026-12-20T00:00:00.000Z';
  return {
    id,
    name,
    floor: 'Ground Floor',
    notes: null,
    status: 'damaged',
    createdAt: iso,
    updatedAt: iso,
  };
}

function makeDamage(overrides: Partial<Damage> & { id: number }): Damage {
  const iso = '2026-12-25T00:00:00.000Z';
  return {
    roomId: 1,
    damageType: 'crack',
    title: `Damage ${overrides.id}`,
    description: null,
    severity: 'medium',
    status: 'open',
    createdAt: iso,
    updatedAt: iso,
    ...overrides,
  };
}

describe('calculateWeightedRecovery', () => {
  it('returns 100% when there are no damages', () => {
    const result = calculateWeightedRecovery([]);
    expect(result.percentage).toBe(100);
    expect(result.totalWeight).toBe(0);
    expect(result.resolvedWeight).toBe(0);
  });

  it('weights low=1, medium=2, high=3, critical=3 accurately', () => {
    const damages: Damage[] = [
      makeDamage({ id: 1, severity: 'low', status: 'resolved' }), // 1 resolved
      makeDamage({ id: 2, severity: 'medium', status: 'open' }), // 2 open
      makeDamage({ id: 3, severity: 'high', status: 'resolved' }), // 3 resolved
      makeDamage({ id: 4, severity: 'critical', status: 'open' }), // 3 open
    ];

    const result = calculateWeightedRecovery(damages);
    expect(result.totalWeight).toBe(9);
    expect(result.resolvedWeight).toBe(4);
    expect(result.percentage).toBe(Math.round((4 / 9) * 100));
    expect(result.byWeight.weight1).toEqual({ resolved: 1, total: 1 });
    expect(result.byWeight.weight2).toEqual({ resolved: 0, total: 1 });
    expect(result.byWeight.weight3).toEqual({ resolved: 1, total: 2 });
  });

  it('returns 0% when all damages are open or in progress', () => {
    const damages: Damage[] = [
      makeDamage({ id: 1, severity: 'high', status: 'open' }),
      makeDamage({ id: 2, severity: 'medium', status: 'in_progress' }),
    ];
    expect(calculateWeightedRecovery(damages).percentage).toBe(0);
  });
});

describe('getDaysWaiting', () => {
  it('computes whole days waited safely', () => {
    const now = Date.parse('2026-12-30T12:00:00.000Z');
    expect(getDaysWaiting('2026-12-27T12:00:00.000Z', now)).toBe(3);
  });

  it('never returns negative days for future or invalid dates', () => {
    const now = Date.parse('2026-12-30T12:00:00.000Z');
    expect(getDaysWaiting('2027-01-05T00:00:00.000Z', now)).toBe(0);
    expect(getDaysWaiting('not-a-date', now)).toBe(0);
  });
});

describe('rankOpenDamages', () => {
  const rooms = [makeRoom(1, 'Garage'), makeRoom(2, 'Living Room')];
  const now = Date.parse('2026-12-30T00:00:00.000Z');

  it('excludes resolved damages from ranking', () => {
    const damages = [
      makeDamage({ id: 1, status: 'resolved', severity: 'critical', damageType: 'gas' }),
      makeDamage({ id: 2, status: 'open', severity: 'low', damageType: 'crack' }),
    ];
    const ranked = rankOpenDamages(damages, rooms, now);
    expect(ranked).toHaveLength(1);
    expect(ranked[0].damage.id).toBe(2);
    expect(ranked[0].rank).toBe(1);
  });

  it('ranks high safety-risk electrical/gas damages ahead of lower-risk cracks', () => {
    const damages = [
      makeDamage({
        id: 1,
        roomId: 2,
        damageType: 'crack',
        severity: 'high',
        createdAt: '2026-12-20T00:00:00.000Z',
      }),
      makeDamage({
        id: 2,
        roomId: 1,
        damageType: 'electrical',
        severity: 'critical',
        createdAt: '2026-12-28T00:00:00.000Z',
      }),
    ];

    const ranked = rankOpenDamages(damages, rooms, now);
    expect(ranked[0].damage.id).toBe(2);
    expect(ranked[0].roomName).toBe('Garage');
    expect(ranked[0].reason).toContain('High safety risk (Electrical)');
    expect(ranked[0].reason).toContain('Critical severity');
    expect(ranked[0].reason).toContain('waiting 2 days');
  });

  it('uses days waiting as a tie-breaker for equal risk and severity', () => {
    const damages = [
      makeDamage({
        id: 1,
        damageType: 'water',
        severity: 'high',
        createdAt: '2026-12-29T00:00:00.000Z', // 1 day
      }),
      makeDamage({
        id: 2,
        damageType: 'water',
        severity: 'high',
        createdAt: '2026-12-25T00:00:00.000Z', // 5 days
      }),
    ];

    const ranked = rankOpenDamages(damages, rooms, now);
    expect(ranked[0].damage.id).toBe(2);
    expect(ranked[0].daysWaiting).toBe(5);
  });

  it('falls back to Unassigned Room when roomId is missing', () => {
    const damages = [makeDamage({ id: 1, roomId: null })];
    const ranked = rankOpenDamages(damages, rooms, now);
    expect(ranked[0].roomName).toBe('Unassigned Room');
  });
});
