import React, { useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DemoModeCard } from '@/components/ui/demo-mode-card';
import { LanguageSwitcherCard } from '@/components/ui/language-switcher-card';
import { SecuritySettingsCard } from '@/components/ui/security-settings-card';
import { SurfaceCard } from '@/components/ui/surface-card';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import { TouchButton } from '@/components/ui/touch-button';
import {
  BottomTabInset,
  MaxContentWidth,
  Radius,
  Spacing,
  TouchTarget,
} from '@/constants/theme';
import { useLanguage } from '@/context/language-context';
import { useTheme, useThemeMode } from '@/hooks/use-theme';

export default function ThemeScreen() {
  const colors = useTheme();
  const { mode } = useThemeMode();
  const { t } = useLanguage();
  const [tapCount, setTapCount] = useState(0);

  const swatches: { label: string; value: string }[] = [
    { label: 'Background (Deep Slate)', value: colors.background },
    { label: 'Surface', value: colors.surface },
    { label: 'Elevated Surface', value: colors.surfaceElevated },
    { label: 'Signal Dark Blue', value: colors.accent },
    { label: 'Accent Subtle', value: colors.accentSubtle },
    { label: 'Border', value: colors.border },
  ];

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
              <ThemedText type="title">{t.themeTitle}</ThemedText>
              <ThemedText type="default" themeColor="textSecondary">
                {t.themeSubtitle}
              </ThemedText>
            </View>

            <LanguageSwitcherCard />

            <SurfaceCard>
              <ThemedText type="heading">{t.modeSelection}</ThemedText>
              <ThemeSwitcher />
            </SurfaceCard>

            <SecuritySettingsCard />

            <DemoModeCard />

            <SurfaceCard>
              <ThemedText type="heading">Color Tokens</ThemedText>
              <View style={styles.swatchList}>
                {swatches.map((swatch) => (
                  <View key={swatch.label} style={styles.swatchRow}>
                    <View
                      style={[
                        styles.swatchBox,
                        {
                          backgroundColor: swatch.value,
                          borderColor: colors.border,
                        },
                      ]}
                    />
                    <View style={styles.swatchMeta}>
                      <ThemedText type="label">{swatch.label}</ThemedText>
                      <ThemedText type="code" themeColor="textSecondary">
                        {swatch.value}
                      </ThemedText>
                    </View>
                  </View>
                ))}
              </View>
            </SurfaceCard>

            <SurfaceCard>
              <ThemedText type="heading">56px Touch Target Demo</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Taps recorded: {tapCount}
              </ThemedText>
              <View style={styles.buttonStack}>
                <TouchButton
                  label="Primary Signal Action"
                  variant="primary"
                  fullWidth
                  onPress={() => setTapCount((n) => n + 1)}
                />
                <TouchButton
                  label="Secondary Slate Action"
                  variant="secondary"
                  fullWidth
                  onPress={() => setTapCount((n) => n + 1)}
                />
                <TouchButton
                  label="Outline Action"
                  variant="outline"
                  fullWidth
                  onPress={() => setTapCount(0)}
                />
              </View>
            </SurfaceCard>

            <SurfaceCard>
              <ThemedText type="heading">Large Text Scale</ThemedText>
              <ThemedText type="display">Display 36px</ThemedText>
              <ThemedText type="title">Title 30px</ThemedText>
              <ThemedText type="subtitle">Subtitle 24px</ThemedText>
              <ThemedText type="heading">Heading 21px</ThemedText>
              <ThemedText type="default">Body 18px — clear, readable copy.</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Small 16px — secondary helper text.
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Caption 15px — metadata and labels.
              </ThemedText>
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
  swatchList: {
    gap: Spacing.three,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  swatchBox: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  swatchMeta: {
    flex: 1,
    gap: Spacing.half,
  },
  buttonStack: {
    gap: Spacing.three,
  },
});
