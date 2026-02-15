# Liquid Glass Integration Guide 🔍

This guide explains how to use the `@callstack/liquid-glass` library for iOS 26-style Liquid Glass effects in your React Native app.

## Installation

```bash
npm install @callstack/liquid-glass
```

## Requirements

- **iOS**: Xcode >= 26, iOS 26+
- **React Native**: >= 0.80
- **Expo**: Requires custom development client (not supported in Expo Go)

## Rebuilding the App

Since this library uses native modules, you must rebuild the app:

```bash
# Clean and rebuild iOS
cd ios && rm -rf Pods Podfile.lock && cd ..
npx expo prebuild --platform ios --clean
npx expo run:ios
```

## Usage

### Basic Example

```tsx
import { LiquidGlassView, isLiquidGlassSupported } from '@callstack/liquid-glass';

function MyComponent() {
  return (
    <LiquidGlassView
      style={{ width: 200, height: 100, borderRadius: 20 }}
      effect="clear"  // or "regular"
      interactive
    >
      <Text>Hello Liquid Glass!</Text>
    </LiquidGlassView>
  );
}
```

### Components

#### `LiquidGlassView`
The main component for applying liquid glass effect.

**Props:**
- `effect`: `"clear" | "regular"` - Visual style of the glass
- `interactive`: `boolean` - Enables touch interactions
- `style`: `ViewStyle` - Standard React Native styles

#### `LiquidGlassContainerView`
For merging multiple glass elements together.

```tsx
import { LiquidGlassContainerView, LiquidGlassView } from '@callstack/liquid-glass';

function MergingGlassElements() {
  return (
    <LiquidGlassContainerView spacing={20}>
      <LiquidGlassView style={{ width: 100, height: 100, borderRadius: 50 }} />
      <LiquidGlassView style={{ width: 100, height: 100, borderRadius: 50 }} />
    </LiquidGlassContainerView>
  );
}
```

### Platform-Safe Usage

Since Liquid Glass is iOS-only, use a fallback for Android:

```tsx
import { Platform } from 'react-native';
import { LiquidGlassView, isLiquidGlassSupported } from '@callstack/liquid-glass';

function GlassCard({ children }) {
  const canUseLiquidGlass = Platform.OS === 'ios' && isLiquidGlassSupported;
  
  if (canUseLiquidGlass) {
    return (
      <LiquidGlassView style={styles.card} effect="clear">
        {children}
      </LiquidGlassView>
    );
  }
  
  // Android fallback
  return (
    <View style={[styles.card, styles.fallback]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
  },
  fallback: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.5)',
  },
});
```

## Implementation in This App

### 1. Reply Preview Bar (Liquid Glass)

The `LiquidGlassReplyBar` component uses Liquid Glass on iOS:

```tsx
import { LiquidGlassReplyBar } from '../components/LiquidGlassReplyBar';

// In your chat screen
<LiquidGlassReplyBar
  replyContext={replyContext}
  primaryColor={primaryColor}
  onCancel={handleCancelReply}
  visible={!!replyContext}
/>
```

### 2. Message Bubbles (Swipe to Reply)

For the swipe-to-reply feature with Liquid Glass aesthetics, see:
- `SwipeableMessageBubbleV2.tsx` - The message bubble with swipe gesture
- `LiquidGlassReplyBar.tsx` - The reply preview with glass effect

## Known Limitations

1. **Size Limit**: Text color adaptation doesn't work if glass view height >= 65pt
2. **Expo Go**: Not supported - must use custom development client
3. **Android**: No native support - use fallback styles
4. **Performance**: Heavy use may impact performance on older devices

## Troubleshooting

### "Module not found" error
Make sure to rebuild the app:
```bash
npx expo run:ios
```

### Effect not visible
- Ensure you're running on iOS 26+ simulator or device
- Check that Xcode 26 is installed
- Verify the view has a background image or content behind it

### Build fails
Clean and rebuild:
```bash
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
npx expo run:ios
```

## Resources

- [GitHub Repo](https://github.com/callstack/liquid-glass)
- [npm Package](https://www.npmjs.com/package/@callstack/liquid-glass)
- [Callstack Blog](https://www.callstack.com/blog)
