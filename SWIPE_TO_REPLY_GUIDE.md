# Swipe-to-Reply Feature - Complete Implementation Guide

## 🎨 Overview

This guide covers the complete implementation of a **Telegram-style Swipe-to-Reply** feature with **Liquid Glass aesthetic** (2026 design trend) for your chat application.

## 📁 New Components

### 1. **SwipeableMessageBubbleV2** (`src/components/SwipeableMessageBubbleV2.tsx`)

A gesture-enabled wrapper component that detects horizontal swipes on message bubbles.

**Features:**
- ✅ Right-to-left swipe detection for received messages
- ✅ Rubber-band resistance (max 80px drag)
- ✅ Reply icon animation (scale + rotation)
- ✅ Haptic feedback at trigger threshold (60px)
- ✅ Spring animation on reset

**Props:**
```typescript
interface SwipeableMessageBubbleProps {
    children: React.ReactNode;           // The message bubble content
    messageId: string;                   // Unique message identifier
    messageText: string;                 // Full message text
    senderName: string;                  // Name of message sender
    isSent: boolean;                     // Is this a sent message?
    primaryColor: string;                // Brand color for reply icon
    onReply: (context: ReplyContext) => void;  // Callback when reply triggered
}
```

**How It Works:**
1. Detects pan/swipe gestures using React Native's `PanResponder`
2. As user swipes right (dx > 0):
   - Applies rubber-band resistance: `resistance = Math.pow(dx, 0.6)`
   - Clamps maximum drag to 80px
   - Scales reply icon based on drag distance
3. When drag exceeds 60px threshold:
   - Triggers light haptic feedback (iOS)
   - Shows reply icon at full scale
4. On release:
   - If passed threshold: Calls `onReply()` callback
   - If not: Springs back to original position

### 2. **LiquidGlassReplyBar** (`src/components/LiquidGlassReplyBar.tsx`)

The frosted glass reply context bar that appears above the text input when a message is selected for reply.

**Features:**
- ✅ iOS BlurView for frosted glass effect
- ✅ Android fallback with semi-transparent background
- ✅ Spring entry animation (bouncy, controlled)
- ✅ Partial quoting support (quote_start_index/quote_end_index)
- ✅ Sender name colored with primary brand color
- ✅ Close button to cancel reply

**Props:**
```typescript
interface LiquidGlassReplyBarProps {
    replyContext: ReplyContext | null;   // Reply data or null
    primaryColor: string;                // Brand color for accents
    onCancel: () => void;                // Callback to cancel reply
}
```

**Styling:**
- iOS: `BlurView` with intensity 85 (frosted glass effect)
- Android: Semi-transparent background with 95% opacity
- Border: Top 0.5px white border for separation
- Left accent: 3px colored bar matching sender's theme color

**Animation:**
```
Entry: Spring animation
  - translateY: -100 → 0
  - opacity: 0 → 1
  - friction: 8, tension: 60 (bouncy but controlled)

Exit: Linear fade
  - translateY: 0 → -100
  - opacity: 1 → 0
  - duration: 200ms
```

## 🔄 State Management

### ReplyContext Interface
```typescript
export interface ReplyContext {
    messageId: string;           // ID of message being replied to
    messageText: string;         // Full message text
    senderName: string;          // Name of message sender
    quoteStartIndex?: number;    // Start of partial quote (optional)
    quoteEndIndex?: number;      // End of partial quote (optional)
}
```

### Usage in ChatDetailScreen

```typescript
// State
const [replyContext, setReplyContext] = useState<ReplyContext | null>(null);

// Handler when user swipes to reply
const handleReply = useCallback((context: ReplyContext) => {
    setReplyContext(context);
}, []);

// Cancel reply
const handleCancelReply = useCallback(() => {
    setReplyContext(null);
}, []);

// When sending message with reply
const handleSendMessage = useCallback(() => {
    // Include reply information in message
    const messageToSend = {
        text: message,
        replyTo: replyContext ? {
            messageId: replyContext.messageId,
            senderName: replyContext.senderName,
            text: replyContext.messageText,
            quoteStartIndex: replyContext.quoteStartIndex,
            quoteEndIndex: replyContext.quoteEndIndex,
        } : undefined,
    };

    // Send message...
    setReplyContext(null); // Clear reply context
}, [message, replyContext]);
```

## 🎯 Gesture Mechanics

### Swipe Thresholds
- **TRIGGER_THRESHOLD**: 60px - Haptic feedback & full icon visibility
- **MAX_DRAG**: 80px - Maximum swipe distance
- **RUBBER_BAND_FACTOR**: 0.6 - Resistance calculation

### Physics Formula
```
Clamped Distance = MIN(POW(dx, 0.6), 80)
```

This creates natural resistance where:
- First 20px feels responsive
- Beyond 40px requires more effort
- Caps at 80px maximum

### Haptic Feedback

```typescript
// Light haptic at threshold
if (clampedX >= TRIGGER_THRESHOLD && !hasTriggered.current) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

// Medium haptic on successful trigger
if (gestureState.dx >= TRIGGER_THRESHOLD) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}
```

## 📝 Partial Quoting (Replies 2.0)

### How It Works

When replying to a message, you can now specify a partial quote:

