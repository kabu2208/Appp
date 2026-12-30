import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import React, { useRef, useState } from 'react';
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
import { photosRepository } from '@/db';
import { useTheme } from '@/hooks/use-theme';
import {
  computePhotoSha256,
  getOptionalPhotoLocation,
} from '@/lib/photo-fingerprint';

export type ShotType = 'wide' | 'closeup' | 'scale';

type ShotStep = {
  id: ShotType;
  stepNumber: number;
  title: string;
  instruction: string;
};

const SHOT_STEPS: readonly ShotStep[] = [
  {
    id: 'wide',
    stepNumber: 1,
    title: 'Wide Shot',
    instruction: 'Step back and frame the entire room or area to show where the damage is.',
  },
  {
    id: 'closeup',
    stepNumber: 2,
    title: 'Close-Up Shot',
    instruction: 'Move closer and focus directly on the damage so cracks or leaks are clear.',
  },
  {
    id: 'scale',
    stepNumber: 3,
    title: 'Close-Up with Scale Object',
    instruction:
      'Place a coin, key, pen, or ruler next to the damage so its size can be measured.',
  },
];

type CapturedShot = {
  uri: string;
  takenAt: string;
  location: string | null;
  sha256: string;
};

type CapturedShots = Partial<Record<ShotType, CapturedShot>>;

type DamageCaptureModalProps = {
  visible: boolean;
  onClose: () => void;
};

