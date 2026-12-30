import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, TouchTarget, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/language-context';
import { useTheme } from '@/hooks/use-theme';

export type AppMode = 'calm' | 'crisis';

type ModeToggleProps = {
  value: AppMode;
  onChange: (next: AppMode) => void;
};

export function ModeToggle({ value, onChange }: ModeToggleProps) {
  const colors = useTheme();
  const { t, fontMultiplier } = useLanguage();

  const options: { value: AppMode; label: string }[] = [
    { value: 'calm', label: t.calmMode },
    { value: 'crisis', label: t.crisisMode },
  ];

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Home screen mode"
      style={[
        styles.track,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: value === 'crisis' ? colors.danger : colors.border,
        },
      ]}>
      {options.map((option) => {
        const selected = value === option.value;
        const activeBg = option.value === 'crisis' ? colors.danger : colors.accent;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={`${option.label} mode`}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: selected
                  ? activeBg
                  : pressed
                    ? colors.backgroundSelected
                    : 'transparent',
              },
            ]}>
            <Text
              style={[
                styles.label,
                {
                  color: selected ? colors.onAccent : colors.text,
                  fontSize: Math.round(Typography.label.fontSize * fontMultiplier),
                },
              ]}
              maxFontSizeMultiplier={1.6}>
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
    borderWidth: 1.5,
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
    paddingHorizontal: Spacing.three,
  },
  label: {
    ...Typography.label,
    fontWeight: '700',
  },
});
