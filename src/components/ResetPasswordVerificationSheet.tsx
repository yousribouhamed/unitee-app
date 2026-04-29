import React, { useState, useRef, useEffect, useMemo } from 'react';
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
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';
import NewPasswordBottomSheet from './NewPasswordBottomSheet';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const OTP_LENGTH = 4;

/* ── SVG Icons ── */
const backChevronSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 12L6 8L10 4" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

interface ResetPasswordVerificationSheetProps {
    isVisible: boolean;
    email: string;
    onClose: () => void;
    onVerified?: () => void;
}

/* ── Sheet animation hook (same pattern as LoginBottomSheet) ── */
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

export default function ResetPasswordVerificationSheet({
    isVisible,
    email,
    onClose,
    onVerified,
}: ResetPasswordVerificationSheetProps) {
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const { translateY, opacity, panResponder } = useSheetAnimation(isVisible, onClose);

    const [otp, setOtp] = useState('');
    const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
    const [isError, setIsError] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const inputRefs = useRef<(TextInput | null)[]>([]);

    // Reset state when sheet opens
    useEffect(() => {
        if (isVisible) {
            setOtp('');
            setIsError(false);
            setIsLoading(false);
            setShowNewPassword(false);
            setTimeout(() => inputRefs.current[0]?.focus(), 400);
        }
    }, [isVisible]);

    // Resend timer countdown
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (resendTimer > 0) {
            interval = setInterval(() => {
                setResendTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [resendTimer]);

    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            if (isVisible) { onClose(); return true; }
            return false;
        });
        return () => backHandler.remove();
    }, [isVisible, onClose]);

    const handleOtpChange = (text: string, index: number) => {
        if (isError) setIsError(false);

        const digit = text.replace(/\D/g, '');

        if (digit.length > 1) {
            // Paste handling
            const otpArray = digit.slice(0, OTP_LENGTH).split('');
            setOtp(otpArray.join(''));
            const nextIndex = Math.min(otpArray.length, OTP_LENGTH - 1);
            inputRefs.current[nextIndex]?.focus();
        } else {
            const otpArray = otp.split('');
            otpArray[index] = digit;
            setOtp(otpArray.join(''));
            if (digit && index < OTP_LENGTH - 1) {
                inputRefs.current[index + 1]?.focus();
            }
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async () => {
        if (otp.length === OTP_LENGTH) {
            setIsLoading(true);
            try {
                // TODO: Call real verification API
                const correctOtp = '0000';
                if (otp === correctOtp) {
                    setShowNewPassword(true);
                } else {
                    setIsError(true);
                    setOtp('');
                    inputRefs.current[0]?.focus();
                    setTimeout(() => setIsError(false), 2000);
                }
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleResend = () => {
        setResendTimer(60);
        setOtp('');
        setIsError(false);
        inputRefs.current[0]?.focus();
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

                    {/* Header: Back button + "Reset Password" */}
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
                        <Text style={styles.heading}>{t('Check Your Email')}</Text>
                        <Text style={styles.subtitle}>
                            {t('We sent a verification code to')}{'\n'}
                            {email}
                        </Text>
                    </View>

                    {/* OTP Section */}
                    <View style={styles.otpSection}>
                        <Text style={styles.otpLabel}>{t('Enter Verification Code')}</Text>

                        <View style={styles.otpInputsRow}>
                            {Array.from({ length: OTP_LENGTH }).map((_, index) => (
                                <View key={index} style={styles.otpInputWrapper}>
                                    <TextInput
                                        ref={(ref) => {
                                            if (ref) inputRefs.current[index] = ref;
                                        }}
                                        style={[
                                            styles.otpInput,
                                            isError && styles.otpInputError,
                                            focusedIndex === index && !isError && { borderColor: primaryColor, backgroundColor: '#F0F2FF' },
                                            otp[index] && !isError && { borderColor: primaryColor },
                                        ]}
                                        value={otp[index] || ''}
                                        onChangeText={(text) => handleOtpChange(text, index)}
                                        onKeyPress={(e) => handleKeyPress(e, index)}
                                        onFocus={() => setFocusedIndex(index)}
                                        onBlur={() => setFocusedIndex(null)}
                                        keyboardType="number-pad"
                                        maxLength={1}
                                        textAlign="center"
                                        editable={!isLoading}
                                    />
                                </View>
                            ))}
                        </View>

                        {/* Resend Link */}
                        <View style={[styles.resendRow, isRTL && styles.resendRowRTL]}>
                            <Text style={styles.resendText}>{t("Didn't receive the code? ")}</Text>
                            <TouchableOpacity onPress={handleResend} disabled={resendTimer > 0}>
                                <Text style={[
                                    styles.resendLink,
                                    { color: primaryColor },
                                    resendTimer > 0 && styles.resendDisabled,
                                ]}>
                                    {resendTimer > 0 ? `${t('Resend in')} ${resendTimer}s` : t('Resend Code')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Verify Button */}
                    <TouchableOpacity
                        style={[
                            styles.verifyButton,
                            { backgroundColor: primaryColor },
                            (otp.length !== OTP_LENGTH || isLoading) && styles.verifyDisabled,
                        ]}
                        activeOpacity={0.85}
                        onPress={handleVerify}
                        disabled={otp.length !== OTP_LENGTH || isLoading}
                    >
                        <Text style={styles.verifyButtonText}>
                            {isLoading ? t('Verifying...') : t('Verify')}
                        </Text>
                    </TouchableOpacity>
                </Animated.View>

                {/* New Password Bottom Sheet */}
                <NewPasswordBottomSheet
                    isVisible={showNewPassword}
                    onClose={() => setShowNewPassword(false)}
                    onPasswordReset={() => {
                        setShowNewPassword(false);
                        onVerified?.();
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

    /* ── OTP Section ── */
    otpSection: {
        gap: 16,
        alignItems: 'center',
        marginBottom: 24,
    },
    otpLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#859BAB',
        textAlign: 'center',
        lineHeight: 22,
    },
    otpInputsRow: {
        flexDirection: 'row',
        gap: 16,
        width: '100%',
    },
    otpInputWrapper: {
        flex: 1,
    },
    otpInput: {
        width: '100%',
        height: 44,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        fontSize: 20,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        textAlign: 'center',
    },
    otpInputError: {
        borderColor: '#F43F42',
        borderWidth: 2,
        backgroundColor: '#F9FAFB',
    },

    /* ── Resend ── */
    resendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    resendRowRTL: {
        flexDirection: 'row-reverse',
    },
    resendText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#859BAB',
        lineHeight: 22,
    },
    resendLink: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        lineHeight: 22,
        textDecorationLine: 'underline',
    },
    resendDisabled: {
        opacity: 0.5,
    },

    /* ── Verify Button ── */
    verifyButton: {
        height: 44,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 12,
    },
    verifyButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    verifyDisabled: {
        opacity: 0.5,
    },
});
