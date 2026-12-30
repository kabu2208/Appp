import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BackupRestoreCard } from '@/components/ui/backup-restore-card';
import { DemoModeCard } from '@/components/ui/demo-mode-card';
import { FixFirstCard } from '@/components/ui/fix-first-card';
import { RecoveryRingCard } from '@/components/ui/recovery-ring-card';
import { SurfaceCard } from '@/components/ui/surface-card';
import { TouchButton } from '@/components/ui/touch-button';
import {
  BottomTabInset,
  MaxContentWidth,
  Radius,
  Spacing,
  TouchTarget,
} from '@/constants/theme';
import { useLanguage } from '@/context/language-context';
import {
  damagesRepository,
  ledgerRepository,
  roomsRepository,
  updatesRepository,
  type Damage,
  type LedgerEntry,
  type Room,
  type UpdateEntry,
} from '@/db';
import { useTheme } from '@/hooks/use-theme';
import { generateAndShareClaimPdf } from '@/lib/claim-pdf';
import { DEMO_TAG } from '@/lib/flood-demo';

function formatRupees(amount: number): string {
  const rounded = Number.isFinite(amount) ? amount : 0;
  try {
    return `₹${rounded.toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  } catch {
    return `₹${rounded.toFixed(2)}`;
  }
}

export default function SummaryScreen() {
  const colors = useTheme();
  const { t } = useLanguage();
  const [damages, setDamages] = useState<Damage[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [updates, setUpdates] = useState<UpdateEntry[]>([]);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);

  const loadSummaryData = useCallback(async () => {
    try {
      const [damageRows, roomRows, ledgerRows, updateRows] = await Promise.all([
        damagesRepository.list(),
        roomsRepository.list(),
        ledgerRepository.list(),
        updatesRepository.list({ limit: 5 }),
      ]);
      setDamages(damageRows);
      setRooms(roomRows);
      setLedgerEntries(ledgerRows);
      setUpdates(updateRows);
    } catch {
      // Keep current state if SQLite is unavailable on web
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadSummaryData();
    }, [loadSummaryData])
  );

  const counts = useMemo(() => {
    let open = 0;
    let inRepair = 0;
    let fixed = 0;
    let severe = 0;

    for (const d of damages) {
      if (d.status === 'open') open += 1;
      else if (d.status === 'in_progress') inRepair += 1;
      else if (d.status === 'resolved') fixed += 1;

      if (
        d.status !== 'resolved' &&
        (d.severity === 'high' || d.severity === 'critical')
      ) {
        severe += 1;
      }
    }

    return { open, inRepair, fixed, severe };
  }, [damages]);

  const moneyTotals = useMemo(() => {
    let loss = 0;
    let repair = 0;
    let relief = 0;
    for (const entry of ledgerEntries) {
      if (entry.category === 'loss') loss += entry.amount;
      else if (entry.category === 'repair_spending') repair += entry.amount;
      else relief += entry.amount;
    }
    return {
      loss,
      repair,
      relief,
      net: loss + repair - relief,
    };
  }, [ledgerEntries]);

  const lastUpdate = useMemo(() => {
    if (updates.length > 0) {
      return {
        category: updates[0].category.toUpperCase(),
        message: updates[0].message,
        timestamp: updates[0].createdAt,
      };
    }
    if (damages.length > 0) {
      return {
        category: 'DAMAGE',
        message: `Latest damage: ${damages[0].title} (${damages[0].severity})`,
        timestamp: damages[0].updatedAt,
      };
    }
    if (ledgerEntries.length > 0) {
      return {
        category: 'LEDGER',
        message: `Latest entry: ${ledgerEntries[0].title} (${formatRupees(ledgerEntries[0].amount)})`,
        timestamp: ledgerEntries[0].createdAt,
      };
    }
    return null;
  }, [updates, damages, ledgerEntries]);

  const isDemoActive = useMemo(
    () =>
      rooms.some((r) => r.name.includes(DEMO_TAG)) ||
      damages.some((d) => d.title.includes(DEMO_TAG)),
    [rooms, damages]
  );

  const handleExportPdf = async () => {
    setGeneratingPdf(true);
    setPdfFeedback(null);
    try {
      const result = await generateAndShareClaimPdf();
      if (result.shared) {
        setPdfFeedback('Claim-ready PDF generated and ready to share.');
      } else if (result.uri) {
        setPdfFeedback(`PDF saved at: ${result.uri}`);
      }
    } catch {
      setPdfFeedback('Could not generate claim PDF right now.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            Platform.OS === 'web' && styles.webTopPadding,
          ]}>
          <View style={styles.container}>
            <View style={styles.header}>
              <ThemedText type="title">{t.summaryTitle}</ThemedText>
              <ThemedText type="default" themeColor="textSecondary">
                {t.summarySubtitle}
              </ThemedText>
            </View>

            <SurfaceCard>
              <ThemedText type="heading">{t.damageCounts}</ThemedText>
              <View style={styles.grid}>
                <View
                  style={[
                    styles.statTile,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.accent,
                    },
                  ]}>
                  <ThemedText type="title" themeColor="accentText">
                    {counts.open}
                  </ThemedText>
                  <ThemedText type="smallBold">{t.open}</ThemedText>
                </View>

                <View
                  style={[
                    styles.statTile,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.warning,
                    },
                  ]}>
                  <ThemedText type="title" themeColor="warning">
                    {counts.inRepair}
                  </ThemedText>
                  <ThemedText type="smallBold">{t.inRepair}</ThemedText>
                </View>

                <View
                  style={[
                    styles.statTile,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.success,
                    },
                  ]}>
                  <ThemedText type="title" themeColor="success">
                    {counts.fixed}
                  </ThemedText>
                  <ThemedText type="smallBold">{t.fixed}</ThemedText>
                </View>

                <View
                  style={[
                    styles.statTile,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.danger,
                    },
                  ]}>
                  <ThemedText type="title" themeColor="danger">
                    {counts.severe}
                  </ThemedText>
                  <ThemedText type="smallBold">{t.severeOpen}</ThemedText>
                </View>
              </View>
            </SurfaceCard>

            <RecoveryRingCard damages={damages} />

            <SurfaceCard>
              <ThemedText type="heading">{t.claimReadyPdf}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Export photos by room with timestamps, SHA-256 fingerprints, timeline,
                and ₹ costs, then share it.
              </ThemedText>
              <TouchButton
                label={generatingPdf ? 'Generating PDF...' : t.generateSharePdf}
                variant="primary"
                fullWidth
                disabled={generatingPdf}
                onPress={() => void handleExportPdf()}
              />
              {pdfFeedback && (
                <ThemedText type="smallBold" themeColor="accentText">
                  {pdfFeedback}
                </ThemedText>
              )}
            </SurfaceCard>

            <FixFirstCard damages={damages} rooms={rooms} />

            <BackupRestoreCard onDataChanged={() => void loadSummaryData()} />

            <DemoModeCard
              isDemoActive={isDemoActive}
              onDataChanged={() => void loadSummaryData()}
            />

            <SurfaceCard>
              <ThemedText type="heading">{t.moneyTotals}</ThemedText>
              <View style={styles.moneyList}>
                <View style={styles.moneyRow}>
                  <ThemedText type="label">{t.estimatedLoss}</ThemedText>
                  <ThemedText type="heading" themeColor="danger">
                    {formatRupees(moneyTotals.loss)}
                  </ThemedText>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.moneyRow}>
                  <ThemedText type="label">{t.repairSpending}</ThemedText>
                  <ThemedText type="heading" themeColor="warning">
                    {formatRupees(moneyTotals.repair)}
                  </ThemedText>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.moneyRow}>
                  <ThemedText type="label">{t.reliefInsurance}</ThemedText>
                  <ThemedText type="heading" themeColor="success">
                    {formatRupees(moneyTotals.relief)}
                  </ThemedText>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.moneyRow}>
                  <ThemedText type="label">{t.netImpact}</ThemedText>
                  <ThemedText type="heading" themeColor="accentText">
                    {formatRupees(moneyTotals.net)}
                  </ThemedText>
                </View>
              </View>
            </SurfaceCard>

            <SurfaceCard>
              <ThemedText type="heading">{t.lastUpdate}</ThemedText>
              {lastUpdate ? (
                <View style={styles.updateBox}>
                  <ThemedText type="caption" themeColor="accentText">
                    {lastUpdate.category} • {lastUpdate.timestamp}
                  </ThemedText>
                  <ThemedText type="default">{lastUpdate.message}</ThemedText>
                </View>
              ) : (
                <ThemedText type="default" themeColor="textSecondary">
                  No updates recorded yet.
                </ThemedText>
              )}

              <View style={styles.navActions}>
                <TouchButton
                  label={t.openHouseMap}
                  variant="primary"
                  style={styles.navBtn}
                  onPress={() => router.push('/house-map')}
                />
                <TouchButton
                  label={t.openRupeeLedger}
                  variant="secondary"
                  style={styles.navBtn}
                  onPress={() => router.push('/ledger')}
                />
              </View>
            </SurfaceCard>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.five,
    alignItems: 'center',
  },
  webTopPadding: {
    paddingTop: TouchTarget.min + Spacing.five,
  },
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.two,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  statTile: {
    flexGrow: 1,
    minWidth: '46%',
    borderRadius: Radius.md,
    borderWidth: 1.5,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  moneyList: {
    gap: Spacing.two,
  },
  moneyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  divider: {
    height: 1,
  },
  updateBox: {
    gap: Spacing.one,
  },
  navActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    paddingTop: Spacing.two,
  },
  navBtn: {
    flex: 1,
    minWidth: 150,
  },
});
