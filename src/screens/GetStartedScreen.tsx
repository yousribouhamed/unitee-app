import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    LayoutAnimation,
    UIManager,
    ImageBackground,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import PasswordRequirements from '../components/PasswordRequirements';
import ErrorInputField from '../components/ErrorInputField';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';
import { useAppConfig } from '../services/AppConfigContext';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

type NavigationProp = StackNavigationProp<RootStackParamList, 'GetStarted'>;

let LiquidGlassView: any = null;
let isLiquidGlassSupported = false;
if (Platform.OS === 'ios') {
    try {
        const liquidGlass = require('@callstack/liquid-glass');
        LiquidGlassView = liquidGlass.LiquidGlassView;
        isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
    } catch (e) {
        // Liquid Glass not available
    }
}

export default function GetStartedScreen() {
    const navigation = useNavigation<NavigationProp>();
    const insets = useSafeAreaInsets();
    const { t, isRTL, language, setLanguage } = useLocalization();
    const { primaryColor } = useTheme();
    const { config } = useAppConfig();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isPasswordFocused, setIsPasswordFocused] = useState(false);
    const [touchedEmail, setTouchedEmail] = useState(false);
    const [touchedConfirmPassword, setTouchedConfirmPassword] = useState(false);

    // Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isEmailValid = emailRegex.test(email);
    const hasMinLength = password.length >= 8;
    const hasNumber = /\d/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasUpperCase = /[A-Z]/.test(password);
    const isPasswordValid = hasMinLength && hasNumber && hasLowerCase && hasUpperCase;
    const isConfirmPasswordValid = password === confirmPassword && confirmPassword.length > 0;
    const isFormValid = isEmailValid && isPasswordValid && isConfirmPasswordValid;

    // Error messages
    const emailError = touchedEmail && email && !isEmailValid ? t('Please enter a valid email address') : '';
    const confirmPasswordError =
        touchedConfirmPassword && confirmPassword && password !== confirmPassword
            ? t('Passwords must match')
            : '';


    const containerContent = (
        <>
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
                    {/* ── Header: Back + Title ── */}
                    <View style={styles.headerRow}>
                        <TouchableOpacity
                            style={[styles.backBtn, isRTL && styles.backBtnRTL]}
                            onPress={() => navigation.goBack()}
                        >
                            <Ionicons name="chevron-back" size={16} color="#000" />
                        </TouchableOpacity>
                        <View style={[styles.languageSwitchWrap, isRTL && styles.languageSwitchWrapRTL]}>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => setLanguage(language === 'en' ? 'ar' : 'en')}
                            >
                                {Platform.OS === 'ios' && LiquidGlassView && isLiquidGlassSupported ? (
                                    <LiquidGlassView style={styles.languageSwitchButton} effect="clear" interactive>
                                        <Text style={styles.languageSwitchText}>{language === 'ar' ? t('العربية') : t('English')}</Text>
                                    </LiquidGlassView>
                                ) : (
                                    <View style={styles.languageSwitchButtonFallback}>
                                        <Text style={styles.languageSwitchText}>{language === 'ar' ? t('العربية') : t('English')}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.headerTitle}>{t('Get Started')}</Text>
                    </View>

                    {/* ── Stepper (2 steps, step 1 active) ── */}
                    <View style={styles.stepperRow}>
                        <View style={[styles.stepperDot, styles.stepperActive, { backgroundColor: primaryColor }]} />
                        <View style={[styles.stepperDot, styles.stepperDefault]} />
                    </View>

                    {/* ── Form Fields ── */}
                    <View style={styles.fieldsContainer}>
                        {/* Email */}
                        <ErrorInputField
                            label={t('Email Address')}
                            value={email}
                            onChangeText={setEmail}
                            placeholder={t('Email Address')}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            onBlur={() => setTouchedEmail(true)}
                            error={emailError}
                            isRequired={true}
                        />

                        {/* Password */}
                        <View style={styles.fieldGroup}>
                            <ErrorInputField
                                label={t('Password')}
                                value={password}
                                onChangeText={(text) => {
                                    setPassword(text);
                                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                                }}
                                autoComplete="off"
                                textContentType="none"
                                importantForAutofill="no"
                                secureTextEntry={true}
                                isPasswordVisible={showPassword}
                                showPasswordToggle={true}
                                onPasswordToggle={() => setShowPassword(!showPassword)}
                                onFocus={() => {
                                    setIsPasswordFocused(true);
                                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                                }}
                                onBlur={() => {
                                    setIsPasswordFocused(false);
                                }}
                                placeholder={t('Create a password')}
                                isRequired={true}
                            />

                            {/* Password Strength Meter */}
                            {password.length > 0 && (
                                <View style={styles.strengthMeterContainer}>
                                    <PasswordStrengthMeter password={password} />
                                </View>
                            )}

                            {/* Password Requirements (visible when focused or has content) */}
                            <PasswordRequirements
                                password={password}
                                isVisible={isPasswordFocused || password.length > 0}
                            />
                        </View>

                        {/* Confirm Password */}
                        <ErrorInputField
                            label={t('Confirm Password')}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            autoComplete="off"
                            textContentType="none"
                            importantForAutofill="no"
                            secureTextEntry={true}
                            isPasswordVisible={showConfirmPassword}
                            showPasswordToggle={true}
                            onPasswordToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                            onBlur={() => setTouchedConfirmPassword(true)}
                            error={confirmPasswordError}
                            placeholder={t('Re-enter your password')}
                            isRequired={true}
                        />
                    </View>
                </ScrollView>

                {/* ── Bottom Buttons (pinned) ── */}
                <View style={[styles.bottomButtons, { paddingBottom: insets.bottom + 8 }]}>
                    {/* Next – Primary */}
                    <TouchableOpacity
                        style={[styles.nextBtn, { backgroundColor: primaryColor }, !isFormValid && styles.disabledBtn]}
                        activeOpacity={0.85}
                        disabled={!isFormValid}
                        onPress={() =>
                            isFormValid &&
                            navigation.navigate('EmailOTPVerification', { email })
                        }
                    >
                        <Text style={styles.nextBtnText}>{t('Next')}</Text>
                    </TouchableOpacity>

                    {/* Sign In with Mobile Number – Neutral */}
                    <TouchableOpacity
                        style={[styles.mobileBtn, isRTL && styles.rowReverse]}
                        activeOpacity={0.85}
                        onPress={() => navigation.navigate('PhoneSignIn')}
                    >
                        <Ionicons
                            name="phone-portrait-outline"
                            size={16}
                            color="#fff"
                            style={isRTL ? styles.iconMarginLeft : styles.iconMarginRight}
                        />
                        <Text style={styles.mobileBtnText}>{t('Sign In with Mobile Number')}</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </>
    );

    // Use ImageBackground if background image is available
    if (config?.getstartedBackgroundImage) {
        return (
            <ImageBackground
                source={{ uri: config.getstartedBackgroundImage }}
                style={styles.container}
                resizeMode="cover"
            >
                <View style={{ flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
                    {containerContent}
                </View>
            </ImageBackground>
        );
    }

    // Default: just return the container without background
    return (
        <View style={styles.container}>
            {containerContent}
        </View>
    );
}

/* ─── Figma-exact styles (node 25:373 & 3202:2048) ─── */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        paddingHorizontal: 20,
    },

    /* Header */
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center', // Center content
        marginBottom: 32,
        position: 'relative', // For absolute positioning of children
    },
    backBtn: {
        position: 'absolute', // Take out of flow to center title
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
    languageSwitchWrap: {
        position: 'absolute',
        right: 0,
        zIndex: 1,
    },
    languageSwitchWrapRTL: {
        right: undefined,
        left: 0,
    },
    languageSwitchButton: {
        minWidth: 78,
        height: 34,
        paddingHorizontal: 12,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    languageSwitchButtonFallback: {
        minWidth: 78,
        height: 34,
        paddingHorizontal: 12,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(236,239,242,0.8)',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.06)',
    },
    languageSwitchText: {
        color: '#1D2939',
        fontSize: 13,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },

    /* Stepper */
    stepperRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 32,
    },
    stepperDot: {
        flex: 1,
        height: 6,
        borderRadius: 100,
    },
    stepperActive: {
        backgroundColor: '#CBD5E1',
    },
    stepperDefault: {
        backgroundColor: '#D5DDE2',
    },

    /* Fields */
    fieldsContainer: {
        gap: 16,
    },
    fieldGroup: {
        gap: 8,
    },

    /* Password Strength Meter */
    strengthMeterContainer: {
        marginTop: 8,
        marginBottom: 12,
    },

    /* Bottom Buttons */
    bottomButtons: {
        paddingHorizontal: 20,
        gap: 8,
        marginTop: 20,
    },
    nextBtn: {
        backgroundColor: '#CBD5E1',
        height: 44,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    nextBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    disabledBtn: {
        opacity: 0.5,
    },
    mobileBtn: {
        backgroundColor: '#11295A',
        height: 44,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    iconMarginRight: {
        marginRight: 8,
    },
    iconMarginLeft: {
        marginLeft: 8,
    },
    mobileBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
});
