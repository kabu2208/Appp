import type { DamageSeverity, DamageType } from '@/db';

export type DamageTypeOption = {
  value: DamageType;
  label: string;
  icon: string;
  defaultTitle: string;
};

export const DAMAGE_TYPE_OPTIONS: readonly DamageTypeOption[] = [
  { value: 'crack', label: 'Wall Crack', icon: '🧱', defaultTitle: 'Wall Crack' },
  { value: 'water', label: 'Water Leak', icon: '💧', defaultTitle: 'Water Leak' },
  { value: 'roof', label: 'Roof / Ceiling', icon: '🏠', defaultTitle: 'Roof / Ceiling Damage' },
  { value: 'electrical', label: 'Electrical', icon: '⚡', defaultTitle: 'Electrical Hazard' },
  { value: 'gas', label: 'Gas / Pipe', icon: '🔧', defaultTitle: 'Pipe / Gas Issue' },
  { value: 'glass', label: 'Broken Glass', icon: '🪟', defaultTitle: 'Broken Window / Glass' },
  { value: 'fire', label: 'Fire / Smoke', icon: '🔥', defaultTitle: 'Fire / Smoke Damage' },
  { value: 'structural', label: 'Structural', icon: '🏗️', defaultTitle: 'Structural Shift' },
];

export const SEVERITY_ICON_OPTIONS: readonly {
  value: DamageSeverity;
  label: string;
  icon: string;
}[] = [
  { value: 'low', label: 'Low', icon: '🟢' },
  { value: 'medium', label: 'Medium', icon: '🟡' },
  { value: 'high', label: 'High', icon: '🟠' },
  { value: 'critical', label: 'Critical', icon: '🔴' },
];

export function buildAutoDamageTitle(
  damageType: DamageType,
  roomName?: string | null
): string {
  const option =
    DAMAGE_TYPE_OPTIONS.find((item) => item.value === damageType) ??
    DAMAGE_TYPE_OPTIONS[0];
  return roomName ? `${option.defaultTitle} — ${roomName}` : option.defaultTitle;
}

export function getDamageTypeOption(damageType: DamageType): DamageTypeOption {
  return (
    DAMAGE_TYPE_OPTIONS.find((item) => item.value === damageType) ??
    DAMAGE_TYPE_OPTIONS[0]
  );
}
