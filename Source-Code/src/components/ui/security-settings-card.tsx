import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SurfaceCard } from '@/components/ui/surface-card';
import { TouchButton } from '@/components/ui/touch-button';
import { Radius, Spacing, TouchTarget, Typography } from '@/constants/theme';
import { useAppLock } from '@/context/app-lock-context';
import { useTheme } from '@/hooks/use-theme';

export function SecuritySettingsCard() {
  const colors = useTheme();
  const {
    isEnabled,
    hasPin,
    biometricsEnabled,
    biometricsAvailable,
    setPin,
    removePin,
    setBiometricsEnabled,
    lockApp,
  } = useAppLock();

  const [pinInput, setPinInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSavePin = async () => {
    const cleaned = pinInput.trim();
    if (!/^\d{4}$/.test(cleaned)) {
      setFeedback('Enter exactly 4 digits to set your PIN.');
      return;
    }
    await setPin(cleaned);
    setPinInput('');
    setFeedback('4-digit PIN saved. Safety & emergency screens stay unblocked.');
  };

  const handleRemovePin = async () => {
    await removePin();
    setFeedback('PIN lock removed.');
  };

  const handleToggleBiometrics = async () => {
    const next = !biometricsEnabled;
    const ok = await setBiometricsEnabled(next);
    if (!ok && next) {
      setFeedback('Fingerprint authentication was cancelled or unavailable.');
      return;
    }
    setFeedback(next ? 'Fingerprint unlock enabled.' : 'Fingerprint unlock disabled.');
  };

  return (
    <SurfaceCard>
      <ThemedText type="heading">Optional App Lock</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Optional PIN or fingerprint lock. Safety and emergency screens are never blocked.
      </ThemedText>

      <View style={styles.statusRow}>
        <ThemedText type="label">Lock Status</ThemedText>
        <ThemedText type="smallBold" themeColor={isEnabled ? 'accentText' : 'textSecondary'}>
          {isEnabled ? 'Enabled' : 'Off (optional)'}
        </ThemedText>
      </View>

      <TextInput
        value={pinInput}
        onChangeText={(text) => {
          setPinInput(text.replace(/[^0-9]/g, '').slice(0, 4));
          setFeedback(null);
        }}
        placeholder={hasPin ? 'New 4-digit PIN' : 'Enter 4-digit PIN'}
        placeholderTextColor={colors.textSecondary}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={4}
        accessibilityLabel="4-digit PIN input"
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.surfaceElevated,
            borderColor: colors.border,
          },
        ]}
      />

      <View style={styles.buttonStack}>
        <TouchButton
          label={hasPin ? 'Update 4-Digit PIN' : 'Enable 4-Digit PIN'}
          variant="primary"
          fullWidth
          onPress={() => void handleSavePin()}
        />

        {hasPin && (
          <TouchButton
            label="Remove PIN"
            variant="outline"
            fullWidth
            onPress={() => void handleRemovePin()}
          />
        )}

        {biometricsAvailable ? (
          <TouchButton
            label={
              biometricsEnabled
                ? 'Disable Fingerprint Unlock'
                : 'Enable Fingerprint Unlock'
            }
            variant="secondary"
            fullWidth
            onPress={() => void handleToggleBiometrics()}
          />
        ) : (
          <ThemedText type="caption" themeColor="textSecondary">
            Fingerprint unlock is available on devices with enrolled biometrics.
          </ThemedText>
        )}

        {isEnabled && (
          <TouchButton
            label="Lock App Now"
            variant="outline"
            fullWidth
            onPress={lockApp}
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
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  input: {
    ...Typography.heading,
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    letterSpacing: 6,
    textAlign: 'center',
  },
  buttonStack: {
    gap: Spacing.two,
  },
});
