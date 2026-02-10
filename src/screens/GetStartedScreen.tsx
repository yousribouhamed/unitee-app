import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    LayoutAnimation,
    UIManager,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

type NavigationProp = StackNavigationProp<RootStackParamList, 'GetStarted'>;

export default function GetStartedScreen() {
    const navigation = useNavigation<NavigationProp>();
    const insets = useSafeAreaInsets();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isPasswordFocused, setIsPasswordFocused] = useState(false);

    // Validation
    const hasMinLength = password.length >= 8;
    const hasNumber = /\d/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasUpperCase = /[A-Z]/.test(password);

    const RequirementItem = ({ label, met }: { label: string; met: boolean }) => (
        <View style={styles.reqItem}>
            <Ionicons
                name={met ? "checkmark-outline" : "close-outline"}
                size={16}
                color={met ? "#4CAF50" : "#668091"}
            />
            <Text style={[styles.reqText, met && styles.reqTextMet]}>{label}</Text>
        </View>
    );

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
                    {/* ── Header: Back + Title ── */}
                    <View style={styles.headerRow}>
                        <TouchableOpacity
                            style={styles.backBtn}
                            onPress={() => navigation.goBack()}
                        >
                            <Ionicons name="chevron-back" size={16} color="#000" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Get Started</Text>
                    </View>

                    {/* ── Stepper (2 steps, step 1 active) ── */}
                    <View style={styles.stepperRow}>
                        <View style={[styles.stepperDot, styles.stepperActive]} />
                        <View style={[styles.stepperDot, styles.stepperDefault]} />
                    </View>

                    {/* ── Form Fields ── */}
                    <View style={styles.fieldsContainer}>
                        {/* Email */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Email Address</Text>
                            <View style={styles.inputBox}>
                                <TextInput
                                    style={styles.inputText}
                                    placeholder=""
                                    placeholderTextColor="#859bab"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        {/* Password */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Password</Text>
                            <View style={[styles.inputBox, isPasswordFocused && styles.inputBoxFocused]}>
                                <TextInput
                                    style={styles.inputText}
                                    placeholder=""
                                    placeholderTextColor="#859bab"
                                    value={password}
                                    onChangeText={(text) => {
                                        setPassword(text);
                                        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                                    }}
                                    secureTextEntry={!showPassword}
                                    onFocus={() => {
                                        setIsPasswordFocused(true);
                                        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                                    }}
                                    onBlur={() => {
                                        setIsPasswordFocused(false);
                                    }}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                >
                                    <Ionicons
                                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                        size={16}
                                        color="#859bab"
                                    />
                                </TouchableOpacity>
                            </View>

                            {/* Password Requirements (visible when focused or has content) */}
                            {(isPasswordFocused || password.length > 0) && (
                                <View style={styles.requirementsContainer}>
                                    <View style={styles.divider} />
                                    <Text style={styles.reqHeader}>Enter a password. Must contain:</Text>
                                    <View style={styles.reqList}>
                                        <RequirementItem label="At least 8 characters" met={hasMinLength} />
                                        <RequirementItem label="At least 1 number" met={hasNumber} />
                                        <RequirementItem label="At least 1 lowercase letter" met={hasLowerCase} />
                                        <RequirementItem label="At least 1 uppercase letter" met={hasUpperCase} />
                                    </View>
                                </View>
                            )}
                        </View>

                        {/* Confirm Password */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Confirm Password</Text>
                            <View style={styles.inputBox}>
                                <TextInput
                                    style={styles.inputText}
                                    placeholder=""
                                    placeholderTextColor="#859bab"
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showConfirmPassword}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                >
                                    <Ionicons
                                        name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                                        size={16}
                                        color="#859bab"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </ScrollView>

                {/* ── Bottom Buttons (pinned) ── */}
                <View style={[styles.bottomButtons, { paddingBottom: insets.bottom + 8 }]}>
                    {/* Next – Primary */}
                    <TouchableOpacity style={styles.nextBtn} activeOpacity={0.85}>
                        <Text style={styles.nextBtnText}>Next</Text>
                    </TouchableOpacity>

                    {/* Sign In with Mobile Number – Neutral */}
                    <TouchableOpacity style={styles.mobileBtn} activeOpacity={0.85}>
                        <Ionicons name="phone-portrait-outline" size={16} color="#fff" style={{ marginRight: 8 }} />
                        <Text style={styles.mobileBtnText}>Sign In with Mobile Number</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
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
        gap: 66,
        marginBottom: 32,
    },
    backBtn: {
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
        backgroundColor: '#3F52FF',
    },
    stepperDefault: {
        backgroundColor: '#D5DDE2',
    },

    /* Fields */
    fieldsContainer: {
        gap: 16,
    },
    fieldGroup: {
        gap: 8, // Changed from 12 to 8 as requested
    },
    fieldLabel: {
        fontSize: 14,
        fontWeight: '600',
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
    },
    inputBoxFocused: {
        borderColor: '#3F52FF', // Highlight when focused
        backgroundColor: '#FFFFFF',
    },
    inputText: {
        flex: 1,
        fontSize: 16,
        color: '#000000', // Ensure black text
        height: '100%',
    },

    /* Password Requirements */
    requirementsContainer: {
        marginTop: 4,
        gap: 12,
    },
    divider: {
        height: 1,
        backgroundColor: '#ECEFF2',
        width: '100%',
    },
    reqHeader: {
        fontSize: 14,
        fontWeight: '500',
        color: '#000000',
    },
    reqList: {
        gap: 6,
    },
    reqItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    reqText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#668091',
        letterSpacing: -0.25,
    },
    reqTextMet: {
        color: '#4CAF50', // Green when met
    },

    /* Bottom Buttons */
    bottomButtons: {
        paddingHorizontal: 20,
        gap: 8,
        marginTop: 20,
    },
    nextBtn: {
        backgroundColor: '#3F52FF',
        height: 50,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    nextBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    mobileBtn: {
        backgroundColor: '#11295A',
        height: 50,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    mobileBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
