import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { SurfaceCard } from '@/components/ui/surface-card';
import { TouchButton } from '@/components/ui/touch-button';
import {
  BottomTabInset,
  MaxContentWidth,
  Radius,
  Spacing,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useLanguage } from '@/context/language-context';
import { ledgerRepository, type LedgerCategory, type LedgerEntry } from '@/db';
import { useTheme } from '@/hooks/use-theme';

const CATEGORIES: {
  value: LedgerCategory;
  label: string;
  shortLabel: string;
}[] = [
  { value: 'loss', label: 'Estimated Loss', shortLabel: 'Loss' },
  { value: 'repair_spending', label: 'Repair Spending', shortLabel: 'Repair' },
  {
    value: 'relief_insurance',
    label: 'Relief / Insurance Received',
    shortLabel: 'Relief / Ins.',
  },
];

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

export default function RupeeLedgerScreen() {
  const colors = useTheme();
  const { t } = useLanguage();
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [filter, setFilter] = useState<'all' | LedgerCategory>('all');
  const [category, setCategory] = useState<LedgerCategory>('loss');
  const [titleInput, setTitleInput] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [usingMemoryFallback, setUsingMemoryFallback] = useState(false);

  const loadEntries = useCallback(async () => {
    try {
      const rows = await ledgerRepository.list();
      setEntries(rows);
      setUsingMemoryFallback(false);
    } catch {
      setUsingMemoryFallback(true);
    }
  }, []);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const totals = useMemo(() => {
    let loss = 0;
    let repair = 0;
    let relief = 0;
    for (const entry of entries) {
      if (entry.category === 'loss') loss += entry.amount;
      else if (entry.category === 'repair_spending') repair += entry.amount;
      else relief += entry.amount;
    }
    const netOutOfPocket = loss + repair - relief;
    return { loss, repair, relief, netOutOfPocket };
  }, [entries]);

  const filteredEntries = useMemo(
    () =>
      filter === 'all'
        ? entries
        : entries.filter((entry) => entry.category === filter),
    [entries, filter]
  );

  const categoryColor = (cat: LedgerCategory) => {
    if (cat === 'loss') return colors.danger;
    if (cat === 'repair_spending') return colors.warning;
    return colors.success;
  };

  const categoryLabel = (cat: LedgerCategory) =>
    CATEGORIES.find((c) => c.value === cat)?.label ?? cat;

  const handleAddEntry = async () => {
    const trimmedTitle = titleInput.trim();
    const parsedAmount = Number.parseFloat(amountInput.trim());

    if (!trimmedTitle) {
      setFeedback('Enter a description for this ledger entry.');
      return;
    }
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setFeedback('Enter a valid amount greater than 0 in ₹.');
      return;
    }

    setFeedback(null);
    const trimmedNotes = notesInput.trim() || null;

    if (usingMemoryFallback) {
      const now = new Date().toISOString();
      const created: LedgerEntry = {
        id: Date.now(),
        category,
        title: trimmedTitle,
        amount: parsedAmount,
        notes: trimmedNotes,
        entryDate: now.slice(0, 10),
        createdAt: now,
      };
      setEntries((prev) => [created, ...prev]);
    } else {
      const created = await ledgerRepository.create({
        category,
        title: trimmedTitle,
        amount: parsedAmount,
        notes: trimmedNotes,
      });
      setEntries((prev) => [created, ...prev]);
    }

    setTitleInput('');
    setAmountInput('');
    setNotesInput('');
    setFeedback(`Added ${formatRupees(parsedAmount)} to ${categoryLabel(category)}.`);
  };

  const handleRemoveEntry = async (id: number) => {
    if (usingMemoryFallback) {
      setEntries((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    await ledgerRepository.remove(id);
    setEntries((prev) => prev.filter((item) => item.id !== id));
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
              <ThemedText type="title">{t.ledgerTitle}</ThemedText>
              <ThemedText type="default" themeColor="textSecondary">
                {t.ledgerSubtitle}
              </ThemedText>
            </View>

            <SurfaceCard>
              <ThemedText type="heading">{t.summaryRupees}</ThemedText>
              <View style={styles.summaryGrid}>
                <View
                  style={[
                    styles.summaryTile,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.danger,
                    },
                  ]}>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {t.estimatedLoss}
                  </ThemedText>
                  <ThemedText type="heading" themeColor="danger">
                    {formatRupees(totals.loss)}
                  </ThemedText>
                </View>

                <View
                  style={[
                    styles.summaryTile,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.warning,
                    },
                  ]}>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {t.repairSpending}
                  </ThemedText>
                  <ThemedText type="heading" themeColor="warning">
                    {formatRupees(totals.repair)}
                  </ThemedText>
                </View>

                <View
                  style={[
                    styles.summaryTile,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.success,
                    },
                  ]}>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {t.reliefInsurance}
                  </ThemedText>
                  <ThemedText type="heading" themeColor="success">
                    {formatRupees(totals.relief)}
                  </ThemedText>
                </View>

                <View
                  style={[
                    styles.summaryTile,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.accent,
                    },
                  ]}>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {t.netImpact}
                  </ThemedText>
                  <ThemedText type="heading" themeColor="accentText">
                    {formatRupees(totals.netOutOfPocket)}
                  </ThemedText>
                </View>
              </View>
            </SurfaceCard>

            <SurfaceCard>
              <ThemedText type="heading">{t.addLedgerEntry}</ThemedText>

              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Ledger category"
                style={styles.categoryRow}>
                {CATEGORIES.map((item) => {
                  const selected = category === item.value;
                  const activeColor = categoryColor(item.value);
                  return (
                    <Pressable
                      key={item.value}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      onPress={() => setCategory(item.value)}
                      style={[
                        styles.categoryButton,
                        {
                          backgroundColor: selected
                            ? activeColor
                            : colors.surfaceElevated,
                          borderColor: selected ? activeColor : colors.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.categoryButtonText,
                          { color: selected ? '#FFFFFF' : colors.text },
                        ]}>
                        {item.shortLabel}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <TextInput
                value={titleInput}
                onChangeText={setTitleInput}
                placeholder="Item / Description (e.g. Roof repair, Insurance payout)"
                placeholderTextColor={colors.textSecondary}
                accessibilityLabel="Entry description"
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                ]}
              />

              <TextInput
                value={amountInput}
                onChangeText={setAmountInput}
                placeholder="Amount in ₹ (e.g. 5000)"
                placeholderTextColor={colors.textSecondary}
                keyboardType="decimal-pad"
                accessibilityLabel="Amount in rupees"
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                ]}
              />

              <TextInput
                value={notesInput}
                onChangeText={setNotesInput}
                placeholder="Receipt / claim reference (optional)"
                placeholderTextColor={colors.textSecondary}
                accessibilityLabel="Optional notes"
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                ]}
              />

              <TouchButton
                label={t.addToLedger}
                variant="primary"
                fullWidth
                onPress={() => void handleAddEntry()}
              />

              {feedback && (
                <ThemedText type="smallBold" themeColor="accentText">
                  {feedback}
                </ThemedText>
              )}
            </SurfaceCard>

            <SurfaceCard>
              <ThemedText type="heading">Entries</ThemedText>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}>
                {(
                  [
                    { value: 'all', label: 'All' },
                    ...CATEGORIES.map((c) => ({ value: c.value, label: c.shortLabel })),
                  ] as const
                ).map((tab) => {
                  const selected = filter === tab.value;
                  return (
                    <Pressable
                      key={tab.value}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      onPress={() => setFilter(tab.value)}
                      style={[
                        styles.filterChip,
                        {
                          backgroundColor: selected
                            ? colors.accent
                            : colors.surfaceElevated,
                          borderColor: selected ? colors.accent : colors.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.filterChipText,
                          { color: selected ? colors.onAccent : colors.text },
                        ]}>
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {filteredEntries.length === 0 ? (
                <ThemedText type="small" themeColor="textSecondary">
                  No entries in this category yet.
                </ThemedText>
              ) : (
                <View style={styles.list}>
                  {filteredEntries.map((entry) => {
                    const color = categoryColor(entry.category);
                    return (
                      <View
                        key={entry.id}
                        style={[styles.entryRow, { borderColor: colors.border }]}>
                        <View style={styles.entryHeader}>
                          <View style={styles.entryMeta}>
                            <View
                              style={[
                                styles.catBadge,
                                { backgroundColor: color },
                              ]}>
                              <Text style={styles.catBadgeText}>
                                {categoryLabel(entry.category)}
                              </Text>
                            </View>
                            <ThemedText type="label">{entry.title}</ThemedText>
                            <ThemedText type="caption" themeColor="textSecondary">
                              {entry.entryDate}
                              {entry.notes ? ` • ${entry.notes}` : ''}
                            </ThemedText>
                          </View>

                          <Text style={[styles.amountText, { color }]}>
                            {entry.category === 'relief_insurance' ? '+' : '-'}
                            {formatRupees(entry.amount)}
                          </Text>
                        </View>

                        <TouchButton
                          label="Delete"
                          variant="outline"
                          fullWidth
                          onPress={() => void handleRemoveEntry(entry.id)}
                        />
                      </View>
                    );
                  })}
                </View>
              )}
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
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  summaryTile: {
    flexGrow: 1,
    minWidth: '46%',
    borderRadius: Radius.md,
    borderWidth: 1.5,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  categoryButton: {
    flex: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  categoryButtonText: {
    ...Typography.smallBold,
    textAlign: 'center',
  },
  input: {
    ...Typography.body,
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
  },
  filterRow: {
    gap: Spacing.two,
  },
  filterChip: {
    minHeight: TouchTarget.min,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipText: {
    ...Typography.smallBold,
  },
  list: {
    gap: Spacing.three,
  },
  entryRow: {
    borderTopWidth: 1,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  entryMeta: {
    flex: 1,
    gap: Spacing.one,
  },
  catBadge: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 2,
  },
  catBadgeText: {
    ...Typography.caption,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  amountText: {
    ...Typography.heading,
    fontWeight: '700',
  },
});
