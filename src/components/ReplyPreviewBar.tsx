import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions, Animated as RNAnimated, Easing } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { SvgXml } from 'react-native-svg';
import { ReplyContext } from './SwipeableMessageBubble';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Close icon SVG
const closeIconSvg = `
<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 4L4 12M4 4L12 12" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;



interface ReplyPreviewBarProps {
    replyContext: ReplyContext | null;
    primaryColor: string;
    onCancel: () => void;
    visible: boolean;
}

export const ReplyPreviewBar: React.FC<ReplyPreviewBarProps> = ({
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
            // Ease in/out animation for entrance - appear from bottom
            RNAnimated.parallel([
                RNAnimated.timing(translateY, {
                    toValue: 0,
                    duration: 300,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                RNAnimated.timing(opacity, {
                    toValue: 1,
                    duration: 250,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                RNAnimated.timing(scale, {
                    toValue: 1,
                    duration: 300,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ]).start();
        } else if (!visible && isVisible.current) {
            isVisible.current = false;
            // Exit animation - ease out
            RNAnimated.parallel([
                RNAnimated.timing(translateY, {
                    toValue: 100,
                    duration: 250,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                RNAnimated.timing(opacity, {
                    toValue: 0,
                    duration: 200,
                    easing: Easing.out(Easing.ease),
                    useNativeDriver: true,
                }),
                RNAnimated.timing(scale, {
                    toValue: 0.95,
                    duration: 250,
                    easing: Easing.inOut(Easing.ease),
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

    return (
        <RNAnimated.View style={[styles.container, animatedStyle]}>
            {/* Liquid Glass Card */}
            <View style={styles.glassContainer}>
                {/* Blur Background */}
                <BlurView
                    intensity={60}
                    tint="light"
                    style={styles.blurView}
                />
                
                {/* Gradient Overlay for depth */}
                <LinearGradient
                    colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0.1)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradient}
                />

                {/* Content */}
                <View style={styles.content}>
                    {/* Reply indicator line */}
                    <View style={[styles.replyLine, { backgroundColor: primaryColor }]} />
                    
                    <View style={styles.textContainer}>
                        {/* Header: Reply to + Sender name */}
                        <View style={styles.header}>
                            <Text style={styles.replyToText}>Reply to </Text>
                            <Text style={[styles.senderName, { color: primaryColor }]}>
                                {replyContext?.senderName || 'Unknown'}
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

                {/* Subtle border overlay */}
                <View style={styles.borderOverlay} pointerEvents="none" />
            </View>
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
        // Soft shadow for depth
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 8,
    },
    blurView: {
        ...StyleSheet.absoluteFillObject,
    },
    gradient: {
        ...StyleSheet.absoluteFillObject,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: 'rgba(255,255,255,0.3)',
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
        gap: 2,
        marginBottom: 4,
    },
    replyToText: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#668091',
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
    borderOverlay: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 16,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.5)',
    },
});

export default ReplyPreviewBar;
