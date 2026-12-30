import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor, Typography } from '@/constants/theme';
import { useLanguage } from '@/context/language-context';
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
  const { fontMultiplier, language } = useLanguage();
  const defaultColor: ThemeColor =
    type === 'linkPrimary' || type === 'link' ? 'accentText' : 'text';

  const baseStyle = styles[type];
  const baseFontSize = baseStyle.fontSize ?? 18;
  const baseLineHeight = baseStyle.lineHeight ?? 28;
  const scriptLineBoost = language === 'ta' ? 1.15 : 1;

  return (
    <Text
      maxFontSizeMultiplier={1.8}
      style={[
        { color: theme[themeColor ?? 'text'] },
        baseStyle,
        {
          fontSize: Math.round(baseFontSize * fontMultiplier),
          lineHeight: Math.round(baseLineHeight * fontMultiplier * scriptLineBoost),
        },
        style,
      ]}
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
