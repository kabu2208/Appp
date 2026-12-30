import { Image } from 'expo-image';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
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
import { BeforeAfterSlider } from '@/components/ui/before-after-slider';
import { SurfaceCard } from '@/components/ui/surface-card';
import { TouchButton } from '@/components/ui/touch-button';
import {
  MaxContentWidth,
  Radius,
  Spacing,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import {
  damageTimelineRepository,
  photosRepository,
  type Damage,
  type DamageStatus,
  type DamageTimelineEvent,
  type DamageTimelineStage,
  type Photo,
} from '@/db';
import { useTheme } from '@/hooks/use-theme';

export const TIMELINE_STAGES: {
  value: DamageTimelineStage;
  label: string;
}[] = [
  { value: 'found', label: 'Found' },
  { value: 'inspect', label: 'Inspect' },
  { value: 'replace', label: 'Replace' },
  { value: 'repair', label: 'Repair' },
  { value: 'fixed', label: 'Fixed' },
];

type DamageTimelineModalProps = {
  damage: Damage | null;
  onClose: () => void;
  onStatusChange?: (damageId: number, status: DamageStatus) => void;
};

export function DamageTimelineModal({
  damage,
  onClose,
  onStatusChange,
}: DamageTimelineModalProps) {
  const colors = useTheme();
  const [events, setEvents] = useState<DamageTimelineEvent[]>([]);
  const [availablePhotos, setAvailablePhotos] = useState<Photo[]>([]);
  const [usingMemoryFallback, setUsingMemoryFallback] = useState(false);

  const [stage, setStage] = useState<DamageTimelineStage>('inspect');
  const [notesInput, setNotesInput] = useState('');
  const [costInput, setCostInput] = useState('');
  const [selectedPhotoUri, setSelectedPhotoUri] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadTimeline = useCallback(async (target: Damage) => {
    try {
      const [rows, photos] = await Promise.all([
        damageTimelineRepository.listByDamage(target.id),
        photosRepository.list(),
      ]);

      if (rows.length === 0) {
        const initial = await damageTimelineRepository.create({
          damageId: target.id,
          stage: 'found',
          notes: 'Initial damage logged.',
          cost: 0,
        });
        setEvents([initial]);
      } else {
        setEvents(rows);
      }

      setAvailablePhotos(photos.slice(0, 6));
      setUsingMemoryFallback(false);
    } catch {
      setUsingMemoryFallback(true);
      setEvents([
        {
          id: 1,
          damageId: target.id,
          stage: 'found',
          notes: 'Initial damage logged.',
          photoUri: null,
          cost: 0,
          createdAt: target.createdAt,
        },
      ]);
    }
  }, []);

  useEffect(() => {
    if (damage) {
      setStage('inspect');
      setNotesInput('');
      setCostInput('');
      setSelectedPhotoUri(null);
      setFeedback(null);
      void loadTimeline(damage);
    }
  }, [damage, loadTimeline]);

  const totalCost = useMemo(
    () => events.reduce((sum, event) => sum + (event.cost || 0), 0),
    [events]
  );

  const completedStages = useMemo(
    () => new Set(events.map((event) => event.stage)),
    [events]
  );

  const timelinePhotos = useMemo(() => {
    const uris = events
      .map((e) => e.photoUri)
      .filter((u): u is string => Boolean(u));
    if (uris.length >= 2) {
      return { beforeUri: uris[0], afterUri: uris[uris.length - 1] };
    }
    if (availablePhotos.length >= 2) {
      return {
        beforeUri: availablePhotos[availablePhotos.length - 1].uri,
        afterUri: availablePhotos[0].uri,
      };
    }
    return null;
  }, [events, availablePhotos]);

  const handleAddEvent = async () => {
    if (!damage) return;
    const parsedCost = costInput.trim() ? Number.parseFloat(costInput.trim()) : 0;
    if (Number.isNaN(parsedCost) || parsedCost < 0) {
      setFeedback('Enter a valid non-negative cost amount.');
      return;
    }

    setFeedback(null);
    const trimmedNotes = notesInput.trim() || null;

    if (usingMemoryFallback) {
      const created: DamageTimelineEvent = {
        id: Date.now(),
        damageId: damage.id,
        stage,
        notes: trimmedNotes,
        photoUri: selectedPhotoUri,
        cost: parsedCost,
        createdAt: new Date().toISOString(),
      };
      setEvents((prev) => [...prev, created]);
    } else {
      const created = await damageTimelineRepository.create({
        damageId: damage.id,
        stage,
        notes: trimmedNotes,
        photoUri: selectedPhotoUri,
        cost: parsedCost,
      });
      setEvents((prev) => [...prev, created]);
    }

    if (stage === 'fixed') {
      onStatusChange?.(damage.id, 'resolved');
    } else if (stage === 'inspect' || stage === 'replace' || stage === 'repair') {
      onStatusChange?.(damage.id, 'in_progress');
    }

    setNotesInput('');
    setCostInput('');
    setSelectedPhotoUri(null);
    setFeedback(`Added "${stage.toUpperCase()}" timeline entry.`);
  };

  return (
    <Modal
      visible={damage !== null}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}>
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.container}>
              <View style={styles.header}>
                <ThemedText type="title">{damage?.title ?? 'Damage Timeline'}</ThemedText>
                <ThemedText type="default" themeColor="textSecondary">
                  Track every stage from Found to Fixed with notes, photos, and costs.
                </ThemedText>
              </View>

              <SurfaceCard>
                <ThemedText type="heading">Progress</ThemedText>
                <View style={styles.stepperRow}>
                  {TIMELINE_STAGES.map((step) => {
                    const reached = completedStages.has(step.value);
                    return (
                      <View
                        key={step.value}
                        style={[
                          styles.stepPill,
                          {
                            backgroundColor: reached
                              ? step.value === 'fixed'
                                ? colors.success
                                : colors.accent
                              : colors.surfaceElevated,
                            borderColor: reached ? 'transparent' : colors.border,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.stepPillText,
                            { color: reached ? colors.onAccent : colors.textSecondary },
                          ]}>
                          {reached ? '✓ ' : ''}
                          {step.label}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                <View style={styles.costRow}>
                  <ThemedText type="label">Total Recorded Cost</ThemedText>
                  <ThemedText type="heading" themeColor="accentText">
                    ₹{totalCost.toFixed(2)}
                  </ThemedText>
                </View>
              </SurfaceCard>

              {timelinePhotos && (
                <SurfaceCard>
                  <ThemedText type="heading">Before &amp; After Slider</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Drag the handle left or right to compare before and after photos.
                  </ThemedText>
                  <BeforeAfterSlider
                    beforeUri={timelinePhotos.beforeUri}
                    afterUri={timelinePhotos.afterUri}
                  />
                </SurfaceCard>
              )}

              <SurfaceCard>
                <ThemedText type="heading">Add Timeline Update</ThemedText>

                <View
                  accessibilityRole="radiogroup"
                  accessibilityLabel="Timeline stage"
                  style={styles.stageGrid}>
                  {TIMELINE_STAGES.map((option) => {
                    const selected = stage === option.value;
                    return (
                      <Pressable
                        key={option.value}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected }}
                        onPress={() => setStage(option.value)}
                        style={[
                          styles.stageButton,
                          {
                            backgroundColor: selected
                              ? colors.accent
                              : colors.surfaceElevated,
                            borderColor: selected ? colors.accent : colors.border,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.stageButtonText,
                            { color: selected ? colors.onAccent : colors.text },
                          ]}>
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <TextInput
                  value={notesInput}
                  onChangeText={setNotesInput}
                  placeholder="Notes (inspection findings, parts, contractor)"
                  placeholderTextColor={colors.textSecondary}
                  accessibilityLabel="Timeline notes"
                  multiline
                  style={[
                    styles.notesInput,
                    {
                      color: colors.text,
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.border,
                    },
                  ]}
                />

                <TextInput
                  value={costInput}
                  onChangeText={setCostInput}
                  placeholder="Cost (e.g. 1500)"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="decimal-pad"
                  accessibilityLabel="Timeline cost"
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.border,
                    },
                  ]}
                />

                {availablePhotos.length > 0 && (
                  <View style={styles.photoPickerSection}>
                    <ThemedText type="smallBold">
                      Attach Captured Photo (optional)
                    </ThemedText>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.photoRow}>
                      {availablePhotos.map((photo) => {
                        const selected = selectedPhotoUri === photo.uri;
                        return (
                          <Pressable
                            key={photo.id}
                            onPress={() =>
                              setSelectedPhotoUri(selected ? null : photo.uri)
                            }
                            style={[
                              styles.photoThumbWrap,
                              {
                                borderColor: selected ? colors.accent : colors.border,
                                borderWidth: selected ? 3 : 1,
                              },
                            ]}>
                            <Image
                              source={{ uri: photo.uri }}
                              style={styles.photoThumb}
                              contentFit="cover"
                            />
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  </View>
                )}

                <TouchButton
                  label="Add Timeline Entry"
                  variant="primary"
                  fullWidth
                  onPress={() => void handleAddEvent()}
                />

                {feedback && (
                  <ThemedText type="smallBold" themeColor="accentText">
                    {feedback}
                  </ThemedText>
                )}
              </SurfaceCard>

              <SurfaceCard>
                <ThemedText type="heading">Timeline History</ThemedText>
                <View style={styles.historyList}>
                  {events.map((event) => (
                    <View
                      key={event.id}
                      style={[styles.historyItem, { borderColor: colors.border }]}>
                      <View style={styles.historyHeader}>
                        <View
                          style={[
                            styles.stageBadge,
                            {
                              backgroundColor:
                                event.stage === 'fixed'
                                  ? colors.success
                                  : colors.accent,
                            },
                          ]}>
                          <Text style={[styles.stageBadgeText, { color: colors.onAccent }]}>
                            {event.stage.toUpperCase()}
                          </Text>
                        </View>
                        <ThemedText type="smallBold" themeColor="accentText">
                          ₹{(event.cost || 0).toFixed(2)}
                        </ThemedText>
                      </View>

                      <ThemedText type="caption" themeColor="textSecondary">
                        {event.createdAt}
                      </ThemedText>

                      {event.notes && (
                        <ThemedText type="default">{event.notes}</ThemedText>
                      )}

                      {event.photoUri && (
                        <Image
                          source={{ uri: event.photoUri }}
                          style={styles.historyPhoto}
                          contentFit="cover"
                        />
                      )}
                    </View>
                  ))}
                </View>
              </SurfaceCard>

              <TouchButton
                label="Back to Room"
                variant="outline"
                fullWidth
                onPress={onClose}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </ThemedView>
    </Modal>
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
    paddingVertical: Spacing.four,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.two,
  },
  stepperRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  stepPill: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  stepPillText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  stageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  stageButton: {
    flexGrow: 1,
    minWidth: '30%',
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  stageButtonText: {
    ...Typography.smallBold,
  },
  input: {
    ...Typography.body,
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
  },
  notesInput: {
    ...Typography.body,
    minHeight: 92,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    textAlignVertical: 'top',
  },
  photoPickerSection: {
    gap: Spacing.two,
  },
  photoRow: {
    gap: Spacing.two,
  },
  photoThumbWrap: {
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  photoThumb: {
    width: 72,
    height: 72,
  },
  historyList: {
    gap: Spacing.three,
  },
  historyItem: {
    borderTopWidth: 1,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stageBadge: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: 3,
  },
  stageBadgeText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  historyPhoto: {
    width: '100%',
    height: 180,
    borderRadius: Radius.md,
  },
});
