import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Radius, Spacing, TouchTarget, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/language-context';
import { useTheme } from '@/hooks/use-theme';
import type { AppLanguage, FontScaleMode } from '@/i18n/translations';

const LANG_OPTIONS: { value: AppLanguage; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ta', label: 'தமிழ் (Tamil)' },
];

export function LanguageSwitcherCard() {
  const colors = useTheme();
  const { language, fontScaleMode, fontMultiplier, t, setLanguage, setFontScaleMode } =
    useLanguage();

  const fontOptions: { value: FontScaleMode; label: string }[] = [
    { value: 'large', label: t.fontLarge },
    { value: 'extraLarge', label: t.fontExtraLarge },
  ];

  return (
    <SurfaceCard>
      <ThemedText type="heading">{t.languageHeading}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {t.languageDesc}
      </ThemedText>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Language"
        style={styles.row}>
        {LANG_OPTIONS.map((option) => {
          const selected = language === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setLanguage(option.value)}
              style={[
                styles.option,
                {
                  backgroundColor: selected
                    ? colors.accent
                    : colors.surfaceElevated,
                  borderColor: selected ? colors.accent : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.optionLabel,
                  {
                    color: selected ? colors.onAccent : colors.text,
                    fontSize: Typography.label.fontSize * fontMultiplier,
                  },
                ]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ThemedText type="smallBold">{t.fontSizeLabel}</ThemedText>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t.fontSizeLabel}
        style={styles.row}>
        {fontOptions.map((option) => {
          const selected = fontScaleMode === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setFontScaleMode(option.value)}
              style={[
                styles.option,
                {
                  backgroundColor: selected
                    ? colors.accent
                    : colors.surfaceElevated,
                  borderColor: selected ? colors.accent : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.optionLabel,
                  {
                    color: selected ? colors.onAccent : colors.text,
                    fontSize: Typography.smallBold.fontSize * fontMultiplier,
                  },
                ]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  option: {
    flex: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  optionLabel: {
    fontWeight: '700',
    textAlign: 'center',
  },
});
