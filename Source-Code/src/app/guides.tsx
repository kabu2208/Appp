import React from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { OfflineGuidesSection } from '@/components/ui/offline-guides';
import {
  BottomTabInset,
  MaxContentWidth,
  Spacing,
  TouchTarget,
} from '@/constants/theme';
import { useLanguage } from '@/context/language-context';

export default function GuidesScreen() {
  const { t } = useLanguage();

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
              <ThemedText type="title">{t.guidesTitle}</ThemedText>
              <ThemedText type="default" themeColor="textSecondary">
                {t.guidesSubtitle}
              </ThemedText>
            </View>

            <OfflineGuidesSection />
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
});
