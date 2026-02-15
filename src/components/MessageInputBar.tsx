import React, { useRef, useEffect } from 'react';
import {
    View,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Animated,
    Easing,
    Keyboard,
    Text,
    Platform,
} from 'react-native';
import { SvgXml } from 'react-native-svg';

// Try to import Liquid Glass, fallback if not available
let LiquidGlassView: any = null;
let isLiquidGlassSupported = false;

try {
    const liquidGlass = require('@callstack/liquid-glass');
    LiquidGlassView = liquidGlass.LiquidGlassView;
    isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
} catch (e) {
    // Liquid Glass not available
}

// Send button icon SVG
const sendIconSvg = `<svg width="51" height="28" viewBox="0 0 51 28" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="51" height="28" rx="14" fill="#183EFF"/><path d="M19.6667 14L25.5001 8.16669M25.5001 8.16669L31.3334 14M25.5001 8.16669V19.8334" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

interface MessageInputBarProps {
    message: string;
    onChangeMessage: (text: string) => void;
    onSend: () => void;
    primaryColor: string;
}

export const MessageInputBar: React.FC<MessageInputBarProps> = ({
    message,
    onChangeMessage,
    onSend,
    primaryColor,
}) => {
    // Send button scale animation
    const sendButtonScale = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const hasText = message.trim().length > 0;
        Animated.timing(sendButtonScale, {
            toValue: hasText ? 1 : 0,
            duration: 200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
        }).start();
    }, [message]);

    const handleSend = () => {
        if (!message.trim()) return;
        onSend();
        Keyboard.dismiss();
    };

    const isIOS = Platform.OS === 'ios';
    const canUseLiquidGlass = isIOS && isLiquidGlassSupported && LiquidGlassView;

    // Inner content of the input bar
    const InputContent = (
        <View style={styles.contentRow}>
            {/* Plus Button */}
            <TouchableOpacity 
                style={styles.plusButton} 
                activeOpacity={0.7}
                onPress={() => {}}
            >
                <View style={styles.plusCircle}>
                    <Text style={styles.plusText}>+</Text>
                </View>
            </TouchableOpacity>

            {/* Message Input Container */}
            <View style={styles.inputWrapper}>
                <TextInput
                    style={styles.textInput}
                    placeholder="Message"
                    placeholderTextColor="#858C9B"
                    value={message}
                    onChangeText={onChangeMessage}
                    multiline={false}
                    maxLength={1000}
                />
                
                {/* Send Button */}
                <Animated.View 
                    style={[
                        styles.sendButtonContainer,
                        { 
                            transform: [{ scale: sendButtonScale }],
                            opacity: sendButtonScale 
                        }
                    ]}
                >
                    <TouchableOpacity
                        onPress={handleSend}
                        activeOpacity={0.7}
                        style={styles.sendButton}
                    >
                        <SvgXml xml={sendIconSvg} width={51} height={28} />
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </View>
    );

    return (
        <View style={styles.outerContainer}>
            {canUseLiquidGlass ? (
                // Liquid Glass effect for iOS 26+
                <LiquidGlassView
                    style={styles.liquidGlassWrapper}
                    effect="regular"
                    interactive={true}
                >
                    <View style={styles.liquidGlassInner}>
                        {InputContent}
                    </View>
                </LiquidGlassView>
            ) : (
                // Frosted glass fallback for Android/older iOS
                <View style={styles.frostedGlassWrapper}>
                    {InputContent}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    outerContainer: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: 'transparent',
    },
    // Liquid Glass wrapper - no solid bg
    liquidGlassWrapper: {
        borderRadius: 28,
        overflow: 'hidden',
    },
    liquidGlassInner: {
        padding: 12,
    },
    // Frosted glass fallback
    frostedGlassWrapper: {
        borderRadius: 28,
        backgroundColor: 'rgba(255, 255, 255, 0.75)',
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
        backdropFilter: 'blur(20px)', // Web only, ignored on mobile
    },
    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    plusButton: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
    },
    plusCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(0, 0, 0, 0.06)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    plusText: {
        fontSize: 22,
        color: '#1D2939',
        lineHeight: 26,
        fontWeight: '300',
    },
    inputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(120, 120, 128, 0.12)',
        borderRadius: 18,
        paddingLeft: 12,
        paddingRight: 4,
        height: 36,
    },
    textInput: {
        flex: 1,
        fontSize: 14,
        color: '#1D2939',
        height: 36,
        paddingVertical: 0,
    },
    sendButtonContainer: {
        width: 51,
        height: 28,
        marginLeft: 4,
    },
    sendButton: {
        width: 51,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default MessageInputBar;
