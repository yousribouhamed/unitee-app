import React, { useRef, useEffect } from 'react';
import {
    StyleSheet,
    View,
    PanResponder,
    Animated,
    Dimensions,
    Platform,
    I18nManager,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { SvgXml } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Reply Icon SVG (curved arrow pointing left)
const getReplyIconSvg = (color: string) => `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M9 14L4 9L9 4" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M4 9H14C16.7614 9 19 11.2386 19 14C19 16.7614 16.7614 19 14 19H11" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

export interface ReplyContext {
    messageId: string;
    messageText: string;
    senderName: string;
    quoteStartIndex?: number;
    quoteEndIndex?: number;
}

interface SwipeableMessageBubbleProps {
    children: React.ReactNode;
    messageId: string;
    messageText: string;
    senderName: string;
    isSent: boolean;
    primaryColor: string;
    onSwipeToReply?: (messageId: string, text: string, sender: string) => void;
}

const TRIGGER_THRESHOLD = 60; // Threshold to trigger reply
const FRICTION = 0.5; // Drag resistance

export const SwipeableMessageBubbleV2: React.FC<SwipeableMessageBubbleProps> = ({
    children,
    messageId,
    messageText,
    senderName,
    isSent,
    primaryColor,
    onSwipeToReply,
}) => {
    const translateX = useRef(new Animated.Value(0)).current;
    const isSwiping = useRef(false);
    const hasTriggered = useRef(false);

    // Initial value for icon scale
    const iconScale = translateX.interpolate({
        inputRange: [0, TRIGGER_THRESHOLD],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });

    const iconOpacity = translateX.interpolate({
        inputRange: [0, 30, TRIGGER_THRESHOLD],
        outputRange: [0, 0, 1],
        extrapolate: 'clamp',
    });

    const panResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponder: (_, gestureState) => {
                // Only capture horizontal swipes that are significant
                return Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dy) < 10;
            },
            onPanResponderGrant: () => {
                isSwiping.current = true;
                hasTriggered.current = false;
            },
            onPanResponderMove: (_, gestureState) => {
                // Only allow swiping right (positive dx for LTR)
                // For RTL, we might want to invert this logic or still swipe "inwards"
                const isRTL = I18nManager.isRTL;

                // Allow dragging right only
                if (gestureState.dx > 0) {
                    const newTranslateX = gestureState.dx * FRICTION;
                    translateX.setValue(newTranslateX);

                    // Haptic feedback when crossing threshold
                    if (newTranslateX >= TRIGGER_THRESHOLD && !hasTriggered.current) {
                        hasTriggered.current = true;
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    } else if (newTranslateX < TRIGGER_THRESHOLD && hasTriggered.current) {
                        hasTriggered.current = false;
                    }
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                isSwiping.current = false;

                if (hasTriggered.current) {
                    // Trigger reply
                    onSwipeToReply?.(messageId, messageText, senderName);
                }

                // Spring back
                Animated.spring(translateX, {
                    toValue: 0,
                    useNativeDriver: true,
                    friction: 7,
                    tension: 40,
                }).start();

                hasTriggered.current = false;
            },
            onPanResponderTerminate: () => {
                isSwiping.current = false;
                Animated.spring(translateX, {
                    toValue: 0,
                    useNativeDriver: true,
                }).start();
            },
        })
    ).current;

    return (
        <View style={styles.container}>
            <View style={styles.contentContainer}>
                {/* Reply Icon (Behind the bubble) */}
                <Animated.View
                    style={[
                        styles.replyIconContainer,
                        {
                            opacity: iconOpacity,
                            transform: [{ scale: iconScale }]
                        }
                    ]}
                >
                    <View style={styles.iconCircle}>
                        <SvgXml xml={getReplyIconSvg('#4B5563')} width={20} height={20} />
                    </View>
                </Animated.View>

                {/* Message Bubble */}
                <Animated.View
                    style={[
                        styles.bubbleWrapper,
                        { transform: [{ translateX }] }
                    ]}
                    {...panResponder.panHandlers}
                >
                    {children}
                </Animated.View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        marginVertical: 4,
        zIndex: 1,
    },
    contentContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    replyIconContainer: {
        position: 'absolute',
        left: 16, // Fixed position from left
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 0,
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F3F4F6', // Light gray circle
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    bubbleWrapper: {
        zIndex: 2, // Above the icon
    },
});
