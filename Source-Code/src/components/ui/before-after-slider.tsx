import { Image } from 'expo-image';
import React, { useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import { Radius, Spacing, TouchTarget, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type BeforeAfterSliderProps = {
  beforeUri: string;
  afterUri: string;
  beforeLabel?: string;
  afterLabel?: string;
  height?: number;
};

export function BeforeAfterSlider({
  beforeUri,
  afterUri,
  beforeLabel = 'Before',
  afterLabel = 'After',
  height = 240,
}: BeforeAfterSliderProps) {
  const colors = useTheme();
  const [containerWidth, setContainerWidth] = useState(0);
  const [ratio, setRatio] = useState(0.5);
  const startRatioRef = useRef(0.5);
  const widthRef = useRef(0);

  const clampRatio = (value: number) => Math.max(0.05, Math.min(0.95, value));

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          startRatioRef.current = ratio;
        },
        onPanResponderMove: (_, gestureState) => {
          const width = widthRef.current;
          if (width <= 0) return;
          const next = startRatioRef.current + gestureState.dx / width;
          setRatio(clampRatio(next));
        },
      }),
    [ratio]
  );

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    widthRef.current = nextWidth;
    setContainerWidth(nextWidth);
  };

  const dividerLeft = containerWidth * ratio;

  return (
    <View
      onLayout={handleLayout}
      accessibilityLabel="Before and after photo comparison slider"
      style={[
        styles.container,
        {
          height,
          borderColor: colors.border,
          backgroundColor: colors.surfaceElevated,
        },
      ]}
      {...panResponder.panHandlers}>
      {/* After photo (full background) */}
      <Image
        source={{ uri: afterUri }}
        style={[styles.fullImage, { height }]}
        contentFit="cover"
      />

      {/* Before photo (clipped to slider position) */}
      <View
        style={[
          styles.beforeClip,
          {
            width: dividerLeft,
            height,
          },
        ]}>
        <Image
          source={{ uri: beforeUri }}
          style={{ width: containerWidth || '100%', height }}
          contentFit="cover"
        />
      </View>

      <View
        style={[
          styles.badge,
          styles.leftBadge,
          { backgroundColor: 'rgba(11, 18, 32, 0.78)' },
        ]}>
        <Text style={[styles.badgeText, { color: '#FFFFFF' }]}>{beforeLabel}</Text>
      </View>

      <View
        style={[
          styles.badge,
          styles.rightBadge,
          { backgroundColor: 'rgba(11, 18, 32, 0.78)' },
        ]}>
        <Text style={[styles.badgeText, { color: '#FFFFFF' }]}>{afterLabel}</Text>
      </View>

      {/* Draggable divider & 56px handle */}
      {containerWidth > 0 && (
        <View
          pointerEvents="none"
          style={[
            styles.dividerLine,
            {
              left: dividerLeft - 1.5,
              backgroundColor: colors.onAccent,
            },
          ]}>
          <View
            style={[
              styles.handle,
              {
                backgroundColor: colors.accent,
                borderColor: colors.onAccent,
              },
            ]}>
            <Text style={[styles.handleText, { color: colors.onAccent }]}>◀ ▶</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    overflow: 'hidden',
    position: 'relative',
  },
  fullImage: {
    width: '100%',
  },
  beforeClip: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
  badge: {
    position: 'absolute',
    top: Spacing.two,
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
  },
  leftBadge: {
    left: Spacing.two,
  },
  rightBadge: {
    right: Spacing.two,
  },
  badgeText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  dividerLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleText: {
    ...Typography.smallBold,
  },
});
