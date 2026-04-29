import React from 'react';
import { Platform, StyleSheet, View, ViewStyle, UIManager } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { BlurView as IOSVisualBlurView, BlurViewDirection } from 'expo-ios-visual-blur';
import MaskedView from '@react-native-masked-view/masked-view';
import { easeGradient } from 'react-native-easing-gradient';

interface ProgressiveBlurOverlayProps {
  height: number;
  style?: ViewStyle;
  blurStrength?: 'low' | 'medium' | 'high';
}

export default function ProgressiveBlurOverlay({
  height,
  style,
  blurStrength = 'medium',
}: ProgressiveBlurOverlayProps) {
  const composedStyle = StyleSheet.flatten([styles.container, { height }, style]);
  const hasExpoVisualBlur =
    Platform.OS === 'ios' && !!UIManager.getViewManagerConfig?.('ExpoiOSVisualBlur');
  const hasNativeMaskedView =
    Platform.OS !== 'web' && !!UIManager.getViewManagerConfig?.('RNCMaskedView');
  const { colors, locations } = easeGradient({
    colorStops: {
      1: { color: 'transparent' },
      0.55: { color: '#000000' },
      0: { color: '#000000' },
    },
  });

  if (hasExpoVisualBlur && !hasNativeMaskedView) {
    const maxBlurRadius = blurStrength === 'low' ? 8 : blurStrength === 'high' ? 36 : 28;
    return (
      <View style={composedStyle}>
        <IOSVisualBlurView
          direction={BlurViewDirection.BlurredTopClearBottom}
          maxBlurRadius={maxBlurRadius}
          startOffset={0}
          style={StyleSheet.absoluteFillObject}
        />
        <LinearGradient
          colors={['rgba(255,255,255,0.14)', 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0)']}
          locations={[0, 0.42, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>
    );
  }

  if (hasNativeMaskedView) {
    const blurIntensity = blurStrength === 'low' ? 8 : blurStrength === 'high' ? 30 : 24;
    return (
      <MaskedView
        style={composedStyle}
        maskElement={
          <LinearGradient
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            colors={colors as any}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            locations={locations as any}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
        }
      >
        <BlurView
          intensity={blurIntensity}
          tint={Platform.OS === 'ios' ? 'systemChromeMaterialDark' : 'dark'}
          style={StyleSheet.absoluteFillObject}
        />
      </MaskedView>
    );
  }

  return (
    <View style={[styles.container, { height }, style]}>
      <LinearGradient
        colors={['rgba(0,0,0,0.28)', 'rgba(0,0,0,0.12)', 'rgba(0,0,0,0)']}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    overflow: 'hidden',
    zIndex: 2,
  },
});
