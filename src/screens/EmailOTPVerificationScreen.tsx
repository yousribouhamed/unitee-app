import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    Animated,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

type NavigationProp = StackNavigationProp<RootStackParamList, 'EmailOTPVerification'>;
type RoutePropType = RouteProp<RootStackParamList, 'EmailOTPVerification'>;

const OTP_LENGTH = 4;

export default function EmailOTPVerificationScreen() {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<RoutePropType>();
    const insets = useSafeAreaInsets();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();

    // Get email from route params
    const email = route.params?.email || 'user@example.com';

    const [otp, setOtp] = useState('');
    const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
    const [isError, setIsError] = useState(false);
    const [showErrorToast, setShowErrorToast] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);
    const inputRefs = useRef<(TextInput | null)[]>([]);

    useEffect(() => {
        // Fade in animation
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();

        // Focus first input
        inputRefs.current[0]?.focus();
    }, []);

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

    const handleOtpChange = (text: string, index: number) => {
        if (isError) {
            setIsError(false);
            setShowErrorToast(false);
        }

        const digit = text.replace(/\D/g, '');

        if (digit.length > 1) {
            const otpArray = digit.slice(0, OTP_LENGTH).split('');
            const newOtp = otpArray.join('');
            setOtp(newOtp);

            const nextIndex = Math.min(otpArray.length, OTP_LENGTH - 1);
            inputRefs.current[nextIndex]?.focus();
        } else {
            const otpArray = otp.split('');
            otpArray[index] = digit;
            const newOtp = otpArray.join('');
            setOtp(newOtp);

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
                // TODO: Call verification API
                const correctOtp = '0000';

                if (otp === correctOtp) {
                    // Success - navigate to SetupProfile
                    navigation.replace('SetupProfile', { email });
                } else {
                    // Error
                    setIsError(true);
                    setOtp('');
                    setShowErrorToast(true);
                    inputRefs.current[0]?.focus();

                    setTimeout(() => {
                        setIsError(false);
                        setShowErrorToast(false);
                    }, 1500);
                }
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleResendOTP = () => {
        // TODO: Call resend OTP API
        setResendTimer(60);
        setOtp('');
        setIsError(false);
        inputRefs.current[0]?.focus();
    };

    const emailDisplay = email.replace(/(.{2})(.*)(@.*)/, '$1***$3');

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <StatusBar style="dark" />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={[styles.content, { paddingTop: insets.top + 20 }]}>
                    <View style={styles.headerContainer}>
                        <TouchableOpacity
                            style={[styles.backBtn, isRTL && styles.backBtnRTL]}
                            onPress={() => navigation.goBack()}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="chevron-back" size={16} color="#000" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>{t('Verify Your Email')}</Text>
                    </View>

                    <View style={styles.contactInfoContainer}>
                        <Text style={styles.contactInfoLabel}>{t('We sent a 4-digit code to')}</Text>
                        <Text style={styles.contactValue}>{emailDisplay}</Text>
                    </View>

                    <View style={styles.otpContainer}>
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
                                            focusedIndex === index && !isError && styles.otpInputFocused,
                                            otp[index] && !isError && styles.otpInputFilled,
                                            (focusedIndex === index || otp[index]) && !isError && { borderColor: primaryColor },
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

                        {showErrorToast && (
                            <View style={styles.inlineAlert}>
                                <Ionicons name="alert-circle" size={18} color="#F43F42" />
                                <Text style={styles.inlineAlertText}>{t('Wrong code, please try again')}</Text>
                            </View>
                        )}

                        <View style={[styles.resendContainer, isRTL && styles.rowReverse]}>
                            <Text style={styles.resendText}>{t("Didn't receive the code? ")}</Text>
                            <TouchableOpacity onPress={handleResendOTP} disabled={resendTimer > 0}>
                                <Text style={[
                                    styles.resendLink,
                                    { color: primaryColor },
                                    resendTimer > 0 && styles.resendLinkDisabled
                                ]}>
                                    {resendTimer > 0 ? `${t('Resend in')} ${resendTimer}s` : t('Resend Code')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={{ flex: 1 }} />

                    <TouchableOpacity
                        style={[
                            styles.verifyBtn,
                            { backgroundColor: primaryColor },
                            (otp.length !== OTP_LENGTH || isLoading) && styles.verifyBtnDisabled,
                        ]}
                        onPress={handleVerify}
                        disabled={otp.length !== OTP_LENGTH || isLoading}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.verifyBtnText}>
                            {isLoading ? t('Verifying...') : t('Verify')}
                        </Text>
                    </TouchableOpacity>

                    <View style={{ height: insets.bottom + 20 }} />
                </View>
            </KeyboardAvoidingView>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 66,
        position: 'relative',
        height: 34,
    },
    backBtn: {
        position: 'absolute',
        left: 0,
        zIndex: 1,
        width: 34,
        height: 34,
        borderRadius: 9999,
        backgroundColor: '#ECEFF2',
        alignItems: 'center',
        justifyContent: 'center',
    },
    backBtnRTL: {
        left: undefined,
        right: 0,
        transform: [{ rotate: '180deg' }],
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        letterSpacing: 0,
        lineHeight: 22,
    },
    contactInfoContainer: {
        alignItems: 'center',
        marginBottom: 41,
        gap: 8,
    },
    contactInfoLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#859BAB',
        textAlign: 'center',
        lineHeight: 22,
    },
    contactValue: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#000000',
        letterSpacing: -0.4316,
        lineHeight: 28,
    },
    otpContainer: {
        gap: 16,
        marginBottom: 48,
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
        justifyContent: 'center',
    },
    otpInputWrapper: {
        flex: 1,
        maxWidth: 60,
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
    otpInputFocused: {
        borderColor: '#D5DDE2',
        backgroundColor: '#F0F2FF',
    },
    otpInputFilled: {
        borderColor: '#D5DDE2',
        backgroundColor: '#FFFFFF',
    },
    otpInputError: {
        borderColor: '#F43F42',
        borderWidth: 2,
        backgroundColor: '#F9FAFB',
        color: '#F43F42',
    },
    inlineAlert: {
        marginTop: 16,
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: '#FEE2E2',
    },
    inlineAlertText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#111827',
    },
    verifyBtn: {
        width: '100%',
        backgroundColor: '#CBD5E1',
        height: 44,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    verifyBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        lineHeight: 20,
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    rowReverse: {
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
        color: '#22292F',
        lineHeight: 22,
        textDecorationLine: 'underline',
    },
    resendLinkDisabled: {
        opacity: 0.5,
    },
    verifyBtnDisabled: {
        opacity: 0.5,
    },
});