export function DamageCaptureModal({ visible, onClose }: DamageCaptureModalProps) {
  const colors = useTheme();
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();

  const [activeIndex, setActiveIndex] = useState(0);
  const [shots, setShots] = useState<CapturedShots>({});
  const [firstShotOverlays, setFirstShotOverlays] = useState<Partial<Record<ShotType, string>>>({});
  const [showOverlay, setShowOverlay] = useState(true);
  const [includeLocation, setIncludeLocation] = useState(true);
  const [capturing, setCapturing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const currentStep = SHOT_STEPS[activeIndex] ?? SHOT_STEPS[0];
  const allCaptured = SHOT_STEPS.every((s) => Boolean(shots[s.id]));
  const currentShot = shots[currentStep.id];
  const currentOverlayUri = firstShotOverlays[currentStep.id];

  const handleTakeShot = async () => {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    setFeedback(null);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.75,
      });

      if (photo?.uri) {
        const takenAt = new Date().toISOString();
        const [sha256, location] = await Promise.all([
          computePhotoSha256(photo.uri, takenAt),
          getOptionalPhotoLocation(includeLocation),
        ]);

        const captured: CapturedShot = {
          uri: photo.uri,
          takenAt,
          location,
          sha256,
        };

        setShots((prev) => ({ ...prev, [currentStep.id]: captured }));
        setFirstShotOverlays((prev) =>
          prev[currentStep.id] ? prev : { ...prev, [currentStep.id]: photo.uri }
        );

        try {
          await photosRepository.create({
            uri: photo.uri,
            caption: `${currentStep.title}: ${currentStep.instruction}`,
            takenAt,
            location,
            sha256,
          });
        } catch {
          setFeedback(
            'Photo captured, but saving metadata to local database failed. Export backup or retry.'
          );
        }

        const nextEmptyIndex = SHOT_STEPS.findIndex(
          (step, idx) => idx > activeIndex && !shots[step.id]
        );
        if (nextEmptyIndex !== -1) {
          setActiveIndex(nextEmptyIndex);
        }
      }
    } catch {
      setFeedback('Could not capture photo. Check camera access and try again.');
    } finally {
      setCapturing(false);
    }
  };

  const handleRetake = (shotId: ShotType) => {
    const existing = shots[shotId];
    if (existing) {
      setFirstShotOverlays((prev) =>
        prev[shotId] ? prev : { ...prev, [shotId]: existing.uri }
      );
    }
    setShots((prev) => {
      const next = { ...prev };
      delete next[shotId];
      return next;
    });
    const idx = SHOT_STEPS.findIndex((s) => s.id === shotId);
    if (idx !== -1) {
      setActiveIndex(idx);
    }
    setShowOverlay(true);
    setFeedback(null);
  };

  const handleResetAll = () => {
    setShots({});
    setFirstShotOverlays({});
    setActiveIndex(0);
    setFeedback(null);
  };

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
                <ThemedText type="title">Guided 3-Shot Capture</ThemedText>
                <ThemedText type="default" themeColor="textSecondary">
                  Take 3 photos: Wide, Close-Up, and Close-Up with scale. Each photo is
                  saved with date/time, optional location, and a SHA-256 fingerprint.
                </ThemedText>
              </View>

              <TouchButton
                label={
                  includeLocation
                    ? 'Optional GPS Location: ON'
                    : 'Optional GPS Location: OFF'
                }
                variant={includeLocation ? 'secondary' : 'outline'}
                fullWidth
                onPress={() => setIncludeLocation((prev) => !prev)}
              />

              <View
                accessibilityRole="tablist"
                accessibilityLabel="Guided photo steps"
                style={styles.stepTabs}>
                {SHOT_STEPS.map((step, index) => {
                  const selected = index === activeIndex;
                  const done = Boolean(shots[step.id]);
                  return (
                    <Pressable
                      key={step.id}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      onPress={() => setActiveIndex(index)}
                      style={[
                        styles.stepTab,
                        {
                          backgroundColor: selected
                            ? colors.accent
                            : done
                              ? colors.accentSubtle
                              : colors.surface,
                          borderColor: selected
                            ? colors.accent
                            : done
                              ? colors.success
                              : colors.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.stepTabLabel,
                          {
                            color: selected
                              ? colors.onAccent
                              : done
                                ? colors.accentText
                                : colors.text,
                          },
                        ]}>
                        {step.stepNumber}. {done ? '✓ ' : ''}
                        {step.id === 'wide'
                          ? 'Wide'
                          : step.id === 'closeup'
                            ? 'Close-Up'
                            : 'Scale'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <SurfaceCard>
                <ThemedText type="heading">
                  Step {currentStep.stepNumber} of 3: {currentStep.title}
                </ThemedText>
                <ThemedText type="default" themeColor="textSecondary">
                  {currentStep.instruction}
                </ThemedText>

                {!permission ? (
                  <ThemedText type="default" themeColor="textSecondary">
                    Checking camera permission...
                  </ThemedText>
                ) : !permission.granted ? (
                  <View style={styles.permissionBox}>
                    <ThemedText type="default" themeColor="textSecondary">
                      Camera permission is needed to take guided damage photos.
                    </ThemedText>
                    <TouchButton
                      label="Allow Camera Access"
                      variant="primary"
                      fullWidth
                      onPress={() => void requestPermission()}
                    />
                  </View>
                ) : currentShot ? (
                  <View style={styles.previewBox}>
                    <Image
                      source={{ uri: currentShot.uri }}
                      style={styles.previewImage}
                      contentFit="cover"
                    />
                    <View
                      style={[
                        styles.metaBox,
                        {
                          backgroundColor: colors.surfaceElevated,
                          borderColor: colors.border,
                        },
                      ]}>
                      <ThemedText type="caption" themeColor="textSecondary">
                        Time: {currentShot.takenAt}
                      </ThemedText>
                      <ThemedText type="caption" themeColor="textSecondary">
                        Location: {currentShot.location ?? 'Not attached'}
                      </ThemedText>
                      <ThemedText type="code" themeColor="accentText">
                        SHA-256: {currentShot.sha256}
                      </ThemedText>
                    </View>
                    <TouchButton
                      label={`Retake ${currentStep.title}`}
                      variant="outline"
                      fullWidth
                      onPress={() => handleRetake(currentStep.id)}
                    />
                  </View>
                ) : (
                  <View style={styles.cameraWrapper}>
                    <View style={styles.cameraFrame}>
                      <CameraView
                        ref={cameraRef}
                        style={styles.camera}
                        facing="back"
                      />
                      {currentOverlayUri && showOverlay && (
                        <Image
                          source={{ uri: currentOverlayUri }}
                          style={styles.ghostOverlay}
                          contentFit="cover"
                          pointerEvents="none"
                        />
                      )}
                    </View>
                    {currentOverlayUri && (
                      <>
                        <ThemedText type="caption" themeColor="accentText">
                          Faint overlay of your first photo is shown to help match the
                          original angle.
                        </ThemedText>
                        <TouchButton
                          label={
                            showOverlay
                              ? 'Angle Match Overlay: ON'
                              : 'Angle Match Overlay: OFF'
                          }
                          variant="outline"
                          fullWidth
                          onPress={() => setShowOverlay((prev) => !prev)}
                        />
                      </>
                    )}
                    <TouchButton
                      label={capturing ? 'Saving Photo...' : `Capture ${currentStep.title}`}
                      variant="primary"
                      fullWidth
                      disabled={capturing}
                      style={styles.captureBtn}
                      onPress={() => void handleTakeShot()}
                    />
                  </View>
                )}

                {feedback && (
                  <ThemedText type="smallBold" themeColor="danger">
                    {feedback}
                  </ThemedText>
                )}
              </SurfaceCard>

              <SurfaceCard>
                <ThemedText type="heading">Captured Shots</ThemedText>
                <View style={styles.summaryList}>
                  {SHOT_STEPS.map((step) => {
                    const shot = shots[step.id];
                    return (
                      <View
                        key={step.id}
                        style={[styles.summaryRow, { borderColor: colors.border }]}>
                        <View style={styles.summaryMeta}>
                          <ThemedText type="label">{step.title}</ThemedText>
                          {shot ? (
                            <>
                              <ThemedText type="caption" themeColor="success">
                                Saved • {shot.takenAt}
                              </ThemedText>
                              <ThemedText type="caption" themeColor="textSecondary">
                                Location: {shot.location ?? 'Not attached'}
                              </ThemedText>
                              <ThemedText type="code" themeColor="accentText">
                                SHA-256: {shot.sha256.slice(0, 16)}…
                              </ThemedText>
                            </>
                          ) : (
                            <ThemedText type="caption" themeColor="textSecondary">
                              Pending
                            </ThemedText>
                          )}
                        </View>
                        {shot && (
                          <TouchButton
                            label="Retake"
                            variant="outline"
                            onPress={() => handleRetake(step.id)}
                          />
                        )}
                      </View>
                    );
                  })}
                </View>
              </SurfaceCard>

              <View style={styles.footerActions}>
                {Object.keys(shots).length > 0 && (
                  <TouchButton
                    label="Reset All 3 Shots"
                    variant="outline"
                    fullWidth
                    onPress={handleResetAll}
                  />
                )}
                <TouchButton
                  label={allCaptured ? 'Done (3/3 Captured)' : 'Close'}
                  variant={allCaptured ? 'primary' : 'secondary'}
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
  stepTabs: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  stepTab: {
    flex: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  stepTabLabel: {
    ...Typography.smallBold,
    textAlign: 'center',
  },
  permissionBox: {
    gap: Spacing.three,
  },
  cameraWrapper: {
    gap: Spacing.three,
  },
  cameraFrame: {
    position: 'relative',
    width: '100%',
    height: 320,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  camera: {
    width: '100%',
    height: '100%',
  },
  ghostOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.3,
  },
  captureBtn: {
    minHeight: TouchTarget.comfortable,
  },
  previewBox: {
    gap: Spacing.three,
  },
  previewImage: {
    width: '100%',
    height: 280,
    borderRadius: Radius.lg,
  },
  metaBox: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  summaryList: {
    gap: Spacing.two,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    borderTopWidth: 1,
    paddingTop: Spacing.two,
  },
  summaryMeta: {
    flex: 1,
    gap: Spacing.half,
  },
  footerActions: {
    gap: Spacing.three,
  },
});
