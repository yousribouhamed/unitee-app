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
    ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Toast from '../components/Toast';
import { useLocalization } from '../localization/LocalizationContext';

type NavigationProp = StackNavigationProp<RootStackParamList, 'EmailOTPVerification'>;
type RoutePropType = RouteProp<RootStackParamList, 'EmailOTPVerification'>;

const OTP_LENGTH = 4;

export default function EmailOTPVerificationScreen() {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<RoutePropType>();
    const insets = useSafeAreaInsets();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const { t, isRTL } = useLocalization();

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
        <View style={styles.container}>
            <StatusBar style="dark" />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={[
                        styles.scrollContent,
                        { paddingTop: insets.top + 20 },
                    ]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Back Button */}
                    <TouchableOpacity
                        style={[styles.backBtn, isRTL && styles.backBtnRTL]}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="chevron-back" size={16} color="#000" />
                    </TouchableOpacity>

                    {/* Header */}
                    <Text style={styles.header}>{t('Verify Your Email')}</Text>

                    {/* Description */}
                    <Text style={styles.description}>
                        {t('We sent a 4-digit code to')} {emailDisplay}
                    </Text>

                    {/* OTP Inputs */}
                    <View style={styles.otpContainer}>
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
                                        ]}
                                        placeholder="•"
                                        placeholderTextColor="#D5DDE2"
                                        value={otp[index] || ''}
                                        onChangeText={(text) => handleOtpChange(text, index)}
                                        onKeyPress={(e) => handleKeyPress(e, index)}
                                        onFocus={() => setFocusedIndex(index)}
                                        onBlur={() => setFocusedIndex(null)}
                                        keyboardType="number-pad"
                                        maxLength={1}
                                        editable={!isLoading}
                                    />
                                </View>
                            ))}
                        </View>

                        {/* Error Message */}
                        {isError && (
                            <Text style={styles.errorText}>
                                {t('Wrong code, please try again')}
                            </Text>
                        )}
                    </View>

                    {/* Verify Button */}
                    <TouchableOpacity
                        style={[
                            styles.verifyBtn,
                            (otp.length !== OTP_LENGTH || isLoading) && styles.disabledBtn,
                        ]}
                        onPress={handleVerify}
                        disabled={otp.length !== OTP_LENGTH || isLoading}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.verifyBtnText}>
                            {isLoading ? t('Verifying...') : t('Verify')}
                        </Text>
                    </TouchableOpacity>

                    {/* Resend OTP */}
                    <View style={[styles.resendContainer, isRTL && styles.rowReverse]}>
                        <Text style={styles.resendText}>{t("Didn't receive the code? ")}</Text>
                        <TouchableOpacity
                            onPress={handleResendOTP}
                            disabled={resendTimer > 0}
                        >
                            <Text
                                style={[
                                    styles.resendLink,
                                    resendTimer > 0 && styles.resendLinkDisabled,
                                ]}
                            >
                                {resendTimer > 0
                                    ? `${t('Resend in')} ${resendTimer}s`
                                    : t('Resend Code')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Toast */}
            {showErrorToast && (
                <Toast
                    message={t('Wrong code, please try again')}
                    type="error"
                    duration={1500}
                    onDismiss={() => setShowErrorToast(false)}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        paddingHorizontal: 20,
    },
    backBtn: {
        width: 34,
        height: 34,
        borderRadius: 9999,
        backgroundColor: '#ECEFF2',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    backBtnRTL: {
        alignSelf: 'flex-end',
        transform: [{ rotate: '180deg' }],
    },
    header: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#000000',
        marginBottom: 12,
        lineHeight: 32,
    },
    description: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#668091',
        marginBottom: 32,
        lineHeight: 24,
    },
    otpContainer: {
        marginBottom: 32,
    },
    otpInputsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        marginBottom: 12,
    },
    otpInputWrapper: {
        flex: 1,
    },
    otpInput: {
        height: 56,
        borderWidth: 2,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        backgroundColor: '#F9FAFB',
        fontSize: 24,
        fontFamily: 'InstrumentSans_600SemiBold',
        textAlign: 'center',
        color: '#000000',
    },
    otpInputFocused: {
        borderColor: '#3F52FF',
        backgroundColor: '#FFFFFF',
    },
    otpInputError: {
        borderColor: '#F43F42',
        backgroundColor: '#FFF5F5',
    },
    errorText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#F43F42',
        textAlign: 'center',
    },
    verifyBtn: {
        backgroundColor: '#3F52FF',
        height: 44,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    disabledBtn: {
        opacity: 0.5,
    },
    verifyBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    resendText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#668091',
    },
    resendLink: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#3F52FF',
    },
    resendLinkDisabled: {
        opacity: 0.5,
        color: '#668091',
    },
});
