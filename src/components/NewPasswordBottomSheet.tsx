import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Animated,
    Dimensions,
    PanResponder,
    BackHandler,
    Platform,
    Modal,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';
import PasswordResetSuccessSheet from './PasswordResetSuccessSheet';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

/* ── SVG Icons ── */
const backChevronSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 12L6 8L10 4" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

interface NewPasswordBottomSheetProps {
    isVisible: boolean;
    onClose: () => void;
    onPasswordReset?: () => void;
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

export default function NewPasswordBottomSheet({
    isVisible,
    onClose,
    onPasswordReset,
}: NewPasswordBottomSheetProps) {
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const { translateY, opacity, panResponder } = useSheetAnimation(isVisible, onClose);

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    // Reset state when sheet opens
    useEffect(() => {
        if (isVisible) {
            setNewPassword('');
            setConfirmPassword('');
            setShowNewPassword(false);
            setShowConfirmPassword(false);
            setError('');
            setShowSuccess(false);
        }
    }, [isVisible]);

    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            if (isVisible) { onClose(); return true; }
            return false;
        });
        return () => backHandler.remove();
    }, [isVisible, onClose]);

    const canSubmit = newPassword.length >= 8 && confirmPassword.length >= 1;

    const handleReset = () => {
        if (newPassword !== confirmPassword) {
            setError(t('Passwords must match'));
            return;
        }
        if (newPassword.length < 8) {
            setError(t('Must be at least 8 characters'));
            return;
        }
        setError('');
        // TODO: Call real password reset API
        setShowSuccess(true);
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

                    {/* Header */}
                    <View style={[styles.header, isRTL && styles.headerRTL]}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={onClose}
                            activeOpacity={0.7}
                        >
                            <SvgXml
                                xml={backChevronSvg}
                                width={16}
                                height={16}
                                style={isRTL ? { transform: [{ scaleX: -1 }] } : undefined}
                            />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>{t('Reset Password')}</Text>
                        <View style={{ width: 34 }} />
                    </View>

                    {/* Heading + Subtitle */}
                    <View style={styles.headingContainer}>
                        <Text style={styles.heading}>{t('Set Your New Password')}</Text>
                        <Text style={styles.subtitle}>
                            {t('Choose a strong password\nto keep your account secure')}
                        </Text>
                    </View>

                    {/* Password Fields */}
                    <View style={styles.fieldsContainer}>
                        {/* New Password */}
                        <View style={styles.field}>
                            <Text style={styles.fieldLabel}>{t('New Password')}</Text>
                            <View style={styles.inputBox}>
                                <TextInput
                                    style={styles.inputText}
                                    value={newPassword}
                                    onChangeText={(text) => { setNewPassword(text); setError(''); }}
                                    secureTextEntry={!showNewPassword}
                                    autoCapitalize="none"
                                    autoComplete="off"
                                    textContentType="none"
                                    textAlign={isRTL ? 'right' : 'left'}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowNewPassword(!showNewPassword)}
                                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                >
                                    <Ionicons
                                        name={showNewPassword ? 'eye-outline' : 'eye-off-outline'}
                                        size={18}
                                        color="#859BAB"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Confirm New Password */}
                        <View style={styles.field}>
                            <Text style={styles.fieldLabel}>{t('Confirm New Password')}</Text>
                            <View style={styles.inputBox}>
                                <TextInput
                                    style={styles.inputText}
                                    value={confirmPassword}
                                    onChangeText={(text) => { setConfirmPassword(text); setError(''); }}
                                    secureTextEntry={!showConfirmPassword}
                                    autoCapitalize="none"
                                    autoComplete="off"
                                    textContentType="none"
                                    textAlign={isRTL ? 'right' : 'left'}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                >
                                    <Ionicons
                                        name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
                                        size={18}
                                        color="#859BAB"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {!!error && <Text style={styles.errorText}>{error}</Text>}
                    </View>

                    {/* Reset Password Button */}
                    <TouchableOpacity
                        style={[
                            styles.resetButton,
                            { backgroundColor: primaryColor },
                            !canSubmit && styles.resetDisabled,
                        ]}
                        activeOpacity={0.85}
                        onPress={handleReset}
                        disabled={!canSubmit}
                    >
                        <Text style={styles.resetButtonText}>{t('Reset Password')}</Text>
                    </TouchableOpacity>
                </Animated.View>

                {/* Password Reset Success Sheet */}
                <PasswordResetSuccessSheet
                    isVisible={showSuccess}
                    onClose={() => setShowSuccess(false)}
                    onLogin={() => {
                        setShowSuccess(false);
                        onPasswordReset?.();
                        onClose();
                    }}
                />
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
    backButton: {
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

    /* ── Heading + Subtitle ── */
    headingContainer: {
        alignItems: 'center',
        gap: 16,
        marginBottom: 16,
    },
    heading: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#000000',
        textAlign: 'center',
        lineHeight: 24 * 1.1,
    },
    subtitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#859BAB',
        textAlign: 'center',
        lineHeight: 20,
    },

    /* ── Fields ── */
    fieldsContainer: {
        gap: 12,
        marginBottom: 24,
    },
    field: {
        gap: 12,
    },
    fieldLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        lineHeight: 22,
    },
    inputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        height: 44,
        paddingHorizontal: 8,
        gap: 8,
    },
    inputText: {
        flex: 1,
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#000000',
    },
    errorText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#F43F42',
        lineHeight: 18,
    },

    /* ── Reset Button ── */
    resetButton: {
        height: 44,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 12,
    },
    resetButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    resetDisabled: {
        opacity: 0.5,
    },
});
