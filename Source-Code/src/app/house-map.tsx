import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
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
import { DamageTimelineModal } from '@/components/ui/damage-timeline-modal';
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
  Typography,
} from '@/constants/theme';
import {
  damagesRepository,
  roomsRepository,
  type Damage,
  type DamageSeverity,
  type DamageType,
  type Room,
} from '@/db';
import { useLanguage } from '@/context/language-context';
import { useTheme } from '@/hooks/use-theme';
import {
  DAMAGE_TYPE_OPTIONS,
  SEVERITY_ICON_OPTIONS,
  buildAutoDamageTitle,
  getDamageTypeOption,
} from '@/lib/damage-catalog';
import {
  DEFAULT_HOUSE_ROOMS,
  getOpenDamageCount,
  getSeverityColors,
  getWorstOpenSeverity,
} from '@/lib/house-map';

const LEGEND_ITEMS: { severity: DamageSeverity | null; label: string }[] = [
  { severity: null, label: 'Clear' },
  { severity: 'low', label: 'Low' },
  { severity: 'medium', label: 'Medium' },
  { severity: 'high', label: 'High' },
  { severity: 'critical', label: 'Critical' },
];

export default function HouseMapScreen() {
  const colors = useTheme();
  const { t } = useLanguage();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [damages, setDamages] = useState<Damage[]>([]);
  const [usingMemoryFallback, setUsingMemoryFallback] = useState(false);

  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [damageType, setDamageType] = useState<DamageType>('crack');
  const [damageTitle, setDamageTitle] = useState('');
  const [titleManuallyEdited, setTitleManuallyEdited] = useState(false);
  const [damageSeverity, setDamageSeverity] = useState<DamageSeverity>('medium');
  const [timelineDamage, setTimelineDamage] = useState<Damage | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      let existingRooms = await roomsRepository.list();
      if (existingRooms.length === 0) {
        for (const r of DEFAULT_HOUSE_ROOMS) {
          await roomsRepository.create({
            name: r.name,
            floor: r.floor,
            status: 'safe',
          });
        }
        existingRooms = await roomsRepository.list();
      }
      const existingDamages = await damagesRepository.list();
      setRooms(existingRooms);
      setDamages(existingDamages);
      setUsingMemoryFallback(false);
    } catch {
      const now = new Date().toISOString();
      setUsingMemoryFallback(true);
      setRooms((prev) =>
        prev.length > 0
          ? prev
          : DEFAULT_HOUSE_ROOMS.map((r, index) => ({
              id: index + 1,
              name: r.name,
              floor: r.floor,
              notes: null,
              status: 'safe',
              createdAt: now,
              updatedAt: now,
            }))
      );
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const damagesByRoom = useMemo(() => {
    const map = new Map<number, Damage[]>();
    for (const damage of damages) {
      if (damage.roomId === null) continue;
      const list = map.get(damage.roomId) ?? [];
      list.push(damage);
      map.set(damage.roomId, list);
    }
    return map;
  }, [damages]);

  const floors = useMemo(() => {
    const groups = new Map<string, Room[]>();
    for (const room of rooms) {
      const floorName = room.floor || 'Main Floor';
      const list = groups.get(floorName) ?? [];
      list.push(room);
      groups.set(floorName, list);
    }
    return Array.from(groups.entries());
  }, [rooms]);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId]
  );

  const selectedRoomDamages = useMemo(
    () => (selectedRoomId !== null ? (damagesByRoom.get(selectedRoomId) ?? []) : []),
    [damagesByRoom, selectedRoomId]
  );

  const openRoomModal = (room: Room) => {
    setSelectedRoomId(room.id);
    setDamageType('crack');
    setDamageSeverity('medium');
    setDamageTitle(buildAutoDamageTitle('crack', room.name));
    setTitleManuallyEdited(false);
    setFeedback(null);
  };

  const handleSelectDamageType = (nextType: DamageType) => {
    setDamageType(nextType);
    if (!titleManuallyEdited) {
      setDamageTitle(buildAutoDamageTitle(nextType, selectedRoom?.name));
    }
  };

  const handleSelectRoomInModal = (room: Room) => {
    setSelectedRoomId(room.id);
    if (!titleManuallyEdited) {
      setDamageTitle(buildAutoDamageTitle(damageType, room.name));
    }
  };

  const handleAddDamage = async () => {
    if (selectedRoomId === null) return;
    const finalTitle =
      damageTitle.trim() || buildAutoDamageTitle(damageType, selectedRoom?.name);

    setFeedback(null);
    if (usingMemoryFallback) {
      const now = new Date().toISOString();
      const created: Damage = {
        id: Date.now(),
        roomId: selectedRoomId,
        damageType,
        title: finalTitle,
        description: null,
        severity: damageSeverity,
        status: 'open',
        createdAt: now,
        updatedAt: now,
      };
      setDamages((prev) => [created, ...prev]);
      setTitleManuallyEdited(false);
      setDamageTitle(buildAutoDamageTitle(damageType, selectedRoom?.name));
      return;
    }

    const created = await damagesRepository.create({
      roomId: selectedRoomId,
      damageType,
      title: finalTitle,
      severity: damageSeverity,
      status: 'open',
    });
    setDamages((prev) => [created, ...prev]);
    setTitleManuallyEdited(false);
    setDamageTitle(buildAutoDamageTitle(damageType, selectedRoom?.name));
  };

  const handleToggleResolve = async (damage: Damage) => {
    const nextStatus = damage.status === 'resolved' ? 'open' : 'resolved';
    if (usingMemoryFallback) {
      setDamages((prev) =>
        prev.map((d) => (d.id === damage.id ? { ...d, status: nextStatus } : d))
      );
      return;
    }

    const updated = await damagesRepository.update(damage.id, { status: nextStatus });
    if (updated) {
      setDamages((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    }
  };

  const handleTimelineStatusChange = async (
    damageId: number,
    status: Damage['status']
  ) => {
    if (usingMemoryFallback) {
      setDamages((prev) =>
        prev.map((d) => (d.id === damageId ? { ...d, status } : d))
      );
      return;
    }

    const updated = await damagesRepository.update(damageId, { status });
    if (updated) {
      setDamages((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    }
  };

  const handleRemoveDamage = async (damageId: number) => {
    if (usingMemoryFallback) {
      setDamages((prev) => prev.filter((d) => d.id !== damageId));
      return;
    }
    await damagesRepository.remove(damageId);
    setDamages((prev) => prev.filter((d) => d.id !== damageId));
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
              <ThemedText type="title">{t.houseMapTitle}</ThemedText>
              <ThemedText type="default" themeColor="textSecondary">
                {t.houseMapSubtitle}
              </ThemedText>
            </View>

            <RecoveryRingCard damages={damages} />

            <FixFirstCard damages={damages} rooms={rooms} />

            <SurfaceCard>
              <ThemedText type="smallBold">{t.severityLegend}</ThemedText>
              <View style={styles.legendRow}>
                {LEGEND_ITEMS.map((item) => {
                  const styleMeta = getSeverityColors(item.severity, colors);
                  return (
                    <View key={item.label} style={styles.legendItem}>
                      <View
                        style={[
                          styles.legendDot,
                          { backgroundColor: styleMeta.badgeBg },
                        ]}
                      />
                      <ThemedText type="caption">{item.label}</ThemedText>
                    </View>
                  );
                })}
              </View>
            </SurfaceCard>

            {floors.map(([floorName, floorRooms]) => (
              <SurfaceCard key={floorName}>
                <ThemedText type="heading">{floorName}</ThemedText>
                <View style={styles.roomGrid}>
                  {floorRooms.map((room) => {
                    const roomDamages = damagesByRoom.get(room.id) ?? [];
                    const worst = getWorstOpenSeverity(roomDamages);
                    const openCount = getOpenDamageCount(roomDamages);
                    const sev = getSeverityColors(worst, colors);

                    return (
                      <Pressable
                        key={room.id}
                        accessibilityRole="button"
                        accessibilityLabel={`${room.name}, ${sev.label}, ${openCount} open damages`}
                        onPress={() => openRoomModal(room)}
                        style={({ pressed }) => [
                          styles.roomTile,
                          {
                            backgroundColor: sev.tileBg,
                            borderColor: sev.border,
                            opacity: pressed ? 0.85 : 1,
                          },
                        ]}>
                        <ThemedText type="label" style={styles.roomName}>
                          {room.name}
                        </ThemedText>
                        <View
                          style={[
                            styles.sevBadge,
                            { backgroundColor: sev.badgeBg },
                          ]}>
                          <Text style={[styles.sevBadgeText, { color: sev.badgeText }]}>
                            {sev.label}
                          </Text>
                        </View>
                        <ThemedText type="caption" themeColor="textSecondary">
                          {openCount === 0
                            ? 'No open damage'
                            : `${openCount} open ${openCount === 1 ? 'issue' : 'issues'}`}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
              </SurfaceCard>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={selectedRoom !== null}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setSelectedRoomId(null)}>
        <ThemedView style={styles.screen}>
          <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <View style={styles.container}>
                <View style={styles.header}>
                  <ThemedText type="title">{selectedRoom?.name ?? 'Room'}</ThemedText>
                  <ThemedText type="default" themeColor="textSecondary">
                    {selectedRoom?.floor ?? ''} — tap a damage type &amp; severity tile to
                    auto-fill the title and room.
                  </ThemedText>
                </View>

                <SurfaceCard>
                  <ThemedText type="heading">Log Damage</ThemedText>

                  <ThemedText type="smallBold">1. Damage Type</ThemedText>
                  <View
                    accessibilityRole="radiogroup"
                    accessibilityLabel="Damage type"
                    style={styles.typeGrid}>
                    {DAMAGE_TYPE_OPTIONS.map((option) => {
                      const selected = damageType === option.value;
                      return (
                        <Pressable
                          key={option.value}
                          accessibilityRole="radio"
                          accessibilityLabel={option.label}
                          accessibilityState={{ checked: selected }}
                          onPress={() => handleSelectDamageType(option.value)}
                          style={[
                            styles.typeTile,
                            {
                              backgroundColor: selected
                                ? colors.accent
                                : colors.surfaceElevated,
                              borderColor: selected ? colors.accent : colors.border,
                            },
                          ]}>
                          <Text style={styles.typeIcon}>{option.icon}</Text>
                          <Text
                            style={[
                              styles.typeLabel,
                              { color: selected ? colors.onAccent : colors.text },
                            ]}>
                            {option.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <ThemedText type="smallBold">2. Severity</ThemedText>
                  <View
                    accessibilityRole="radiogroup"
                    accessibilityLabel="Damage severity"
                    style={styles.severityRow}>
                    {SEVERITY_ICON_OPTIONS.map((option) => {
                      const selected = damageSeverity === option.value;
                      const meta = getSeverityColors(option.value, colors);
                      return (
                        <Pressable
                          key={option.value}
                          accessibilityRole="radio"
                          accessibilityLabel={option.label}
                          accessibilityState={{ checked: selected }}
                          onPress={() => setDamageSeverity(option.value)}
                          style={[
                            styles.severityButton,
                            {
                              backgroundColor: selected
                                ? meta.badgeBg
                                : colors.surfaceElevated,
                              borderColor: selected ? meta.border : colors.border,
                            },
                          ]}>
                          <Text style={styles.severityIcon}>{option.icon}</Text>
                          <Text
                            style={[
                              styles.severityButtonText,
                              { color: selected ? '#FFFFFF' : colors.text },
                            ]}>
                            {option.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <ThemedText type="smallBold">3. Room (Auto-filled)</ThemedText>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.roomChipRow}>
                    {rooms.map((room) => {
                      const active = room.id === selectedRoomId;
                      return (
                        <Pressable
                          key={room.id}
                          accessibilityRole="button"
                          onPress={() => handleSelectRoomInModal(room)}
                          style={[
                            styles.roomChip,
                            {
                              backgroundColor: active
                                ? colors.accent
                                : colors.surfaceElevated,
                              borderColor: active ? colors.accent : colors.border,
                            },
                          ]}>
                          <Text
                            style={[
                              styles.roomChipText,
                              { color: active ? colors.onAccent : colors.text },
                            ]}>
                            {room.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>

                  <ThemedText type="smallBold">4. Title (Auto-filled)</ThemedText>
                  <TextInput
                    value={damageTitle}
                    onChangeText={(text) => {
                      setDamageTitle(text);
                      setTitleManuallyEdited(text.trim().length > 0);
                      setFeedback(null);
                    }}
                    placeholder="Auto-filled from type & room"
                    placeholderTextColor={colors.textSecondary}
                    accessibilityLabel="Damage title"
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
                    label="Add Open Damage"
                    variant="primary"
                    fullWidth
                    onPress={() => void handleAddDamage()}
                  />

                  {feedback && (
                    <ThemedText type="smallBold" themeColor="danger">
                      {feedback}
                    </ThemedText>
                  )}
                </SurfaceCard>

                <SurfaceCard>
                  <ThemedText type="heading">Room Damages</ThemedText>
                  {selectedRoomDamages.length === 0 ? (
                    <ThemedText type="default" themeColor="textSecondary">
                      No damages logged for this room yet.
                    </ThemedText>
                  ) : (
                    <View style={styles.damageList}>
                      {selectedRoomDamages.map((damage) => {
                        const isResolved = damage.status === 'resolved';
                        const sev = getSeverityColors(
                          isResolved ? null : damage.severity,
                          colors
                        );
                        const typeMeta = getDamageTypeOption(damage.damageType);
                        return (
                          <View
                            key={damage.id}
                            style={[
                              styles.damageItem,
                              { borderColor: colors.border },
                            ]}>
                            <View style={styles.damageHeader}>
                              <ThemedText
                                type="label"
                                style={[
                                  styles.damageTitle,
                                  isResolved && styles.resolvedText,
                                ]}>
                                {typeMeta.icon} {damage.title}
                              </ThemedText>
                              <View
                                style={[
                                  styles.sevBadge,
                                  { backgroundColor: sev.badgeBg },
                                ]}>
                                <Text
                                  style={[
                                    styles.sevBadgeText,
                                    { color: sev.badgeText },
                                  ]}>
                                  {isResolved ? 'Resolved' : sev.label}
                                </Text>
                              </View>
                            </View>

                            <View style={styles.damageActions}>
                              <TouchButton
                                label="Timeline"
                                variant="primary"
                                style={styles.damageActionBtn}
                                onPress={() => setTimelineDamage(damage)}
                              />
                              <TouchButton
                                label={isResolved ? 'Reopen' : 'Resolve'}
                                variant={isResolved ? 'outline' : 'secondary'}
                                style={styles.damageActionBtn}
                                onPress={() => void handleToggleResolve(damage)}
                              />
                              <TouchButton
                                label="Remove"
                                variant="outline"
                                style={styles.damageActionBtn}
                                onPress={() => void handleRemoveDamage(damage.id)}
                              />
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  )}
                </SurfaceCard>

                <TouchButton
                  label="Back to House Map"
                  variant="outline"
                  fullWidth
                  onPress={() => setSelectedRoomId(null)}
                />
              </View>
            </ScrollView>
          </SafeAreaView>
        </ThemedView>
      </Modal>

      <DamageTimelineModal
        damage={timelineDamage}
        onClose={() => setTimelineDamage(null)}
        onStatusChange={(damageId, status) => void handleTimelineStatusChange(damageId, status)}
      />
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
  modalContent: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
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
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: Radius.pill,
  },
  roomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  roomTile: {
    flexGrow: 1,
    minWidth: '45%',
    minHeight: 112,
    borderRadius: Radius.lg,
    borderWidth: 2,
    padding: Spacing.three,
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  roomName: {
    fontWeight: '700',
  },
  sevBadge: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 3,
  },
  sevBadgeText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  typeTile: {
    flexGrow: 1,
    minWidth: '46%',
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  typeIcon: {
    fontSize: 22,
  },
  typeLabel: {
    ...Typography.smallBold,
    flexShrink: 1,
  },
  severityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  severityButton: {
    flexGrow: 1,
    minWidth: '22%',
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    gap: 2,
  },
  severityIcon: {
    fontSize: 18,
  },
  severityButtonText: {
    ...Typography.smallBold,
  },
  roomChipRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  roomChip: {
    minHeight: TouchTarget.min,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomChipText: {
    ...Typography.smallBold,
  },
  input: {
    ...Typography.body,
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
  },
  damageList: {
    gap: Spacing.three,
  },
  damageItem: {
    borderTopWidth: 1,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  damageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  damageTitle: {
    flex: 1,
  },
  resolvedText: {
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
  damageActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  damageActionBtn: {
    flex: 1,
  },
});
