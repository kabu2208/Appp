import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Radius, Spacing, Typography } from '@/constants/theme';
import type { Damage } from '@/db';
import { useTheme } from '@/hooks/use-theme';
import { calculateWeightedRecovery } from '@/lib/recovery-progress';

const RING_SIZE = 148;
const RING_THICKNESS = 16;

type RecoveryRingCardProps = {
  damages: Damage[];
};

export function RecoveryRingCard({ damages }: RecoveryRingCardProps) {
  const colors = useTheme();
  const stats = calculateWeightedRecovery(damages);

  const clamped = Math.max(0, Math.min(100, stats.percentage));
  const firstHalfDeg = Math.min(180, (clamped / 100) * 360);
  const secondHalfDeg = Math.max(0, (clamped / 100) * 360 - 180);
  const ringColor = clamped === 100 ? colors.success : colors.accent;

  return (
    <SurfaceCard>
      <ThemedText type="heading">Recovery Progress</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Weighted by severity: Low (×1), Medium (×2), High / Critical (×3).
      </ThemedText>

      <View style={styles.row}>
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: clamped }}
          accessibilityLabel={`Recovery progress ${clamped} percent`}
          style={[
            styles.ringOuter,
            {
              backgroundColor: colors.surfaceElevated,
            },
          ]}>
          {/* Right half (0% -> 50%) */}
          <View style={styles.halfRightContainer}>
            <View
              style={[
                styles.halfCircleRight,
                {
                  borderColor: ringColor,
                  transform: [{ rotate: `${firstHalfDeg - 180}deg` }],
                },
              ]}
            />
          </View>

          {/* Left half (50% -> 100%) */}
          {clamped > 50 && (
            <View style={styles.halfLeftContainer}>
              <View
                style={[
                  styles.halfCircleLeft,
                  {
                    borderColor: ringColor,
                    transform: [{ rotate: `${secondHalfDeg - 180}deg` }],
                  },
                ]}
              />
            </View>
          )}

          {/* Inner cutout */}
          <View
            style={[
              styles.ringInner,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}>
            <Text style={[styles.percentText, { color: ringColor }]}>{clamped}%</Text>
            <ThemedText type="caption" themeColor="textSecondary">
              Recovered
            </ThemedText>
          </View>
        </View>

        <View style={styles.breakdown}>
          <View style={styles.metricRow}>
            <ThemedText type="smallBold">Weighted Score</ThemedText>
            <ThemedText type="smallBold" themeColor="accentText">
              {stats.resolvedWeight} / {stats.totalWeight}
            </ThemedText>
          </View>
          <View style={styles.metricRow}>
            <ThemedText type="caption" themeColor="textSecondary">
              Low (×1)
            </ThemedText>
            <ThemedText type="caption">
              {stats.byWeight.weight1.resolved}/{stats.byWeight.weight1.total}
            </ThemedText>
          </View>
          <View style={styles.metricRow}>
            <ThemedText type="caption" themeColor="textSecondary">
              Medium (×2)
            </ThemedText>
            <ThemedText type="caption">
              {stats.byWeight.weight2.resolved}/{stats.byWeight.weight2.total}
            </ThemedText>
          </View>
          <View style={styles.metricRow}>
            <ThemedText type="caption" themeColor="textSecondary">
              High / Crit (×3)
            </ThemedText>
            <ThemedText type="caption">
              {stats.byWeight.weight3.resolved}/{stats.byWeight.weight3.total}
            </ThemedText>
          </View>
        </View>
      </View>
    </SurfaceCard>
  );
}

const HALF_SIZE = RING_SIZE / 2;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    flexWrap: 'wrap',
  },
  ringOuter: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: Radius.pill,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  halfRightContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: HALF_SIZE,
    height: RING_SIZE,
    overflow: 'hidden',
  },
  halfCircleRight: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: HALF_SIZE,
    borderWidth: RING_THICKNESS,
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
    position: 'absolute',
    top: 0,
    right: 0,
  },
  halfLeftContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: HALF_SIZE,
    height: RING_SIZE,
    overflow: 'hidden',
  },
  halfCircleLeft: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: HALF_SIZE,
    borderWidth: RING_THICKNESS,
    borderRightColor: 'transparent',
    borderTopColor: 'transparent',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  ringInner: {
    width: RING_SIZE - RING_THICKNESS * 2,
    height: RING_SIZE - RING_THICKNESS * 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentText: {
    ...Typography.title,
    fontWeight: '800',
  },
  breakdown: {
    flex: 1,
    minWidth: 150,
    gap: Spacing.two,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
});
