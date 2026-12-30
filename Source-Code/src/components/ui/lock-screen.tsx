import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TouchButton } from '@/components/ui/touch-button';
import {
  MaxContentWidth,
  Radius,
  Spacing,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useAppLock } from '@/context/app-lock-context';
import { useTheme } from '@/hooks/use-theme';

const PIN_LENGTH = 4;
const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'del'],
];

export function LockScreen() {
  const colors = useTheme();
  const {
    hasPin,
    biometricsEnabled,
    biometricsAvailable,
    unlockWithPin,
    unlockWithBiometrics,
    enterEmergencyBypass,
  } = useAppLock();

  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const canUseBio = biometricsEnabled && biometricsAvailable;

  useEffect(() => {
    if (canUseBio) {
      void unlockWithBiometrics();
    }
  }, [canUseBio, unlockWithBiometrics]);

  const handleEmergencyAccess = () => {
    enterEmergencyBypass();
    router.replace('/');
  };

  const submitPin = async (candidate: string) => {
    setBusy(true);
    setError(null);
    const ok = await unlockWithPin(candidate);
    setBusy(false);
    if (!ok) {
      setPin('');
      setError('Incorrect PIN. Try again or open Emergency Mode.');
    }
  };

  const handleKeyPress = (key: string) => {
    if (busy) return;
    if (key === 'del') {
      setPin((prev) => prev.slice(0, -1));
      setError(null);
      return;
    }
    if (!key) return;
    if (pin.length >= PIN_LENGTH) return;
    const next = pin + key;
    setPin(next);
    setError(null);
    if (next.length === PIN_LENGTH) {
      void submitPin(next);
    }
  };

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.container}>
            <View style={styles.header}>
              <ThemedText type="title" style={styles.centered}>
                App Locked
              </ThemedText>
              <ThemedText type="default" themeColor="textSecondary" style={styles.centered}>
                {hasPin
                  ? 'Enter your 4-digit PIN to unlock.'
                  : 'Use your fingerprint to unlock.'}
              </ThemedText>
            </View>

            {/* Always unblocked emergency & safety access */}
            <TouchButton
              label="Emergency / Safety Mode"
              variant="danger"
              fullWidth
              style={styles.emergencyButton}
              onPress={handleEmergencyAccess}
            />

            {hasPin && (
              <View style={styles.pinSection}>
                <View
                  accessibilityLabel={`${pin.length} of ${PIN_LENGTH} PIN digits entered`}
                  style={styles.dotsRow}>
                  {Array.from({ length: PIN_LENGTH }).map((_, index) => {
                    const filled = index < pin.length;
                    return (
                      <View
                        key={index}
                        style={[
                          styles.dot,
                          {
                            borderColor: error ? colors.danger : colors.accent,
                            backgroundColor: filled
                              ? error
                                ? colors.danger
                                : colors.accent
                              : 'transparent',
                          },
                        ]}
                      />
                    );
                  })}
                </View>

                {error && (
                  <ThemedText
                    type="smallBold"
                    themeColor="danger"
                    style={styles.centered}>
                    {error}
                  </ThemedText>
                )}

                <View style={styles.keypad}>
                  {KEYPAD_ROWS.map((row, rowIndex) => (
                    <View key={rowIndex} style={styles.keypadRow}>
                      {row.map((key, colIndex) => {
                        if (!key) {
                          return <View key={`empty-${colIndex}`} style={styles.keySpacer} />;
                        }
                        const isDelete = key === 'del';
                        return (
                          <Pressable
                            key={key}
                            accessibilityRole="button"
                            accessibilityLabel={isDelete ? 'Delete digit' : `Digit ${key}`}
                            onPress={() => handleKeyPress(key)}
                            style={({ pressed }) => [
                              styles.keyButton,
                              {
                                backgroundColor: pressed
                                  ? colors.backgroundSelected
                                  : colors.surface,
                                borderColor: colors.border,
                              },
                            ]}>
                            <Text
                              style={[
                                styles.keyLabel,
                                { color: isDelete ? colors.textSecondary : colors.text },
                              ]}>
                              {isDelete ? 'Delete' : key}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ))}
                </View>
              </View>
            )}

            {canUseBio && (
              <TouchButton
                label="Unlock with Fingerprint"
                variant="secondary"
                fullWidth
                onPress={() => void unlockWithBiometrics()}
              />
            )}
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
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
  },
  container: {
    width: '100%',
    maxWidth: 420,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.two,
  },
  centered: {
    textAlign: 'center',
  },
  emergencyButton: {
    minHeight: TouchTarget.comfortable,
  },
  pinSection: {
    gap: Spacing.three,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.four,
    paddingVertical: Spacing.two,
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    borderWidth: 2,
  },
  keypad: {
    gap: Spacing.two,
  },
  keypadRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  keySpacer: {
    flex: 1,
    minHeight: TouchTarget.comfortable,
  },
  keyButton: {
    flex: 1,
    minHeight: TouchTarget.comfortable,
    minWidth: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyLabel: {
    ...Typography.heading,
    fontWeight: '700',
  },
});
