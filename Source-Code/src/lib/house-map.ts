import type { ThemePalette } from '@/constants/theme';
import type { Damage, DamageSeverity } from '@/db';

// Local helper types to keep house-map decoupled from circular imports
export type SeverityRank = {
  severity: DamageSeverity | 'none';
  label: string;
  rank: number;
};

const SEVERITY_ORDER: Record<DamageSeverity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export const SEVERITY_OPTIONS: { value: DamageSeverity; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

export const DEFAULT_HOUSE_ROOMS: { name: string; floor: string }[] = [
  { name: 'Bedroom 1', floor: 'First Floor' },
  { name: 'Bedroom 2', floor: 'First Floor' },
  { name: 'Bathroom', floor: 'First Floor' },
  { name: 'Hallway', floor: 'First Floor' },
  { name: 'Living Room', floor: 'Ground Floor' },
  { name: 'Kitchen', floor: 'Ground Floor' },
  { name: 'Dining Area', floor: 'Ground Floor' },
  { name: 'Garage / Entry', floor: 'Ground Floor' },
];

/**
 * Computes the worst OPEN (non-resolved) damage severity for a room.
 */
export function getWorstOpenSeverity(damages: Damage[]): DamageSeverity | null {
  let worst: DamageSeverity | null = null;
  let worstRank = 0;

  for (const damage of damages) {
    if (damage.status === 'resolved') continue;
    const rank = SEVERITY_ORDER[damage.severity];
    if (rank > worstRank) {
      worstRank = rank;
      worst = damage.severity;
    }
  }

  return worst;
}

export function getOpenDamageCount(damages: Damage[]): number {
  return damages.filter((d) => d.status !== 'resolved').length;
}

export function getSeverityColors(
  severity: DamageSeverity | null,
  colors: ThemePalette
): { border: string; badgeBg: string; badgeText: string; label: string; tileBg: string } {
  switch (severity) {
    case 'critical':
      return {
        border: '#DC2626',
        badgeBg: '#DC2626',
        badgeText: '#FFFFFF',
        label: 'Critical',
        tileBg: 'rgba(220, 38, 38, 0.16)',
      };
    case 'high':
      return {
        border: '#EA580C',
        badgeBg: '#EA580C',
        badgeText: '#FFFFFF',
        label: 'High',
        tileBg: 'rgba(234, 88, 12, 0.16)',
      };
    case 'medium':
      return {
        border: '#D97706',
        badgeBg: '#D97706',
        badgeText: '#FFFFFF',
        label: 'Medium',
        tileBg: 'rgba(217, 119, 6, 0.16)',
      };
    case 'low':
      return {
        border: '#2563EB',
        badgeBg: '#2563EB',
        badgeText: '#FFFFFF',
        label: 'Low',
        tileBg: 'rgba(37, 99, 235, 0.16)',
      };
    default:
      return {
        border: colors.success,
        badgeBg: colors.success,
        badgeText: '#FFFFFF',
        label: 'Clear',
        tileBg: colors.surface,
      };
  }
}
