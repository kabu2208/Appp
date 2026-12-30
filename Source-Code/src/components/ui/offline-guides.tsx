import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SurfaceCard } from '@/components/ui/surface-card';
import {
  Radius,
  Spacing,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { NDMA_GUIDES, type DisasterId } from '@/data/ndma-guides';
import { useTheme } from '@/hooks/use-theme';

export function OfflineGuidesSection() {
  const colors = useTheme();
  const [selectedId, setSelectedId] = useState<DisasterId>('flood');

  const activeGuide =
    NDMA_GUIDES.find((guide) => guide.id === selectedId) ?? NDMA_GUIDES[0];

  const handleOpenSource = () => {
    void Linking.openURL(activeGuide.sourceUrl).catch(() => {
      // Offline: URL remains visible in text
    });
  };

  return (
    <View style={styles.wrapper}>
      <View
        accessibilityRole="tablist"
        accessibilityLabel="Offline disaster guides"
        style={styles.selectorGrid}>
        {NDMA_GUIDES.map((guide) => {
          const selected = guide.id === activeGuide.id;
          return (
            <Pressable
              key={guide.id}
              accessibilityRole="tab"
              accessibilityLabel={`${guide.title} offline guide`}
              accessibilityState={{ selected }}
              onPress={() => setSelectedId(guide.id)}
              style={({ pressed }) => [
                styles.selectorButton,
                {
                  backgroundColor: selected
                    ? colors.accent
                    : pressed
                      ? colors.backgroundSelected
                      : colors.surface,
                  borderColor: selected ? colors.accent : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.selectorLabel,
                  { color: selected ? colors.onAccent : colors.text },
                ]}>
                {guide.title}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <SurfaceCard>
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.offlineBadge,
              { backgroundColor: colors.accentSubtle, borderColor: colors.accent },
            ]}>
            <ThemedText type="caption" themeColor="accentText">
              Offline Ready
            </ThemedText>
          </View>
        </View>

        <ThemedText type="title">{activeGuide.title}</ThemedText>
        <ThemedText type="default" themeColor="textSecondary">
          {activeGuide.summary}
        </ThemedText>
      </SurfaceCard>

      <SurfaceCard style={{ borderColor: colors.accent }}>
        <ThemedText type="heading" themeColor="accentText">
          Do Now
        </ThemedText>
        <View style={styles.bulletList}>
          {activeGuide.doNow.map((line, index) => (
            <View key={index} style={styles.bulletRow}>
              <Text style={[styles.bulletDot, { color: colors.accentText }]}>•</Text>
              <ThemedText type="default" style={styles.bulletText}>
                {line}
              </ThemedText>
            </View>
          ))}
        </View>
      </SurfaceCard>

      <SurfaceCard style={{ borderColor: colors.danger }}>
        <ThemedText type="heading" themeColor="danger">
          Never Do
        </ThemedText>
        <View style={styles.bulletList}>
          {activeGuide.neverDo.map((line, index) => (
            <View key={index} style={styles.bulletRow}>
              <Text style={[styles.bulletDot, { color: colors.danger }]}>•</Text>
              <ThemedText type="default" style={styles.bulletText}>
                {line}
              </ThemedText>
            </View>
          ))}
        </View>
      </SurfaceCard>

      <SurfaceCard style={{ borderColor: colors.success }}>
        <ThemedText type="heading" themeColor="success">
          After
        </ThemedText>
        <View style={styles.bulletList}>
          {activeGuide.after.map((line, index) => (
            <View key={index} style={styles.bulletRow}>
              <Text style={[styles.bulletDot, { color: colors.success }]}>•</Text>
              <ThemedText type="default" style={styles.bulletText}>
                {line}
              </ThemedText>
            </View>
          ))}
        </View>
      </SurfaceCard>

      <SurfaceCard>
        <ThemedText type="smallBold">Source</ThemedText>
        <ThemedText type="default" themeColor="textSecondary">
          {activeGuide.sourceTitle}
        </ThemedText>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Open source: ${activeGuide.sourceTitle}`}
          onPress={handleOpenSource}
          style={styles.sourceLink}>
          <ThemedText type="linkPrimary">{activeGuide.sourceUrl}</ThemedText>
        </Pressable>
        <ThemedText type="caption" themeColor="textSecondary">
          National Disaster Management Authority (NDMA), Government of India. Saved
          locally for offline access.
        </ThemedText>
      </SurfaceCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.four,
  },
  selectorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  selectorButton: {
    flexGrow: 1,
    minWidth: '47%',
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  selectorLabel: {
    ...Typography.label,
    fontWeight: '700',
  },
  badgeRow: {
    flexDirection: 'row',
  },
  offlineBadge: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  bulletList: {
    gap: Spacing.two,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  bulletDot: {
    ...Typography.heading,
    lineHeight: 28,
  },
  bulletText: {
    flex: 1,
  },
  sourceLink: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
  },
});
