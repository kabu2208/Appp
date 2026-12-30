import type { Damage, DamageSeverity, DamageType, Room } from '@/db';
import { getDamageTypeOption } from '@/lib/damage-catalog';

const SAFETY_RISK_BY_TYPE: Record<DamageType, { score: number; label: string }> = {
  gas: { score: 3, label: 'High safety risk (Gas / Pipe)' },
  electrical: { score: 3, label: 'High safety risk (Electrical)' },
  fire: { score: 3, label: 'High safety risk (Fire / Smoke)' },
  structural: { score: 3, label: 'High safety risk (Structural)' },
  water: { score: 2, label: 'Moderate safety risk (Water Leak)' },
  roof: { score: 2, label: 'Moderate safety risk (Roof / Ceiling)' },
  glass: { score: 2, label: 'Moderate safety risk (Broken Glass)' },
  crack: { score: 1, label: 'Low safety risk (Wall Crack)' },
};

const SEVERITY_SCORE: Record<DamageSeverity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export type RankedDamage = {
  rank: number;
  damage: Damage;
  roomName: string;
  safetyRiskScore: number;
  safetyRiskLabel: string;
  daysWaiting: number;
  priorityScore: number;
  reason: string;
};

export function getDaysWaiting(createdAt: string, nowMs = Date.now()): number {
  const parsed = Date.parse(createdAt);
  if (Number.isNaN(parsed)) return 0;
  return Math.max(0, Math.floor((nowMs - parsed) / (1000 * 60 * 60 * 24)));
}

export function rankOpenDamages(
  damages: Damage[],
  rooms: Room[],
  nowMs = Date.now()
): RankedDamage[] {
  const roomNameById = new Map<number, string>();
  for (const room of rooms) {
    roomNameById.set(room.id, room.name);
  }

  const openDamages = damages.filter((d) => d.status !== 'resolved');

  const scored = openDamages.map((damage) => {
    const typeMeta = getDamageTypeOption(damage.damageType);
    const safety = SAFETY_RISK_BY_TYPE[damage.damageType] ?? {
      score: 1,
      label: `Safety risk (${typeMeta.label})`,
    };
    const sevScore = SEVERITY_SCORE[damage.severity] ?? 2;
    const daysWaiting = getDaysWaiting(damage.createdAt, nowMs);

    const priorityScore =
      safety.score * 30 + sevScore * 20 + Math.min(daysWaiting, 30);

    const waitingText =
      daysWaiting === 0
        ? 'logged today'
        : daysWaiting === 1
          ? 'waiting 1 day'
          : `waiting ${daysWaiting} days`;

    const sevLabel =
      damage.severity.charAt(0).toUpperCase() + damage.severity.slice(1);

    const reason = `${safety.label}, ${sevLabel} severity, ${waitingText}.`;

    return {
      rank: 0,
      damage,
      roomName:
        damage.roomId !== null
          ? (roomNameById.get(damage.roomId) ?? 'Unassigned Room')
          : 'Unassigned Room',
      safetyRiskScore: safety.score,
      safetyRiskLabel: safety.label,
      daysWaiting,
      priorityScore,
      reason,
    };
  });

  scored.sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    if (b.safetyRiskScore !== a.safetyRiskScore) {
      return b.safetyRiskScore - a.safetyRiskScore;
    }
    return b.daysWaiting - a.daysWaiting;
  });

  return scored.map((item, index) => ({
    ...item,
    rank: index + 1,
  }));
}
