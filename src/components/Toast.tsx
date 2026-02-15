import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ToastProps {
    message: string;
    type: 'error' | 'success' | 'warning' | 'info';
    duration?: number;
    onDismiss?: () => void;
}

export default function Toast({ message, type, duration = 3000, onDismiss }: ToastProps) {
    const slideAnim = React.useRef(new Animated.Value(-100)).current;

    useEffect(() => {
        // Animate in
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start();

        // Auto dismiss after duration
        const timer = setTimeout(() => {
            Animated.timing(slideAnim, {
                toValue: -100,
                duration: 300,
                useNativeDriver: true,
            }).start(() => {
                onDismiss?.();
            });
        }, duration);

        return () => clearTimeout(timer);
    }, []);

    const getColors = () => {
        switch (type) {
            case 'error':
                return {
                    backgroundColor: '#FEE2E2',
                    borderColor: '#F43F42',
                    textColor: '#DC2626',
                    iconColor: '#F43F42',
                };
            case 'success':
                return {
                    backgroundColor: '#DCFCE7',
                    borderColor: '#22C55E',
                    textColor: '#15803D',
                    iconColor: '#22C55E',
                };
            case 'warning':
                return {
                    backgroundColor: '#FEF3C7',
                    borderColor: '#F59E0B',
                    textColor: '#92400E',
                    iconColor: '#F59E0B',
                };
            case 'info':
            default:
                return {
                    backgroundColor: '#DBEAFE',
                    borderColor: '#3B82F6',
                    textColor: '#1E40AF',
                    iconColor: '#3B82F6',
                };
        }
    };

    const getIcon = () => {
        switch (type) {
            case 'error':
                return 'alert-circle';
            case 'success':
                return 'checkmark-circle';
            case 'warning':
                return 'warning';
            case 'info':
            default:
                return 'information-circle';
        }
    };

    const colors = getColors();

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    transform: [{ translateY: slideAnim }],
                },
            ]}
        >
            <View
                style={[
                    styles.toast,
                    {
                        backgroundColor: colors.backgroundColor,
                        borderColor: colors.borderColor,
                    },
                ]}
            >
                <Ionicons
                    name={getIcon()}
                    size={20}
                    color={colors.iconColor}
                    style={styles.icon}
                />
                <Text style={[styles.message, { color: colors.textColor }]}>
                    {message}
                </Text>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        paddingHorizontal: 20,
        paddingTop: 12,
    },
    toast: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 12,
        gap: 8,
    },
    icon: {
        flexShrink: 0,
    },
    message: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        lineHeight: 22,
        flex: 1,
    },
});
