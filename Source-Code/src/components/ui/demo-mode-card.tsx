import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SurfaceCard } from '@/components/ui/surface-card';
import { TouchButton } from '@/components/ui/touch-button';
import { Radius, Spacing, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { clearAllAppData, loadFloodedHouseDemo } from '@/lib/flood-demo';

type DemoModeCardProps = {
  isDemoActive?: boolean;
  onDataChanged?: () => void;
};

export function DemoModeCard({ isDemoActive = false, onDataChanged }: DemoModeCardProps) {
  const colors = useTheme();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const confirmAction = (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => Promise<void>,
    successMessage: string
  ) => {
    const run = async () => {
      setBusy(true);
      setFeedback(null);
      try {
        await action();
        onDataChanged?.();
        setFeedback(successMessage);
      } catch (error) {
        setFeedback(
          error instanceof Error ? error.message : 'Operation failed. Data unchanged.'
        );
      } finally {
        setBusy(false);
      }
    };

    if (Platform.OS === 'web') {
      const ok = typeof window !== 'undefined' ? window.confirm(message) : false;
      if (ok) {
        void run();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      { text: confirmLabel, style: 'destructive', onPress: () => void run() },
    ]);
  };

  return (
    <SurfaceCard style={isDemoActive ? { borderColor: colors.warning } : undefined}>
      <View style={styles.headerRow}>
        <View style={[styles.demoBadge, { backgroundColor: colors.warning }]}>
          <Text style={styles.demoBadgeText}>DEMO MODE</Text>
        </View>
        {isDemoActive && (
          <ThemedText type="caption" themeColor="warning">
            Sample data active
          </ThemedText>
        )}
      </View>

      <ThemedText type="heading">Flooded House Demo</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Loads clearly labeled [DEMO] sample rooms, flood damages, timeline events,
        Go-Bag items, and ₹ ledger entries to preview the full app.
      </ThemedText>

      <View style={styles.buttonStack}>
        <TouchButton
          label={busy ? 'Loading Demo...' : 'Load Flooded House Demo'}
          variant="secondary"
          fullWidth
          disabled={busy}
          onPress={() =>
            confirmAction(
              'Load Demo Data?',
              'Loading the Flooded House demo will replace current local data with clearly labeled [DEMO] sample records.',
              'Load Demo',
              loadFloodedHouseDemo,
              '[DEMO] Flooded House loaded. Open House Map, Summary, or Ledger to explore.'
            )
          }
        />

        {isDemoActive && (
          <TouchButton
            label="Clear Demo Data"
            variant="outline"
            fullWidth
            disabled={busy}
            onPress={() =>
              confirmAction(
                'Clear All Data?',
                'This will permanently remove all [DEMO] and local records on this device.',
                'Clear Data',
                clearAllAppData,
                'Demo data cleared.'
              )
            }
          />
        )}
      </View>

      {feedback && (
        <ThemedText type="smallBold" themeColor="accentText">
          {feedback}
        </ThemedText>
      )}
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  demoBadge: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  demoBadgeText: {
    ...Typography.caption,
    color: '#0B1220',
    fontWeight: '800',
  },
  buttonStack: {
    gap: Spacing.two,
  },
});
