import type { Damage, DamageSeverity } from '@/db';

export const SEVERITY_WEIGHTS: Record<DamageSeverity, 1 | 2 | 3> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 3,
};

export type RecoveryStats = {
  percentage: number;
  totalWeight: number;
  resolvedWeight: number;
  totalCount: number;
  resolvedCount: number;
  byWeight: {
    weight1: { resolved: number; total: number };
    weight2: { resolved: number; total: number };
    weight3: { resolved: number; total: number };
  };
};

export function calculateWeightedRecovery(damages: Damage[]): RecoveryStats {
  let totalWeight = 0;
  let resolvedWeight = 0;
  let resolvedCount = 0;

  const byWeight = {
    weight1: { resolved: 0, total: 0 },
    weight2: { resolved: 0, total: 0 },
    weight3: { resolved: 0, total: 0 },
  };

  for (const damage of damages) {
    const weight = SEVERITY_WEIGHTS[damage.severity] ?? 2;
    const isResolved = damage.status === 'resolved';

    totalWeight += weight;
    if (isResolved) {
      resolvedWeight += weight;
      resolvedCount += 1;
    }

    if (weight === 1) {
      byWeight.weight1.total += 1;
      if (isResolved) byWeight.weight1.resolved += 1;
    } else if (weight === 2) {
      byWeight.weight2.total += 1;
      if (isResolved) byWeight.weight2.resolved += 1;
    } else {
      byWeight.weight3.total += 1;
      if (isResolved) byWeight.weight3.resolved += 1;
    }
  }

  const percentage =
    totalWeight === 0 ? 100 : Math.round((resolvedWeight / totalWeight) * 100);

  return {
    percentage,
    totalWeight,
    resolvedWeight,
    totalCount: damages.length,
    resolvedCount,
    byWeight,
  };
}
