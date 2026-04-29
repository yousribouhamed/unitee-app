import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
    PanResponder,
    BackHandler,
    Platform,
    Modal,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

/* ── SVG Icons ── */
const closeSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 4L4 12" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 4L12 12" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const successBadgeSvg = `<svg width="99" height="101" viewBox="0 0 99 101" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M49.5 0L59.85 7.35L72.27 5.67L77.88 17.1L89.91 20.16L89.1 32.67L98.01 42.03L92.4 53.46L96.93 65.01L86.58 72.36L85.77 84.87L73.74 87.93L68.13 99.36L56.1 96.3L45.99 103.47L37.08 94.11L25.05 91.05L24.24 78.54L12.21 75.48L13.02 62.97L4.11 53.61L9.72 42.18L5.19 30.63L15.54 23.28L16.35 10.77L28.38 7.71L33.99 -3.72L46.02 -0.66L49.5 0Z" fill="#22C55E"/>
  <path d="M36 50.5L44 58.5L64 38.5" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

interface PasswordResetSuccessSheetProps {
    isVisible: boolean;
    onClose: () => void;
    onLogin: () => void;
}

/* ── Sheet animation hook ── */
function useSheetAnimation(visible: boolean, onClose: () => void) {
    const [animVals, setAnimVals] = useState(() => ({
        translateY: new Animated.Value(SCREEN_HEIGHT),
        opacity: new Animated.Value(0),
    }));

    const panResponder = useMemo(() => {
        return PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gs) => gs.dy > 0,
            onPanResponderMove: (_, gs) => {
                if (gs.dy > 0) animVals.translateY.setValue(gs.dy);
            },
            onPanResponderRelease: (_, gs) => {
                if (gs.dy > 100) {
                    Animated.timing(animVals.translateY, {
                        toValue: SCREEN_HEIGHT,
                        duration: 350,
                        easing: (t) => 1 - Math.pow(1 - t, 3),
                        useNativeDriver: true,
                    }).start(() => onClose());
                } else {
                    Animated.timing(animVals.translateY, {
                        toValue: 0,
                        duration: 250,
                        easing: (t) => 1 - Math.pow(1 - t, 3),
                        useNativeDriver: true,
                    }).start();
                }
            },
        });
    }, [animVals.translateY, onClose]);

    useEffect(() => {
        const translateY = new Animated.Value(visible ? 0 : SCREEN_HEIGHT);
        const opacity = new Animated.Value(visible ? 1 : 0);
        setAnimVals({ translateY, opacity });

        let anim: Animated.CompositeAnimation | null = null;

        if (visible) {
            translateY.setValue(SCREEN_HEIGHT);
            opacity.setValue(0);
            anim = Animated.parallel([
                Animated.timing(translateY, {
                    toValue: 0,
                    duration: 350,
                    easing: (t) => 1 - Math.pow(1 - t, 3),
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 300,
                    easing: (x) => x * x * x,
                    useNativeDriver: true,
                }),
            ]);
            anim.start();
        } else {
            anim = Animated.parallel([
                Animated.timing(translateY, {
                    toValue: SCREEN_HEIGHT,
                    duration: 400,
                    easing: (t) => 1 - Math.pow(1 - t, 4),
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]);
            anim.start();
        }

        return () => { anim?.stop(); };
    }, [visible]);

    return { ...animVals, panResponder };
}

export default function PasswordResetSuccessSheet({
    isVisible,
    onClose,
    onLogin,
}: PasswordResetSuccessSheetProps) {
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const { translateY, opacity, panResponder } = useSheetAnimation(isVisible, onClose);

    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            if (isVisible) { onClose(); return true; }
            return false;
        });
        return () => backHandler.remove();
    }, [isVisible, onClose]);

    const handleLogin = () => {
        onLogin();
        onClose();
    };

    return (
        <Modal visible={isVisible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
            <View style={styles.overlay} pointerEvents="box-none">
                <TouchableOpacity
                    style={[styles.backdrop, { opacity }]}
                    activeOpacity={1}
                    onPress={onClose}
                />

                <Animated.View
                    style={[styles.sheet, { transform: [{ translateY }] }]}
                    {...panResponder.panHandlers}
                >
                    {/* Drag Handle */}
                    <View style={styles.dragHandleContainer}>
                        <View style={styles.dragHandle} />
                    </View>

                    {/* Header: "Reset Password" + X button */}
                    <View style={[styles.header, isRTL && styles.headerRTL]}>
                        <View style={{ width: 34 }} />
                        <Text style={styles.headerTitle}>{t('Reset Password')}</Text>
                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={onClose}
                            activeOpacity={0.7}
                        >
                            <SvgXml xml={closeSvg} width={16} height={16} />
                        </TouchableOpacity>
                    </View>

                    {/* Success Content */}
                    <View style={styles.successContainer}>
                        <View style={styles.iconContainer}>
                            <SvgXml xml={successBadgeSvg} width={99} height={101} />
                        </View>

                        <Text style={styles.successText}>
                            {t('Your password has been\nsuccessfully reseted')}
                        </Text>
                    </View>

                    {/* Login Button */}
                    <TouchableOpacity
                        style={[styles.loginButton, { backgroundColor: primaryColor }]}
                        activeOpacity={0.85}
                        onPress={handleLogin}
                    >
                        <Text style={styles.loginButtonText}>{t('Login')}</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: Platform.OS === 'ios' ? 37 : 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 16,
    },
    dragHandleContainer: {
        alignItems: 'center',
        paddingVertical: 8,
    },
    dragHandle: {
        width: 36,
        height: 5,
        backgroundColor: '#C8CFD8',
        borderRadius: 16,
    },

    /* ── Header ── */
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    headerRTL: {
        flexDirection: 'row-reverse',
    },
    closeButton: {
        width: 34,
        height: 34,
        borderRadius: 9999,
        backgroundColor: '#ECEFF2',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        textAlign: 'center',
        lineHeight: 18 * 1.1,
    },

    /* ── Success Content ── */
    successContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        marginBottom: 24,
    },
    iconContainer: {
        width: 99,
        height: 101,
        alignItems: 'center',
        justifyContent: 'center',
    },
    successText: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#10A949',
        textAlign: 'center',
        lineHeight: 18 * 1.1,
    },

    /* ── Login Button ── */
    loginButton: {
        height: 44,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 12,
    },
    loginButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
});
