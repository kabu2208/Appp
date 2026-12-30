import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DamageCaptureModal } from '@/components/ui/damage-capture-modal';
import { EmergencyHelpModal } from '@/components/ui/emergency-help-modal';
import { LanguageSwitcherCard } from '@/components/ui/language-switcher-card';
import { ModeToggle, type AppMode } from '@/components/ui/mode-toggle';
import { RecoveryRingCard } from '@/components/ui/recovery-ring-card';
import { SafetyCheckModal } from '@/components/ui/safety-check-modal';
import { SurfaceCard } from '@/components/ui/surface-card';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import { TouchButton } from '@/components/ui/touch-button';
import { VoiceNotesCard } from '@/components/ui/voice-notes-card';
import {
  BottomTabInset,
  MaxContentWidth,
  Radius,
  Spacing,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useAppLock } from '@/context/app-lock-context';
import { useLanguage } from '@/context/language-context';
import { useSafety } from '@/context/safety-context';
import { damagesRepository, type Damage } from '@/db';
import { useTheme, useThemeMode } from '@/hooks/use-theme';
import { Text } from 'react-native';

export default function HomeScreen() {
  const colors = useTheme();
  const { mode, preference, toggleMode } = useThemeMode();
  const { t } = useLanguage();
  const { emergencyBypass, enterEmergencyBypass, exitEmergencyBypass, isEnabled, lockApp } =
    useAppLock();
  const { isCaptureBlocked, flaggedHazards } = useSafety();
  const [appMode, setAppMode] = useState<AppMode>(emergencyBypass ? 'crisis' : 'calm');
  const [showSafetyCheck, setShowSafetyCheck] = useState(false);
  const [showEmergencyHelp, setShowEmergencyHelp] = useState(false);
  const [showDamageCapture, setShowDamageCapture] = useState(false);
  const [damages, setDamages] = useState<Damage[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void damagesRepository
        .list()
        .then((rows) => {
          if (active) setDamages(rows);
        })
        .catch(() => {
          // Ignore if DB unavailable on web
        });
      return () => {
        active = false;
      };
    }, [])
  );

  useEffect(() => {
    if (emergencyBypass) {
      setAppMode('crisis');
    }
  }, [emergencyBypass]);

  const handleModeChange = (next: AppMode) => {
    setAppMode(next);
    if (next === 'crisis') {
      // Never allow the optional app lock to interrupt Crisis/Emergency mode.
      enterEmergencyBypass();
    } else if (emergencyBypass) {
      exitEmergencyBypass();
      if (isEnabled) {
        lockApp();
      }
    }
  };

  const handleCrisisAction = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      // Keep web feedback immediate without blocking native dialogs
      console.log(`[Crisis Action] ${title}: ${message}`);
    }
    Alert.alert(title, message);
  };

  if (appMode === 'crisis') {
    return (
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View
            style={[
              styles.crisisContainer,
              Platform.OS === 'web' && styles.webTopPadding,
            ]}>
            <View style={styles.container}>
              <ModeToggle value={appMode} onChange={handleModeChange} />

              <View style={styles.crisisActions}>
                {isCaptureBlocked && (
                  <View
                    accessibilityRole="alert"
                    style={[
                      styles.hazardBanner,
                      {
                        backgroundColor: colors.danger,
                      },
                    ]}>
                    <Text style={[styles.hazardBannerTitle, { color: colors.onAccent }]}>
                      {t.doNotEnter}
                    </Text>
                    <Text style={[styles.hazardBannerBody, { color: colors.onAccent }]}>
                      Capture blocked due to: {flaggedHazards.join(', ')}.
                    </Text>
                  </View>
                )}

                <TouchButton
                  label={t.amISafe}
                  variant="primary"
                  fullWidth
                  style={styles.crisisButton}
                  onPress={() => setShowSafetyCheck(true)}
                />

                <TouchButton
                  label={isCaptureBlocked ? t.captureDamageBlocked : t.captureDamage}
                  variant="secondary"
                  fullWidth
                  disabled={isCaptureBlocked}
                  style={styles.crisisButton}
                  onPress={() => setShowDamageCapture(true)}
                />

                <TouchButton
                  label={t.callHelp}
                  variant="danger"
                  fullWidth
                  style={styles.crisisButton}
                  onPress={() => setShowEmergencyHelp(true)}
                />
              </View>
            </View>
          </View>
        </SafeAreaView>

        <SafetyCheckModal
          visible={showSafetyCheck}
          onClose={() => setShowSafetyCheck(false)}
          onCallHelp={() => {
            setShowSafetyCheck(false);
            setShowEmergencyHelp(true);
          }}
        />

        <EmergencyHelpModal
          visible={showEmergencyHelp}
          onClose={() => setShowEmergencyHelp(false)}
        />

        <DamageCaptureModal
          visible={showDamageCapture}
          onClose={() => setShowDamageCapture(false)}
        />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            Platform.OS === 'web' && styles.webTopPadding,
          ]}>
          <View style={styles.container}>
            <ModeToggle value={appMode} onChange={handleModeChange} />

            <View style={styles.hero}>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: colors.accentSubtle, borderColor: colors.accent },
                ]}>
                <ThemedText type="smallBold" themeColor="accentText">
                  Expo Router • SDK 58
                </ThemedText>
              </View>

              <ThemedText type="display">{t.heroTitle}</ThemedText>
              <ThemedText type="default" themeColor="textSecondary">
                {t.heroSubtitle}
              </ThemedText>
            </View>

            <LanguageSwitcherCard />

            <SurfaceCard>
              <ThemedText type="heading">{t.appearance}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Active mode: {mode === 'dark' ? 'Dark' : 'Light'} (preference: {preference})
              </ThemedText>
              <ThemeSwitcher />
              <TouchButton
                label={mode === 'dark' ? t.switchToLight : t.switchToDark}
                variant="secondary"
                fullWidth
                onPress={toggleMode}
              />
            </SurfaceCard>

            <RecoveryRingCard damages={damages} />

            <VoiceNotesCard />

            <SurfaceCard>
              <ThemedText type="heading">Design Highlights</ThemedText>
              <View style={styles.featureList}>
                <View style={styles.featureRow}>
                  <ThemedText type="label">Touch Targets</ThemedText>
                  <ThemedText type="smallBold" themeColor="accentText">
                    {TouchTarget.min}px min
                  </ThemedText>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.featureRow}>
                  <ThemedText type="label">Body Text</ThemedText>
                  <ThemedText type="smallBold" themeColor="accentText">
                    18px / 28px
                  </ThemedText>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.featureRow}>
                  <ThemedText type="label">Primary Accent</ThemedText>
                  <ThemedText type="code" themeColor="accentText">
                    {colors.accent}
                  </ThemedText>
                </View>
              </View>

              <TouchButton
                label="Open Theme Tokens"
                variant="primary"
                fullWidth
                onPress={() => router.push('/explore')}
              />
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
  crisisContainer: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.five,
    alignItems: 'center',
  },
  crisisActions: {
    gap: Spacing.four,
    marginTop: Spacing.four,
  },
  crisisButton: {
    minHeight: TouchTarget.comfortable + Spacing.two,
  },
  hazardBanner: {
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.one,
  },
  hazardBannerTitle: {
    ...Typography.title,
    fontWeight: '800',
  },
  hazardBannerBody: {
    ...Typography.body,
    fontWeight: '500',
  },
  webTopPadding: {
    paddingTop: TouchTarget.min + Spacing.five,
  },
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  hero: {
    gap: Spacing.three,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  featureList: {
    gap: Spacing.three,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  divider: {
    height: 1,
  },
});
