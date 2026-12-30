import React from 'react';
import { Pressable, StyleSheet, Text, type PressableProps, type ViewStyle } from 'react-native';

import { Radius, Spacing, TouchTarget, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/language-context';
import { useTheme } from '@/hooks/use-theme';

export type TouchButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';

export type TouchButtonProps = Omit<PressableProps, 'style'> & {
  label: string;
  variant?: TouchButtonVariant;
  fullWidth?: boolean;
  style?: ViewStyle;
};

export function TouchButton({
  label,
  variant = 'primary',
  fullWidth = false,
  disabled,
  style,
  ...rest
}: TouchButtonProps) {
  const colors = useTheme();
  const { fontMultiplier } = useLanguage();

  const backgroundFor = (pressed: boolean) => {
    if (variant === 'primary') {
      return pressed ? colors.accentStrong : colors.accent;
    }
    if (variant === 'secondary') {
      return pressed ? colors.backgroundSelected : colors.accentSubtle;
    }
    if (variant === 'danger') {
      return pressed ? colors.surfaceElevated : colors.danger;
    }
    return pressed ? colors.backgroundSelected : 'transparent';
  };

  const textColorFor = () => {
    if (variant === 'primary' || variant === 'danger') {
      return colors.onAccent;
    }
    if (variant === 'secondary') {
      return colors.accentText;
    }
    return colors.text;
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.fullWidth,
        {
          backgroundColor: backgroundFor(pressed),
          borderColor: variant === 'outline' ? colors.border : 'transparent',
          borderWidth: variant === 'outline' ? 1.5 : 0,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
      {...rest}>
      <Text
        style={[
          styles.label,
          {
            color: textColorFor(),
            fontSize: Math.round(Typography.label.fontSize * fontMultiplier),
            lineHeight: Math.round(Typography.label.lineHeight * fontMultiplier),
          },
        ]}
        maxFontSizeMultiplier={1.8}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    ...Typography.label,
    textAlign: 'center',
  },
});
