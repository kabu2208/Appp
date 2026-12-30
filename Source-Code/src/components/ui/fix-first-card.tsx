import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Radius, Spacing, Typography } from '@/constants/theme';
import type { Damage, Room } from '@/db';
import { useTheme } from '@/hooks/use-theme';
import { getDamageTypeOption } from '@/lib/damage-catalog';
import { rankOpenDamages } from '@/lib/damage-priority';

type FixFirstCardProps = {
  damages: Damage[];
  rooms: Room[];
};

export function FixFirstCard({ damages, rooms }: FixFirstCardProps) {
  const colors = useTheme();
  const ranked = useMemo(() => rankOpenDamages(damages, rooms), [damages, rooms]);

  if (ranked.length === 0) {
    return (
      <SurfaceCard>
        <ThemedText type="heading">Fix This First</ThemedText>
        <ThemedText type="default" themeColor="success">
          No open damages — everything is resolved.
        </ThemedText>
      </SurfaceCard>
    );
  }

  const top = ranked[0];
  const topType = getDamageTypeOption(top.damage.damageType);
  const rest = ranked.slice(1, 5);

  return (
    <SurfaceCard style={{ borderColor: colors.danger }}>
      <View style={styles.badgeRow}>
        <View style={[styles.fixBadge, { backgroundColor: colors.danger }]}>
          <Text style={[styles.fixBadgeText, { color: colors.onAccent }]}>
            #1 FIX THIS FIRST
          </Text>
        </View>
        <ThemedText type="caption" themeColor="textSecondary">
          {top.daysWaiting === 0 ? 'Today' : `${top.daysWaiting}d waiting`}
        </ThemedText>
      </View>

      <ThemedText type="heading">
        {topType.icon} {top.damage.title}
      </ThemedText>
      <ThemedText type="smallBold" themeColor="accentText">
        Room: {top.roomName}
      </ThemedText>
      <View
        style={[
          styles.reasonBox,
          {
            backgroundColor: colors.surfaceElevated,
            borderColor: colors.border,
          },
        ]}>
        <ThemedText type="smallBold">Why first:</ThemedText>
        <ThemedText type="default">{top.reason}</ThemedText>
      </View>

      {rest.length > 0 && (
        <View style={styles.queueList}>
          <ThemedText type="smallBold">Next in Priority Order</ThemedText>
          {rest.map((item) => {
            const typeMeta = getDamageTypeOption(item.damage.damageType);
            return (
              <View
                key={item.damage.id}
                style={[styles.queueRow, { borderColor: colors.border }]}>
                <ThemedText type="label">
                  #{item.rank} {typeMeta.icon} {item.damage.title}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {item.roomName} • {item.reason}
                </ThemedText>
              </View>
            );
          })}
        </View>
      )}
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  fixBadge: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  fixBadgeText: {
    ...Typography.caption,
    fontWeight: '800',
  },
  reasonBox: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  queueList: {
    gap: Spacing.two,
    paddingTop: Spacing.one,
  },
  queueRow: {
    borderTopWidth: 1,
    paddingTop: Spacing.two,
    gap: Spacing.half,
  },
});
