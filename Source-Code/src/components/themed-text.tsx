import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?:
    | 'display'
    | 'default'
    | 'title'
    | 'subtitle'
    | 'heading'
    | 'label'
    | 'small'
    | 'smallBold'
    | 'caption'
    | 'link'
    | 'linkPrimary'
    | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const defaultColor: ThemeColor =
    type === 'linkPrimary' || type === 'link' ? 'accentText' : 'text';

  return (
    <Text
      style={[{ color: theme[themeColor ?? defaultColor] }, styles[type], style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  display: Typography.display,
  title: Typography.title,
  subtitle: Typography.subtitle,
  heading: Typography.heading,
  default: Typography.body,
  label: Typography.label,
  small: Typography.small,
  smallBold: Typography.smallBold,
  caption: Typography.caption,
  link: {
    ...Typography.label,
    textDecorationLine: 'underline',
  },
  linkPrimary: {
    ...Typography.label,
    fontWeight: '700',
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: '700' }) ?? '600',
    fontSize: 15,
    lineHeight: 22,
  },
});
