import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions, Platform, Animated as RNAnimated } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { ReplyContext } from './SwipeableMessageBubbleV2';

// Try to import Liquid Glass, fallback if not available
let LiquidGlassView: any = View;
let isLiquidGlassSupported = false;

try {
    const liquidGlass = require('@callstack/liquid-glass');
    LiquidGlassView = liquidGlass.LiquidGlassView;
    isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
} catch (e) {
    // Liquid Glass not available, use fallback
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Close icon SVG
const closeIconSvg = `
<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 4L4 12M4 4L12 12" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

// Reply arrow icon
const replyArrowSvg = (color: string) => `
<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M6 10L3 7L6 4" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M3 7H9C10.6569 7 12 8.34315 12 10C12 11.6569 10.6569 13 9 13H8" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

interface LiquidGlassReplyBarProps {
    replyContext: ReplyContext | null;
    primaryColor: string;
    onCancel: () => void;
    visible: boolean;
}

export const LiquidGlassReplyBar: React.FC<LiquidGlassReplyBarProps> = ({
    replyContext,
    primaryColor,
    onCancel,
    visible,
}) => {
    const translateY = useRef(new RNAnimated.Value(100)).current;
    const opacity = useRef(new RNAnimated.Value(0)).current;
    const scale = useRef(new RNAnimated.Value(0.95)).current;
    const isVisible = useRef(false);

    useEffect(() => {
        if (visible && !isVisible.current) {
            isVisible.current = true;
            // Spring animation for entrance
            RNAnimated.parallel([
                RNAnimated.spring(translateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    friction: 8,
                    tension: 100,
                }),
                RNAnimated.timing(opacity, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                RNAnimated.spring(scale, {
                    toValue: 1,
                    useNativeDriver: true,
                    friction: 8,
                    tension: 100,
                }),
            ]).start();
        } else if (!visible && isVisible.current) {
            isVisible.current = false;
            // Exit animation
            RNAnimated.parallel([
                RNAnimated.timing(translateY, {
                    toValue: 100,
                    duration: 200,
                    useNativeDriver: true,
                }),
                RNAnimated.timing(opacity, {
                    toValue: 0,
                    duration: 150,
                    useNativeDriver: true,
                }),
                RNAnimated.timing(scale, {
                    toValue: 0.95,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    // Extract quoted text (supporting partial quotes)
    const getQuotedText = () => {
        if (!replyContext) return '';
        
        const { messageText, quoteStartIndex, quoteEndIndex } = replyContext;
        
        // If we have partial quote indices, extract that portion
        if (quoteStartIndex !== undefined && quoteEndIndex !== undefined) {
            return messageText.slice(quoteStartIndex, quoteEndIndex);
        }
        
        // Otherwise return full text (truncated if too long)
        const maxLength = 60;
        if (messageText.length > maxLength) {
            return messageText.substring(0, maxLength) + '...';
        }
        return messageText;
    };

    const animatedStyle = {
        transform: [
            { translateY },
            { scale },
        ],
        opacity,
    };

    if (!visible && !isVisible.current) return null;

    // Use Liquid Glass on iOS, fallback on Android
    const isIOS = Platform.OS === 'ios';
    const canUseLiquidGlass = isIOS && isLiquidGlassSupported;

    const content = (
        <View style={styles.content}>
            {/* Reply indicator line */}
            <View style={[styles.replyLine, { backgroundColor: primaryColor }]} />
            
            <View style={styles.textContainer}>
                {/* Header: Reply icon + Sender name */}
                <View style={styles.header}>
                    <SvgXml xml={replyArrowSvg(primaryColor)} width={14} height={14} />
                    <Text style={[styles.senderName, { color: primaryColor }]}>
                        {replyContext?.senderName}
                    </Text>
                </View>
                
                {/* Quoted text */}
                <Text style={styles.quotedText} numberOfLines={2}>
                    {getQuotedText()}
                </Text>
            </View>

            {/* Cancel button */}
            <TouchableOpacity 
                style={styles.cancelButton}
                onPress={onCancel}
                activeOpacity={0.7}
            >
                <SvgXml xml={closeIconSvg} width={16} height={16} />
            </TouchableOpacity>
        </View>
    );

    return (
        <RNAnimated.View style={[styles.container, animatedStyle]}>
            {canUseLiquidGlass ? (
                <LiquidGlassView
                    style={[styles.glassContainer]}
                    effect="clear"
                    interactive
                >
                    {content}
                </LiquidGlassView>
            ) : (
                <View style={[styles.fallbackContainer]}>
                    {content}
                </View>
            )}
        </RNAnimated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        paddingBottom: 12,
        zIndex: 100,
    },
    glassContainer: {
        borderRadius: 16,
        overflow: 'hidden',
        // Liquid glass handles the blur effect
    },
    fallbackContainer: {
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.5)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 8,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    replyLine: {
        width: 3,
        height: 40,
        borderRadius: 2,
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    senderName: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    quotedText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#516778',
        lineHeight: 18,
    },
    cancelButton: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(0,0,0,0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
});

export default LiquidGlassReplyBar;
