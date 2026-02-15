import React, { useState, useEffect } from 'react';
import { Image, View, StyleProp, ViewStyle, ImageStyle } from 'react-native';
import { SvgUri } from 'react-native-svg';

interface RemoteImageProps {
  uri: string | null;
  style?: StyleProp<ImageStyle | ViewStyle>;
  resizeMode?: 'contain' | 'cover' | 'stretch' | 'center';
  onError?: (error: any) => void;
  onLoad?: () => void;
  fallback?: React.ReactNode;
}

/**
 * RemoteImage component that handles both regular images (PNG, JPEG, etc.)
 * and SVG files from remote URLs.
 * 
 * For SVG files, it fetches the SVG content and renders it using react-native-svg.
 * For other image formats, it uses the standard Image component.
 */
export default function RemoteImage({
  uri,
  style,
  resizeMode = 'contain',
  onError,
  onLoad,
  fallback,
}: RemoteImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);

    if (!uri) {
      console.log('[RemoteImage] No URI provided');
      setHasError(true);
    } else {
      const isSvg = uri.toLowerCase().includes('.svg') || uri.toLowerCase().includes('image/svg');
      console.log('[RemoteImage] Loading:', uri.substring(0, 100), isSvg ? '(SVG)' : '(Image)');
    }
  }, [uri]);

  // Show fallback if no URI or error
  if (!uri || hasError) {
    console.log('[RemoteImage] Rendering fallback (no URI:', !uri, 'or error:', hasError, ')');
    return fallback ? <>{fallback}</> : null;
  }

  // Check if it's an SVG
  const isSvg = uri.toLowerCase().includes('.svg') || uri.toLowerCase().includes('image/svg');

  if (isSvg) {
    // Use SvgUri for remote SVGs - it handles loading internally
    console.log('[RemoteImage] Rendering SVG with SvgUri');
    return (
      <View style={style}>
        <SvgUri
          uri={uri}
          width="100%"
          height="100%"
          onError={(error) => {
            console.error('[RemoteImage] SVG load error:', error);
            setHasError(true);
            onError?.(error);
          }}
          onLoad={onLoad}
        />
      </View>
    );
  }

  // Render regular image
  console.log('[RemoteImage] Rendering Image');
  return (
    <Image
      source={{ uri }}
      style={style as StyleProp<ImageStyle>}
      resizeMode={resizeMode}
      onError={(e) => {
        console.error('[RemoteImage] Image load error:', e.nativeEvent?.error);
        setHasError(true);
        onError?.(e);
      }}
      onLoad={onLoad}
    />
  );
}
