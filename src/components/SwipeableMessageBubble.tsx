import React, { useCallback, useRef, useEffect } from 'react';
import { StyleSheet, Dimensions, ViewStyle, Animated as RNAnimated, Easing } from 'react-native';
import {
    Gesture,
    GestureDetector,
} from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { SvgXml } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Configuration
const MAX_DRAG = 80; // Maximum drag threshold
const TRIGGER_THRESHOLD = 60; // Threshold to trigger reply
const RUBBER_BAND_FACTOR = 0.6; // Resistance factor

// Reply Icon SVG (curved arrow)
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
    style?: ViewStyle;
}

export const SwipeableMessageBubble: React.FC<SwipeableMessageBubbleProps> = ({
    children,
    messageId,
    messageText,
    senderName,
    isSent,
    primaryColor,
    style,
}) => {
    // Animated values using RN's built-in Animated
    const translateX = useRef(new RNAnimated.Value(0)).current;
    const iconScale = useRef(new RNAnimated.Value(0.3)).current;
    const iconRotate = useRef(new RNAnimated.Value(-30)).current;
    const iconOpacity = useRef(new RNAnimated.Value(0)).current;
    const iconRight = useRef(new RNAnimated.Value(-20)).current;
    
    const hasTriggered = useRef(false);
    const isActive = useRef(false);
    const currentDrag = useRef(0);

    // Reply feature has been removed

    // Update icon animations based on drag progress
    const updateIconAnimations = (dragDistance: number) => {
        const absDistance = Math.abs(dragDistance);
        const progress = Math.min(absDistance / TRIGGER_THRESHOLD, 1);
        
        // Scale: 0.3 to 1
        iconScale.setValue(0.3 + (0.7 * progress));
        
        // Rotate: -30 to 0
        iconRotate.setValue(-30 + (30 * progress));
        
        // Opacity: 0 to 1
        iconOpacity.setValue(progress);
        
        // Right position: -20 to 20
        iconRight.setValue(-20 + (40 * progress));
    };

    // Reset animations with spring
    const resetAnimations = () => {
        RNAnimated.parallel([
            RNAnimated.spring(translateX, {
                toValue: 0,
                useNativeDriver: true,
                friction: 8,
                tension: 40,
            }),
            RNAnimated.timing(iconScale, {
                toValue: 0.3,
                duration: 200,
                useNativeDriver: true,
            }),
            RNAnimated.timing(iconRotate, {
                toValue: -30,
                duration: 200,
                useNativeDriver: true,
            }),
            RNAnimated.timing(iconOpacity, {
                toValue: 0,
                duration: 150,
                useNativeDriver: true,
            }),
            RNAnimated.timing(iconRight, {
                toValue: -20,
                duration: 200,
                useNativeDriver: false,
            }),
        ]).start();
    };

    // Apply rubber band effect
    const applyRubberBand = (drag: number) => {
        if (drag < 0) {
            const exceeded = Math.abs(drag) - MAX_DRAG;
            if (exceeded > 0) {
                return -(MAX_DRAG + exceeded * RUBBER_BAND_FACTOR);
            }
        }
        return drag;
    };

    // Bubble animated style
    const bubbleAnimatedStyle = {
        transform: [{ translateX }],
    };

    // Icon animated style
    const iconAnimatedStyle = {
        transform: [
            { scale: iconScale },
            { 
                rotate: iconRotate.interpolate({
                    inputRange: [-30, 0],
                    outputRange: ['-30deg', '0deg'],
                })
            },
        ],
        opacity: iconOpacity,
        right: iconRight,
    };

    // Gesture handler removed - reply feature disabled

    return (
        <RNAnimated.View style={[styles.container, style]}>
            {/* Message Bubble */}
            <RNAnimated.View style={styles.bubble}>
                {children}
            </RNAnimated.View>
        </RNAnimated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        position: 'relative',
    },
    bubble: {
        zIndex: 2,
    },
    iconContainer: {
        position: 'absolute',
        top: '50%',
        marginTop: -20,
        zIndex: 1,
    },
    iconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default SwipeableMessageBubble;