```typescript
const replyContext: ReplyContext = {
    messageId: "msg-123",
    messageText: "The quick brown fox jumps over the lazy dog",
    senderName: "John",
    quoteStartIndex: 4,    // Start at "quick"
    quoteEndIndex: 9,      // End after "quick"
};

// Only "quick" will be quoted in the reply bar
```

### Display

The `LiquidGlassReplyBar` automatically extracts the quoted portion:

```typescript
let quotedText = replyContext.messageText;
if (replyContext.quoteStartIndex !== undefined &&
    replyContext.quoteEndIndex !== undefined) {
    quotedText = replyContext.messageText.substring(
        replyContext.quoteStartIndex,
        replyContext.quoteEndIndex
    );
}
```

## 🎬 Scroll-to-Original

### Implementation Stub

```typescript
// In ChatDetailScreen
const scrollToOriginalMessage = useCallback((messageId: string) => {
    // 1. Find message index
    const messageIndex = messages.findIndex(m => m.id === messageId);

    // 2. Scroll to it
    if (flatListRef.current && messageIndex >= 0) {
        flatListRef.current.scrollToIndex({
            index: messageIndex,
            animated: true,
            viewPosition: 0.5,
        });
    }

    // 3. Flash highlight effect
    const highlightAnimation = useRef(new Animated.Value(0)).current;
    Animated.sequence([
        Animated.timing(highlightAnimation, {
            toValue: 1,
            duration: 300,
            useNativeDriver: false,
        }),
        Animated.timing(highlightAnimation, {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
        }),
    ]).start();

    // Apply highlight color to message
    // highlightAnimation.interpolate({
    //     inputRange: [0, 1],
    //     outputRange: ['transparent', '#FFE68C'],
    // })
}, [messages]);

// When tapping a reply preview in message
const handleTapReply = useCallback((replyTo: ReplyInfo) => {
    scrollToOriginalMessage(replyTo.messageId);
}, []);
```

## 🌈 Liquid Glass Aesthetic

### Design Principles

1. **Frosted Glass Effect**
   - iOS: `BlurView` with intensity 85
   - Creates semi-transparent blurred background
   - Shows content subtly through glass

2. **Subtle Borders**
   - Top border: 0.5px white with 30% opacity
   - Left accent bar: 3px, colored with primary brand
   - Creates visual hierarchy without harshness

3. **Soft Shadows**
   - Implicit via BlurView (iOS)
   - Creates depth perception

4. **Color Palette**
   - Primary: Brand color (for accents)
   - Text: High contrast (#333333 on light)
   - Subtle: rgba(0,0,0, 0.05) for backgrounds

## 🚀 Integration Steps

### 1. Import Components
```typescript
import { SwipeableMessageBubbleV2 } from '../components/SwipeableMessageBubbleV2';
import { LiquidGlassReplyBar } from '../components/LiquidGlassReplyBar';
```

### 2. Add State
```typescript
const [replyContext, setReplyContext] = useState<ReplyContext | null>(null);
```

### 3. Wrap Message Bubbles
```typescript
<SwipeableMessageBubbleV2
    messageId={message.id}
    messageText={message.text}
    senderName="Red Radisson"
    isSent={false}
    primaryColor={primaryColor}
    onReply={(ctx) => setReplyContext(ctx)}
>
    <View style={styles.receivedBubble}>
        {/* Message content */}
    </View>
</SwipeableMessageBubbleV2>
```

### 4. Add Reply Bar
```typescript
<LiquidGlassReplyBar
    replyContext={replyContext}
    primaryColor={primaryColor}
    onCancel={() => setReplyContext(null)}
/>
```

## 🧪 Testing Checklist

- [ ] Swipe right on received message triggers reply
- [ ] Haptic feedback fires at 60px threshold
- [ ] Reply icon scales and rotates smoothly
- [ ] Reply bar appears with spring animation
- [ ] Quoted text displays correctly
- [ ] Cancel button hides reply bar
- [ ] Partial quotes work (if implemented)
- [ ] Scroll-to-original highlights message
- [ ] Works on both iOS and Android

## 📱 Platform-Specific Notes

**iOS:**
- BlurView provides native frosted glass
- Haptic feedback uses impact styles
- Smooth performance with native animations

**Android:**
- Falls back to semi-transparent background
- Haptic feedback less pronounced
- Consider using `react-native-blur` for better iOS-like effects

## 🔮 Future Enhancements

1. **Multiple Reply Formats**
   - Quote message text
   - Quote image with caption
   - Quote voice message with timestamp

2. **Reply Threads**
   - Nested replies visible in context
   - Collapse/expand thread view

3. **Emoji Reactions**
   - Swipe left for reactions
   - Quick reactions: 👍 ❤️ 😂 😮

4. **Advanced Partial Quoting**
   - Text selection UI
   - Highlight selected portion
   - Visual preview of quote

## 📚 Related Files

- `src/screens/ChatDetailScreen.tsx` - Main chat screen
- `src/components/SwipeableMessageBubbleV2.tsx` - Swipe gesture handler
- `src/components/LiquidGlassReplyBar.tsx` - Reply context bar
- `src/theme/ThemeContext.tsx` - Color theming

---

**Created:** 2026-02-13
**Framework:** React Native (Expo)
**Design Inspiration:** Telegram 2026 Liquid Glass Update
