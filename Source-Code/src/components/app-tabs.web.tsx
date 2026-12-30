import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  type TabTriggerSlotProps,
  type TabListProps,
} from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  MaxContentWidth,
  Radius,
  Spacing,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useLanguage } from '@/context/language-context';
import { useTheme } from '@/hooks/use-theme';

export default function AppTabs() {
  const { t } = useLanguage();

  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton>{t.tabHome}</TabButton>
          </TabTrigger>
          <TabTrigger name="summary" href="/summary" asChild>
            <TabButton>{t.tabSummary}</TabButton>
          </TabTrigger>
          <TabTrigger name="house-map" href="/house-map" asChild>
            <TabButton>{t.tabMap}</TabButton>
          </TabTrigger>
          <TabTrigger name="go-bag" href="/go-bag" asChild>
            <TabButton>{t.tabGoBag}</TabButton>
          </TabTrigger>
          <TabTrigger name="ledger" href="/ledger" asChild>
            <TabButton>{t.tabLedger}</TabButton>
          </TabTrigger>
          <TabTrigger name="guides" href="/guides" asChild>
            <TabButton>{t.tabGuides}</TabButton>
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton>{t.tabTheme}</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'>;

export function TabButton({ children, isFocused, ...props }: TabButtonProps) {
  const colors = useTheme();

  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      style={({ pressed }) => [
        styles.tabButton,
        {
          backgroundColor: isFocused
            ? colors.accent
            : pressed
              ? colors.backgroundSelected
              : 'transparent',
        },
      ]}>
      <Text
        style={[
          styles.tabLabel,
          { color: isFocused ? colors.onAccent : colors.text },
        ]}>
        {children}
      </Text>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const colors = useTheme();

  return (
    <View
      {...props}
      style={[
        styles.tabListContainer,
        {
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
        },
      ]}>
      <View style={styles.innerContainer}>
        <Text style={[styles.brandText, { color: colors.text }]}>Slate Signal</Text>
        <View style={styles.navGroup}>{props.children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderBottomWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  brandText: {
    ...Typography.heading,
    fontWeight: '700',
  },
  navGroup: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  tabButton: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    ...Typography.label,
  },
});
