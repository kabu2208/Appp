import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  Radius,
  Spacing,
  TouchTarget,
  Typography,
  type ThemePreference,
} from '@/constants/theme';
import { useTheme, useThemeMode } from '@/hooks/use-theme';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function ThemeSwitcher() {
  const colors = useTheme();
  const { preference, setPreference } = useThemeMode();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Color theme mode"
      style={[
        styles.track,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.border,
        },
      ]}>
      {OPTIONS.map((option) => {
        const selected = preference === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={`${option.label} theme`}
            accessibilityState={{ checked: selected }}
            onPress={() => setPreference(option.value)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: selected
                  ? colors.accent
                  : pressed
                    ? colors.backgroundSelected
                    : 'transparent',
              },
            ]}>
            <Text
              style={[
                styles.label,
                { color: selected ? colors.onAccent : colors.text },
              ]}
              maxFontSizeMultiplier={1.4}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.one,
    gap: Spacing.one,
  },
  option: {
    flex: 1,
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  label: {
    ...Typography.label,
  },
});
