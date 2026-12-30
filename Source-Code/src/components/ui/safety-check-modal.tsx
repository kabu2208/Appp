import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { SurfaceCard } from '@/components/ui/surface-card';
import { TouchButton } from '@/components/ui/touch-button';
import {
  MaxContentWidth,
  Radius,
  Spacing,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { HAZARD_QUESTIONS, useSafety } from '@/context/safety-context';
import { useLanguage } from '@/context/language-context';
import { useTheme } from '@/hooks/use-theme';

type SafetyCheckModalProps = {
  visible: boolean;
  onClose: () => void;
  onCallHelp: () => void;
};

export function SafetyCheckModal({
  visible,
  onClose,
  onCallHelp,
}: SafetyCheckModalProps) {
  const colors = useTheme();
  const { t } = useLanguage();
  const {
    answers,
    hasHazard,
    allAnswered,
    flaggedHazards,
    setAnswer,
    resetCheck,
  } = useSafety();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}>
      <ThemedView style={styles.screen}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.container}>
              <View style={styles.header}>
                <ThemedText type="title">{t.safetyCheckTitle}</ThemedText>
                <ThemedText type="default" themeColor="textSecondary">
                  {t.safetyCheckSubtitle}
                </ThemedText>
              </View>

              {hasHazard && (
                <View
                  accessibilityRole="alert"
                  style={[
                    styles.alertBanner,
                    {
                      backgroundColor: colors.danger,
                      borderColor: colors.danger,
                    },
                  ]}>
                  <Text style={[styles.alertTitle, { color: colors.onAccent }]}>
                    {t.doNotEnter}
                  </Text>
                  <Text style={[styles.alertBody, { color: colors.onAccent }]}>
                    Hazard detected: {flaggedHazards.join(', ')}. Damage capture is
                    blocked. Move to a safe distance and call help.
                  </Text>
                </View>
              )}

              {!hasHazard && allAnswered && (
                <View
                  accessibilityRole="alert"
                  style={[
                    styles.alertBanner,
                    {
                      backgroundColor: colors.accentSubtle,
                      borderColor: colors.success,
                    },
                  ]}>
                  <Text style={[styles.alertTitle, { color: colors.success }]}>
                    Clear to Proceed
                  </Text>
                  <Text style={[styles.alertBody, { color: colors.text }]}>
                    No hazards reported. Stay alert while capturing damage.
                  </Text>
                </View>
              )}

              <View style={styles.questionList}>
                {HAZARD_QUESTIONS.map((item) => {
                  const answer = answers[item.key];
                  const isYes = answer === true;
                  const isNo = answer === false;

                  return (
                    <SurfaceCard key={item.key}>
                      <View style={styles.questionHeader}>
                        <ThemedText type="heading">{item.label}</ThemedText>
                        <ThemedText type="small" themeColor="textSecondary">
                          {item.detail}
                        </ThemedText>
                      </View>

                      <View
                        accessibilityRole="radiogroup"
                        accessibilityLabel={item.label}
                        style={styles.choiceRow}>
                        <Pressable
                          accessibilityRole="radio"
                          accessibilityLabel={`${item.label} Yes`}
                          accessibilityState={{ checked: isYes }}
                          onPress={() => setAnswer(item.key, true)}
                          style={({ pressed }) => [
                            styles.choiceButton,
                            {
                              backgroundColor: isYes
                                ? colors.danger
                                : pressed
                                  ? colors.backgroundSelected
                                  : colors.surfaceElevated,
                              borderColor: isYes ? colors.danger : colors.border,
                            },
                          ]}>
                          <Text
                            style={[
                              styles.choiceLabel,
                              { color: isYes ? colors.onAccent : colors.text },
                            ]}>
                            Yes
                          </Text>
                        </Pressable>

                        <Pressable
                          accessibilityRole="radio"
                          accessibilityLabel={`${item.label} No`}
                          accessibilityState={{ checked: isNo }}
                          onPress={() => setAnswer(item.key, false)}
                          style={({ pressed }) => [
                            styles.choiceButton,
                            {
                              backgroundColor: isNo
                                ? colors.accent
                                : pressed
                                  ? colors.backgroundSelected
                                  : colors.surfaceElevated,
                              borderColor: isNo ? colors.accent : colors.border,
                            },
                          ]}>
                          <Text
                            style={[
                              styles.choiceLabel,
                              { color: isNo ? colors.onAccent : colors.text },
                            ]}>
                            No
                          </Text>
                        </Pressable>
                      </View>
                    </SurfaceCard>
                  );
                })}
              </View>

              <View style={styles.footerActions}>
                {hasHazard && (
                  <TouchButton
                    label="Call Help"
                    variant="danger"
                    fullWidth
                    style={styles.tallButton}
                    onPress={onCallHelp}
                  />
                )}
                <TouchButton
                  label="Reset Check"
                  variant="outline"
                  fullWidth
                  onPress={resetCheck}
                />
                <TouchButton
                  label={hasHazard ? 'Back to Crisis Mode' : 'Done'}
                  variant={hasHazard ? 'secondary' : 'primary'}
                  fullWidth
                  onPress={onClose}
                />
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </ThemedView>
    </Modal>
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
    paddingVertical: Spacing.four,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.two,
  },
  alertBanner: {
    borderRadius: Radius.lg,
    borderWidth: 2,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  alertTitle: {
    ...Typography.title,
    fontWeight: '800',
  },
  alertBody: {
    ...Typography.body,
    fontWeight: '500',
  },
  questionList: {
    gap: Spacing.three,
  },
  questionHeader: {
    gap: Spacing.one,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  choiceButton: {
    flex: 1,
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  choiceLabel: {
    ...Typography.label,
    fontWeight: '700',
  },
  footerActions: {
    gap: Spacing.three,
    paddingTop: Spacing.two,
  },
  tallButton: {
    minHeight: TouchTarget.comfortable,
  },
});
