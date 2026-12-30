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
import { checklistRepository, type ChecklistItem } from '@/db';
import { useTheme } from '@/hooks/use-theme';
import {
  cancelReminder,
  getExpiryStatus,
  isValidExpiryDate,
  scheduleExpiryReminder,
} from '@/lib/notifications';

const STARTER_ITEMS: { title: string; expiryDate: string | null }[] = [
  { title: 'Drinking Water (3L per person)', expiryDate: '2027-06-30' },
  { title: 'Dry Food & Energy Bars', expiryDate: '2027-03-15' },
  { title: 'First-Aid Kit', expiryDate: '2027-09-01' },
  { title: 'Essential Medicines', expiryDate: '2027-01-10' },
  { title: 'Torch & Spare Batteries', expiryDate: '2028-01-01' },
  { title: 'Copies of ID & Important Documents', expiryDate: null },
];

export default function GoBagScreen() {
  const colors = useTheme();
  const { t } = useLanguage();
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [titleInput, setTitleInput] = useState('');
  const [expiryInput, setExpiryInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [usingMemoryFallback, setUsingMemoryFallback] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      let existing = await checklistRepository.list();
      if (existing.length === 0) {
        for (let i = 0; i < STARTER_ITEMS.length; i += 1) {
          const starter = STARTER_ITEMS[i];
          await checklistRepository.create({
            title: starter.title,
            expiryDate: starter.expiryDate,
            sortOrder: i,
          });
        }
        existing = await checklistRepository.list();
      }
      setItems(existing);
      setUsingMemoryFallback(false);
    } catch {
      const now = new Date().toISOString();
      setUsingMemoryFallback(true);
      setItems((prev) =>
        prev.length > 0
          ? prev
          : STARTER_ITEMS.map((starter, index) => ({
              id: index + 1,
              roomId: null,
              title: starter.title,
              isCompleted: false,
              sortOrder: index,
              expiryDate: starter.expiryDate,
              reminderId: null,
              reminderDaysBefore: null,
              completedAt: null,
              createdAt: now,
              updatedAt: now,
            }))
      );
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const stats = useMemo(() => {
    const packed = items.filter((item) => item.isCompleted).length;
    const expired = items.filter((item) => getExpiryStatus(item.expiryDate) === 'expired').length;
    const soon = items.filter((item) => getExpiryStatus(item.expiryDate) === 'soon').length;
    return { packed, total: items.length, expired, soon };
  }, [items]);

  const handleAddItem = async () => {
    const trimmedTitle = titleInput.trim();
    const trimmedExpiry = expiryInput.trim();

    if (!trimmedTitle) {
      setFeedback('Enter an item name first.');
      return;
    }
    if (trimmedExpiry && !isValidExpiryDate(trimmedExpiry)) {
      setFeedback('Use YYYY-MM-DD format for expiry date (e.g. 2027-06-30).');
      return;
    }

    const expiryDate = trimmedExpiry || null;
    setFeedback(null);

    if (usingMemoryFallback) {
      const now = new Date().toISOString();
      const nextItem: ChecklistItem = {
        id: Date.now(),
        roomId: null,
        title: trimmedTitle,
        isCompleted: false,
        sortOrder: items.length,
        expiryDate,
        reminderId: null,
        reminderDaysBefore: null,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      setItems((prev) => [...prev, nextItem]);
      setTitleInput('');
      setExpiryInput('');
      setFeedback('Item added.');
      return;
    }

    const created = await checklistRepository.create({
      title: trimmedTitle,
      expiryDate,
      sortOrder: items.length,
    });
    setItems((prev) => [...prev, created]);
    setTitleInput('');
    setExpiryInput('');
    setFeedback('Item saved to Go-Bag checklist.');
  };

  const handleToggleItem = async (item: ChecklistItem) => {
    if (usingMemoryFallback) {
      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id ? { ...row, isCompleted: !row.isCompleted } : row
        )
      );
      return;
    }

    const updated = await checklistRepository.toggle(item.id);
    if (updated) {
      setItems((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
    }
  };

  const handleToggleReminder = async (item: ChecklistItem) => {
    if (!item.expiryDate) {
      setFeedback('Add an expiry date to schedule a local reminder.');
      return;
    }

    if (item.reminderId) {
      await cancelReminder(item.reminderId);
      if (usingMemoryFallback) {
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id ? { ...row, reminderId: null, reminderDaysBefore: null } : row
          )
        );
      } else {
        const updated = await checklistRepository.update(item.id, {
          reminderId: null,
          reminderDaysBefore: null,
        });
        if (updated) {
          setItems((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
        }
      }
      setFeedback(`Reminder cancelled for "${item.title}".`);
      return;
    }

    if (Platform.OS === 'web') {
      setFeedback('Local notifications schedule on iOS/Android devices.');
      return;
    }

    const reminderId = await scheduleExpiryReminder(item.title, item.expiryDate, 7);
    if (!reminderId) {
      setFeedback('Notification permission denied or date invalid.');
      return;
    }

    if (usingMemoryFallback) {
      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id ? { ...row, reminderId, reminderDaysBefore: 7 } : row
        )
      );
    } else {
      const updated = await checklistRepository.update(item.id, {
        reminderId,
        reminderDaysBefore: 7,
      });
      if (updated) {
        setItems((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      }
    }
    setFeedback(`Reminder set for 7 days before ${item.expiryDate}.`);
  };

  const handleRemoveItem = async (item: ChecklistItem) => {
    if (item.reminderId) {
      await cancelReminder(item.reminderId);
    }
    if (usingMemoryFallback) {
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      return;
    }
    await checklistRepository.remove(item.id);
    setItems((prev) => prev.filter((row) => row.id !== item.id));
  };

  const statusMeta = (expiryDate: string | null) => {
    const status = getExpiryStatus(expiryDate);
    if (status === 'expired') {
      return { label: `Expired (${expiryDate})`, color: colors.danger };
    }
    if (status === 'soon') {
      return { label: `Expiring soon (${expiryDate})`, color: colors.warning };
    }
    if (status === 'ok') {
      return { label: `Expires ${expiryDate}`, color: colors.success };
    }
    return { label: 'No expiry date', color: colors.textSecondary };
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
              <ThemedText type="title">{t.goBagTitle}</ThemedText>
              <ThemedText type="default" themeColor="textSecondary">
                {t.goBagSubtitle}
              </ThemedText>
            </View>

            <SurfaceCard>
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <ThemedText type="title" themeColor="accentText">
                    {stats.packed}/{stats.total}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {t.packed}
                  </ThemedText>
                </View>
                <View style={styles.statBox}>
                  <ThemedText type="title" themeColor="warning">
                    {stats.soon}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {t.expiringSoon}
                  </ThemedText>
                </View>
                <View style={styles.statBox}>
                  <ThemedText type="title" themeColor="danger">
                    {stats.expired}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {t.expired}
                  </ThemedText>
                </View>
              </View>
            </SurfaceCard>

            <SurfaceCard>
              <ThemedText type="heading">{t.addGoBagItem}</ThemedText>

              <TextInput
                value={titleInput}
                onChangeText={setTitleInput}
                placeholder="Item name (e.g. Water purifier tablets)"
                placeholderTextColor={colors.textSecondary}
                accessibilityLabel="Go-Bag item name"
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
                value={expiryInput}
                onChangeText={setExpiryInput}
                placeholder="Expiry date YYYY-MM-DD (optional)"
                placeholderTextColor={colors.textSecondary}
                accessibilityLabel="Expiry date in YYYY-MM-DD format"
                autoCapitalize="none"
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
                label={t.addItem}
                variant="primary"
                fullWidth
                onPress={() => void handleAddItem()}
              />

              {feedback && (
                <ThemedText type="smallBold" themeColor="accentText">
                  {feedback}
                </ThemedText>
              )}
            </SurfaceCard>

            <View style={styles.list}>
              {items.map((item) => {
                const meta = statusMeta(item.expiryDate);
                return (
                  <SurfaceCard key={item.id}>
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityLabel={item.title}
                      accessibilityState={{ checked: item.isCompleted }}
                      onPress={() => void handleToggleItem(item)}
                      style={styles.checkRow}>
                      <View
                        style={[
                          styles.checkbox,
                          {
                            borderColor: item.isCompleted ? colors.accent : colors.border,
                            backgroundColor: item.isCompleted
                              ? colors.accent
                              : 'transparent',
                          },
                        ]}>
                        {item.isCompleted && (
                          <Text style={[styles.checkmark, { color: colors.onAccent }]}>
                            ✓
                          </Text>
                        )}
                      </View>
                      <View style={styles.itemMeta}>
                        <ThemedText
                          type="heading"
                          style={item.isCompleted ? styles.completedText : undefined}>
                          {item.title}
                        </ThemedText>
                        <Text style={[styles.expiryLabel, { color: meta.color }]}>
                          {meta.label}
                        </Text>
                      </View>
                    </Pressable>

                    <View style={styles.actionRow}>
                      {item.expiryDate && (
                        <TouchButton
                          label={item.reminderId ? 'Cancel Reminder' : 'Set Reminder'}
                          variant={item.reminderId ? 'outline' : 'secondary'}
                          style={styles.actionButton}
                          onPress={() => void handleToggleReminder(item)}
                        />
                      )}
                      <TouchButton
                        label="Remove"
                        variant="outline"
                        style={styles.actionButton}
                        onPress={() => void handleRemoveItem(item)}
                      />
                    </View>
                  </SurfaceCard>
                );
              })}
            </View>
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
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.one,
  },
  input: {
    ...Typography.body,
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
  },
  list: {
    gap: Spacing.three,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: Spacing.three,
  },
  checkbox: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 22,
    fontWeight: '800',
  },
  itemMeta: {
    flex: 1,
    gap: Spacing.half,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
  expiryLabel: {
    ...Typography.smallBold,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  actionButton: {
    flex: 1,
    minWidth: 140,
  },
});
