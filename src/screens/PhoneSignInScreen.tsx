import React, { useState, useRef } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

type NavigationProp = StackNavigationProp<RootStackParamList, 'GetStarted'>;

const COUNTRY_CODE = '+971';
const PHONE_PLACEHOLDER = '+971 XXXXXXX';

export default function PhoneSignInScreen() {
    const navigation = useNavigation<NavigationProp>();
    const insets = useSafeAreaInsets();
    const [phoneNumber, setPhoneNumber] = useState('');
    const fadeAnim = useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        // Fade in animation
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, []);

    const handlePhoneChange = (text: string) => {
        // Allow only digits
        const digits = text.replace(/\D/g, '');
        // Limit to 9 digits (after country code +971)
        if (digits.length <= 9) {
            setPhoneNumber(digits);
        }
    };

    const handleNext = () => {
        if (phoneNumber.length === 9) {
            // Navigate to OTP verification screen with phone number
            const fullPhoneNumber = `${COUNTRY_CODE} ${phoneNumber}`;
            navigation.navigate('PhoneVerification', { phoneNumber: fullPhoneNumber });
        }
    };

    const handleSignInWithEmail = () => {
        navigation.navigate('GetStarted');
    };

    const handleBack = () => {
        navigation.goBack();
    };

    const formattedPhone = phoneNumber ? `${COUNTRY_CODE} ${phoneNumber}` : PHONE_PLACEHOLDER;

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <StatusBar style="dark" />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={[styles.content, { paddingTop: insets.top + 20 }]}>
                    {/* ── Header: Back + Title ── */}
                    <View style={styles.headerRow}>
                        <TouchableOpacity
                            style={styles.backBtn}
                            onPress={handleBack}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="chevron-back" size={16} color="#000" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Get Started</Text>
                    </View>

                    {/* ── Stepper (Step 1 active, Step 2 inactive) ── */}
                    <View style={styles.stepperRow}>
                        <View style={[styles.stepperDot, styles.stepperActive]} />
                        <View style={[styles.stepperDot, styles.stepperDefault]} />
                    </View>

                    {/* ── Phone Number Label ── */}
                    <Text style={styles.fieldLabel}>Phone Number</Text>

                    {/* ── Country Code + Phone Number Input ── */}
                    <View style={styles.phoneInputContainer}>
                        {/* Country Code Selector */}
                        <View style={styles.countryCodeBox}>
                            <View style={styles.flagContainer}>
                                <Ionicons name="flag" size={24} color="#3F52FF" />
                            </View>
                            <Text style={styles.countryCode}>{COUNTRY_CODE}</Text>
                            <Ionicons name="chevron-down" size={20} color="#859BAB" />
                        </View>

                        {/* Phone Number Input */}
                        <TextInput
                            style={styles.phoneInput}
                            placeholder={PHONE_PLACEHOLDER}
                            placeholderTextColor="#859BAB"
                            value={phoneNumber}
                            onChangeText={handlePhoneChange}
                            keyboardType="phone-pad"
                            maxLength={9}
                            editable={true}
                        />
                    </View>

                    {/* Display formatted phone */}
                    <View style={styles.phoneDisplayContainer}>
                        <Ionicons name="call" size={16} color="#859BAB" />
                        <Text style={styles.phoneDisplay}>{formattedPhone}</Text>
                    </View>

                    <View style={{ flex: 1 }} />

                    {/* ── Buttons Container ── */}
                    <View style={styles.buttonsContainer}>
                        {/* Next Button */}
                        <TouchableOpacity
                            style={[
                                styles.button,
                                styles.primaryButton,
                                phoneNumber.length !== 9 && styles.buttonDisabled,
                            ]}
                            onPress={handleNext}
                            activeOpacity={0.85}
                            disabled={phoneNumber.length !== 9}
                        >
                            <Text style={styles.primaryButtonText}>Next</Text>
                        </TouchableOpacity>

                        {/* Sign In with Email Button */}
                        <TouchableOpacity
                            style={[styles.button, styles.secondaryButton]}
                            onPress={handleSignInWithEmail}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.secondaryButtonText}>Sign In with Email</Text>
                        </TouchableOpacity>
                    </View>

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
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000000',
        letterSpacing: 0,
    },

    /* ── Stepper ── */
    stepperRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 32,
    },
    stepperDot: {
        flex: 1,
        height: 6,
        borderRadius: 9999,
    },
    stepperActive: {
        backgroundColor: '#3F52FF',
    },
    stepperDefault: {
        backgroundColor: '#D5DDE2',
    },

    /* ── Field Label ── */
    fieldLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000000',
        marginBottom: 12,
        lineHeight: 22,
    },

    /* ── Phone Input Container ── */
    phoneInputContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    countryCodeBox: {
        width: 120,
        height: 44,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingHorizontal: 8,
    },
    flagContainer: {
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    countryCode: {
        fontSize: 16,
        fontWeight: '400',
        color: '#859BAB',
        flex: 1,
    },
    phoneInput: {
        flex: 1,
        height: 44,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 16,
        fontSize: 16,
        fontWeight: '400',
        color: '#000000',
        flexDirection: 'row',
        alignItems: 'center',
    },

    /* ── Phone Display ── */
    phoneDisplayContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 8,
        paddingVertical: 12,
        marginBottom: 48,
    },
    phoneDisplay: {
        fontSize: 16,
        fontWeight: '400',
        color: '#859BAB',
    },

    /* ── Buttons Container ── */
    buttonsContainer: {
        gap: 8,
    },
    button: {
        height: 44,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryButton: {
        backgroundColor: '#3F52FF',
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: '#2C3E50',
    },
    secondaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    buttonDisabled: {
        opacity: 0.5,
    },
});
