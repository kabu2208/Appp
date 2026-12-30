import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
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
  MaxContentWidth,
  Radius,
  Spacing,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useSafety } from '@/context/safety-context';
import { useTheme } from '@/hooks/use-theme';
import {
  INDIA_EMERGENCY_NUMBERS,
  buildSafetySmsBody,
  dialEmergencyNumber,
  getCurrentLocationSummary,
  loadFamilyContacts,
  openSafetySmsDraft,
  saveFamilyContacts,
  type FamilyContact,
} from '@/lib/emergency-actions';

type EmergencyHelpModalProps = {
  visible: boolean;
  onClose: () => void;
};

export function EmergencyHelpModal({ visible, onClose }: EmergencyHelpModalProps) {
  const colors = useTheme();
  const { hasHazard, allAnswered, flaggedHazards } = useSafety();

  const [contacts, setContacts] = useState<FamilyContact[]>([]);
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [locationText, setLocationText] = useState<string | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      void loadFamilyContacts().then(setContacts);
    }
  }, [visible]);

  const smsBody = useMemo(
    () =>
      buildSafetySmsBody({
        hasHazard,
        allAnswered,
        flaggedHazards,
        locationText,
      }),
    [hasHazard, allAnswered, flaggedHazards, locationText]
  );

  const handleAddContact = async () => {
    const trimmedName = nameInput.trim() || 'Family Contact';
    const trimmedPhone = phoneInput.trim();
    if (!trimmedPhone) {
      setFeedback('Enter a phone number to add a family contact.');
      return;
    }

    const next: FamilyContact[] = [
      ...contacts,
      { id: String(Date.now()), name: trimmedName, phone: trimmedPhone },
    ];
    setContacts(next);
    await saveFamilyContacts(next);
    setNameInput('');
    setPhoneInput('');
    setFeedback(`Saved ${trimmedName}.`);
  };

  const handleRemoveContact = async (id: string) => {
    const next = contacts.filter((c) => c.id !== id);
    setContacts(next);
    await saveFamilyContacts(next);
  };

  const handleFetchLocation = async () => {
    setLoadingLocation(true);
    setFeedback(null);
    const summary = await getCurrentLocationSummary();
    setLocationText(summary);
    setLoadingLocation(false);
  };

  const handleDraftSms = async () => {
    const recipients = contacts.map((c) => c.phone);
    let currentLoc = locationText;
    if (!currentLoc) {
      setLoadingLocation(true);
      currentLoc = await getCurrentLocationSummary();
      setLocationText(currentLoc);
      setLoadingLocation(false);
    }

    const body = buildSafetySmsBody({
      hasHazard,
      allAnswered,
      flaggedHazards,
      locationText: currentLoc,
    });

    const result = await openSafetySmsDraft(recipients, body);
    if (result === 'opened') {
      setFeedback(
        recipients.length > 0
          ? 'Opened SMS draft for your family contacts.'
          : 'Opened SMS draft — choose recipients in your messaging app.'
      );
    } else {
      setFeedback('SMS composer is unavailable on this device. Copy the draft above.');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}>
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.container}>
              <View style={styles.header}>
                <ThemedText type="title">Call Help &amp; SMS</ThemedText>
                <ThemedText type="default" themeColor="textSecondary">
                  Direct emergency numbers (India) and a safety SMS draft with your
                  current location.
                </ThemedText>
              </View>

              <SurfaceCard>
                <ThemedText type="heading">Emergency Numbers</ThemedText>
                <View style={styles.numberStack}>
                  {INDIA_EMERGENCY_NUMBERS.map((entry) => (
                    <View key={entry.number} style={styles.numberRow}>
                      <TouchButton
                        label={entry.label}
                        variant={entry.number === '112' ? 'danger' : 'primary'}
                        fullWidth
                        style={styles.callButton}
                        onPress={() => void dialEmergencyNumber(entry.number, entry.label)}
                      />
                      <ThemedText type="small" themeColor="textSecondary">
                        {entry.description}
                      </ThemedText>
                    </View>
                  ))}
                </View>
              </SurfaceCard>

              <SurfaceCard>
                <ThemedText type="heading">Family Safety SMS Draft</ThemedText>
                <View
                  style={[
                    styles.previewBox,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: hasHazard ? colors.danger : colors.border,
                    },
                  ]}>
                  <Text style={[styles.previewText, { color: colors.text }]}>
                    {smsBody}
                  </Text>
                </View>

                <TouchButton
                  label={loadingLocation ? 'Getting Location...' : 'Attach My Location'}
                  variant="secondary"
                  fullWidth
                  disabled={loadingLocation}
                  onPress={() => void handleFetchLocation()}
                />

                <TouchButton
                  label="Open Safety SMS Draft"
                  variant="primary"
                  fullWidth
                  style={styles.callButton}
                  disabled={loadingLocation}
                  onPress={() => void handleDraftSms()}
                />

                {feedback && (
                  <ThemedText type="smallBold" themeColor="accentText">
                    {feedback}
                  </ThemedText>
                )}
              </SurfaceCard>

              <SurfaceCard>
                <ThemedText type="heading">Family Contacts</ThemedText>
                <TextInput
                  value={nameInput}
                  onChangeText={setNameInput}
                  placeholder="Name (e.g. Mom, Dad)"
                  placeholderTextColor={colors.textSecondary}
                  accessibilityLabel="Family contact name"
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
                  value={phoneInput}
                  onChangeText={setPhoneInput}
                  placeholder="Phone number (e.g. +919876543210)"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="phone-pad"
                  accessibilityLabel="Family contact phone number"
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
                  label="Add Family Contact"
                  variant="secondary"
                  fullWidth
                  onPress={() => void handleAddContact()}
                />

                {contacts.length > 0 && (
                  <View style={styles.contactList}>
                    {contacts.map((contact) => (
                      <View
                        key={contact.id}
                        style={[
                          styles.contactRow,
                          { borderColor: colors.border },
                        ]}>
                        <View style={styles.contactMeta}>
                          <ThemedText type="label">{contact.name}</ThemedText>
                          <ThemedText type="small" themeColor="textSecondary">
                            {contact.phone}
                          </ThemedText>
                        </View>
                        <TouchButton
                          label="Remove"
                          variant="outline"
                          onPress={() => void handleRemoveContact(contact.id)}
                        />
                      </View>
                    ))}
                  </View>
                )}
              </SurfaceCard>

              <TouchButton
                label="Close"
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
  numberStack: {
    gap: Spacing.three,
  },
  numberRow: {
    gap: Spacing.one,
  },
  callButton: {
    minHeight: TouchTarget.comfortable,
  },
  previewBox: {
    borderRadius: Radius.md,
    borderWidth: 1.5,
    padding: Spacing.three,
  },
  previewText: {
    ...Typography.body,
  },
  input: {
    ...Typography.body,
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
  },
  contactList: {
    gap: Spacing.two,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    borderTopWidth: 1,
    paddingTop: Spacing.two,
  },
  contactMeta: {
    flex: 1,
    gap: Spacing.half,
  },
});
