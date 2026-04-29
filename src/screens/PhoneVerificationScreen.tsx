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

type NavigationProp = StackNavigationProp<RootStackParamList, 'PhoneVerification'>;
type RoutePropType = RouteProp<RootStackParamList, 'PhoneVerification'>;

const OTP_LENGTH = 4;

export default function PhoneVerificationScreen() {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<RoutePropType>();
    const insets = useSafeAreaInsets();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();

    // Get phone number from route params, or use default
    const phoneNumber = route.params?.phoneNumber || '+971 50562272193';

    const [otp, setOtp] = useState('');
    const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
    const [isError, setIsError] = useState(false);
    const [showErrorToast, setShowErrorToast] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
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

    const handleOtpChange = (text: string, index: number) => {
        // Clear error state when user starts typing
        if (isError) {
            setIsError(false);
            setShowErrorToast(false);
        }

        // Allow only digits
        const digit = text.replace(/\D/g, '');

        if (digit.length > 1) {
            // Handle paste
            const otpArray = digit.slice(0, OTP_LENGTH).split('');
            const newOtp = otpArray.join('');
            setOtp(newOtp);

            // Focus last input or next empty one
            const nextIndex = Math.min(otpArray.length, OTP_LENGTH - 1);
            inputRefs.current[nextIndex]?.focus();
        } else {
            // Single digit
            const otpArray = otp.split('');
            otpArray[index] = digit;
            const newOtp = otpArray.join('');
            setOtp(newOtp);

            // Auto-move to next field
            if (digit && index < OTP_LENGTH - 1) {
                inputRefs.current[index + 1]?.focus();
            }
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            // Move to previous field on backspace if current is empty
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async () => {
        if (otp.length === OTP_LENGTH) {
            setIsLoading(true);
            try {
                // TODO: Call verification API
                // For now, simulate validation - correct OTP is "1234"
                const correctOtp = '1234';

                if (otp === correctOtp) {
                    // Success - navigate to next screen
                    navigation.navigate('Login');
                } else {
                    // Wrong OTP
                    setIsError(true);
                    setShowErrorToast(true);

                    // Clear OTP and reset after a delay
                    setTimeout(() => {
                        setOtp('');
                        setIsError(false);
                        inputRefs.current[0]?.focus();
                    }, 1500);
                }
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleResendCode = () => {
        setOtp('');
        inputRefs.current[0]?.focus();
        // TODO: Call resend OTP API
        console.log('Resending OTP');
    };

    const handleBack = () => {
        navigation.goBack();
    };

    const isOtpComplete = otp.length === OTP_LENGTH;

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <StatusBar style="dark" />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={[styles.content, { paddingTop: insets.top + 20 }]}>
                    {/* ── Header: Back + Title ── */}
                    <View style={styles.headerContainer}>
                        <TouchableOpacity
                            style={[styles.backBtn, isRTL && styles.backBtnRTL]}
                            onPress={handleBack}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="chevron-back" size={16} color="#000" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>{t('Verify your phone')}</Text>
                    </View>

                    {/* ── Phone Info ── */}
                    <View style={styles.phoneInfoContainer}>
                        <Text style={styles.phoneInfoLabel}>{t('We sent a verification code to')}</Text>
                        <Text style={styles.phoneNumber}>{phoneNumber}</Text>
                    </View>

                    {/* ── OTP Input ── */}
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
                                <Text style={styles.inlineAlertText}>{t('Wrong OTP, Please try again')}</Text>
                            </View>
                        )}

                        {/* Resend Code Link */}
                        <View style={[styles.resendContainer, isRTL && styles.rowReverse]}>
                            <Text style={styles.resendText}>{t("Didn't receive the code? ")}</Text>
                            <TouchableOpacity onPress={handleResendCode}>
                                <Text style={[styles.resendLink, { color: primaryColor }]}>{t('Resend Code')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={{ flex: 1 }} />

                    {/* ── Verify Button ── */}
                    <TouchableOpacity
                        style={[
                            styles.verifyBtn,
                            { backgroundColor: primaryColor },
                            (!isOtpComplete || isLoading) && styles.verifyBtnDisabled,
                        ]}
                        onPress={handleVerify}
                        activeOpacity={0.85}
                        disabled={!isOtpComplete || isLoading}
                    >
                        <Text style={styles.verifyBtnText}>{t('Verify')}</Text>
                    </TouchableOpacity>

                    {/* Safe Area bottom padding */}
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

    /* ── Header ── */
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center', // Center content
        marginBottom: 66,
        position: 'relative', // For absolute positioning of back button
        height: 34, // Ensure height matches button for alignment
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

    /* ── Phone Info ── */
    phoneInfoContainer: {
        alignItems: 'center',
        marginBottom: 41,
        gap: 8,
    },
    phoneInfoLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#859BAB',
        textAlign: 'center',
        lineHeight: 22,
    },
    phoneNumber: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#000000',
        letterSpacing: -0.4316,
        lineHeight: 28,
    },

    /* ── OTP Input ── */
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

    /* ── Resend Code ── */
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

    /* ── Verify Button ── */
    verifyBtn: {
        width: '100%',
        height: 44,
        backgroundColor: '#CBD5E1',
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
    verifyBtnDisabled: {
        opacity: 0.5,
    },
});
