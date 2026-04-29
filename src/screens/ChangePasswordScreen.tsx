import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    Dimensions,
    TextInput,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { Host, Button } from '@expo/ui/swift-ui';
import { frame, clipShape } from '@expo/ui/swift-ui/modifiers';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

const { width } = Dimensions.get('window');

/* ── Assets (reused) ── */
const headerBgImage = require('../../assets/profile/header-bg.png');

/* ── SVG Icons ── */
const backArrowSvg = `<svg viewBox="0 0 5.5 9.5" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Vector" d="M4.75 8.75L0.75 4.75L4.75 0.75" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const checkIconSvg = `<svg viewBox="0 0 12.1667 8.83333" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Vector" d="M11.4167 0.75L4.08333 8.08333L0.75 4.75" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// Gray Lock Icon
const lockIconGraySvg = `<svg viewBox="0 0 15 16" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Vector" d="M11.25 6H3.75C2.92157 6 2.25 6.67157 2.25 7.5V13C2.25 13.8284 2.92157 14.5 3.75 14.5H11.25C12.0784 14.5 12.75 13.8284 12.75 13V7.5C12.75 6.67157 12.0784 6 11.25 6Z" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path id="Vector_2" d="M11.25 6V3.75C11.25 2.75544 10.8549 1.80161 10.1517 1.09835C9.44839 0.395088 8.49456 0 7.5 0C6.50544 0 5.55161 0.395088 4.84835 1.09835C4.14509 1.80161 3.75 2.75544 3.75 3.75V6" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// Gray Eye Icon
const eyeIconGraySvg = `<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Vector" d="M0.75 8C0.75 8 3.375 2.75 8 2.75C12.625 2.75 15.25 8 15.25 8C15.25 8 12.625 13.25 8 13.25C3.375 13.25 0.75 8 0.75 8Z" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path id="Vector_2" d="M8 10.25C9.24264 10.25 10.25 9.24264 10.25 8C10.25 6.75736 9.24264 5.75 8 5.75C6.75736 5.75 5.75 6.75736 5.75 8C5.75 9.24264 6.75736 10.25 8 10.25Z" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// Green Check Icon (for list)
const checkIconGreenSvg = `<svg viewBox="0 0 9 7" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Vector" d="M8.25 0.75L3.375 5.625L0.75 3" stroke="#10A949" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// Strength Bar (as static SVG for now, or dynamic?)
// The design has it as an image. I'll read the svg content or just assume a simple bar.
// Actually I downloaded it as strength-bar.svg. I'll include it.
// Wait, for 3 bars, I can just render 3 View bars.
// Design shows: Green, Green, Green (Full strength). I'll replicate that.

export default function ChangePasswordScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const canUseSwiftUiBackButton = Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient';

    const [currentPassword, setCurrentPassword] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Validation
    const hasMinLength = password.length >= 8;
    const hasNumber = /\d/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasUpperCase = /[A-Z]/.test(password);

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Header */}
            <View style={styles.headerContainer}>
                <Image
                    source={headerBgImage}
                    style={styles.headerBgImage}
                    resizeMode="cover"
                />
                <View style={[styles.headerOverlay, { backgroundColor: primaryColor }]} />

                <View style={[styles.headerContentWrapper, { paddingTop: insets.top }]}>
                    <View style={styles.headerTopRow}>
                        {canUseSwiftUiBackButton ? (
                            <Host style={styles.swiftUiBackHost}>
                                <Button
                                    variant="glass"
                                    systemImage={isRTL ? 'chevron.right' : 'chevron.left'}
                                    modifiers={[frame({ width: 44, height: 44 }), clipShape('circle')]}
                                    onPress={() => navigation.goBack()}
                                />
                            </Host>
                        ) : (
                            <BlurView intensity={55} tint="light" style={styles.backButtonGlass}>
                                <TouchableOpacity
                                    style={styles.backButton}
                                    onPress={() => navigation.goBack()}
                                    activeOpacity={0.75}
                                >
                                    <SvgXml
                                        xml={backArrowSvg}
                                        width={6}
                                        height={10}
                                        style={isRTL ? { transform: [{ rotate: '180deg' }] } : undefined}
                                    />
                                </TouchableOpacity>
                            </BlurView>
                        )}

                        <Text style={styles.headerTitle}>{t('Change Password')}</Text>

                        <BlurView intensity={55} tint="light" style={styles.backButtonGlass}>
                            <TouchableOpacity
                                style={styles.backButton}
                                activeOpacity={0.75}
                                onPress={() => { }} // Handle submit
                            >
                                <SvgXml xml={checkIconSvg} width={12} height={9} />
                            </TouchableOpacity>
                        </BlurView>
                    </View>
                </View>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.formContainer}>

                        {/* Current Password */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('Current Password')}</Text>
                            <View style={[styles.inputContainer, isRTL && styles.rowReverse]}>
                                <View style={styles.iconWrapper}>
                                    <SvgXml xml={lockIconGraySvg} width={16} height={16} />
                                </View>
                                <TextInput
                                    style={styles.input}
                                    value={currentPassword}
                                    onChangeText={setCurrentPassword}
                                    secureTextEntry={!showCurrentPassword}
                                    placeholder={t('Enter current password')}
                                    placeholderTextColor="#859BAB"
                                />
                                {/* Design doesn't show eye for current password, only for new/confirm. Node 1320:30202 doesn't have eye. */}
                            </View>
                        </View>

                        {/* New Password */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('Password')}</Text>
                            <View style={[styles.inputContainer, isRTL && styles.rowReverse]}>
                                <View style={styles.iconWrapper}>
                                    <SvgXml xml={lockIconGraySvg} width={16} height={16} />
                                </View>
                                <TextInput
                                    style={styles.input}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    placeholder={t('Enter new password')}
                                    placeholderTextColor="#859BAB"
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    style={styles.eyeButton}
                                >
                                    <SvgXml xml={eyeIconGraySvg} width={16} height={16} />
                                </TouchableOpacity>
                            </View>

                            {/* Strength Meter */}
                            {/* Three bars. If password has content. */}
                            {password.length > 0 && (
                                <View style={styles.strengthMeter}>
                                    {/* Simple logic for demo: 3 bars. 1 red, 2 yellow, 3 green? Design shows 3 green.
                                         I'll just show 3 bars that fill up based on validation count. 
                                         4 validations. 1-2: 1 bar. 3: 2 bars. 4: 3 bars + green.
                                     */}
                                    <View style={[styles.bar, (hasMinLength || hasNumber) ? styles.barFilled : styles.barEmpty]} />
                                    <View style={[styles.bar, (hasMinLength && hasNumber && hasLowerCase) ? styles.barFilled : styles.barEmpty]} />
                                    <View style={[styles.bar, (hasMinLength && hasNumber && hasLowerCase && hasUpperCase) ? styles.barFilled : styles.barEmpty]} />
                                </View>
                            )}

                            {/* Requirements List */}
                            <View style={styles.requirementsList}>
                                <RequirementItem label={t('At least 8 characters')} isValid={hasMinLength} />
                                <RequirementItem label={t('At least 1 number')} isValid={hasNumber} />
                                <RequirementItem label={t('At least 1 lowercase letter')} isValid={hasLowerCase} />
                                <RequirementItem label={t('At least 1 uppercase letter')} isValid={hasUpperCase} />
                            </View>
                        </View>

                        {/* Confirm New Password */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('Confirm New Password')}</Text>
                            <View style={[styles.inputContainer, isRTL && styles.rowReverse]}>
                                <View style={styles.iconWrapper}>
                                    <SvgXml xml={lockIconGraySvg} width={16} height={16} />
                                </View>
                                <TextInput
                                    style={styles.input}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showConfirmPassword}
                                    placeholder={t('Confirm new password')}
                                    placeholderTextColor="#859BAB"
                                />
                                <TouchableOpacity
                                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                    style={styles.eyeButton}
                                >
                                    <SvgXml xml={eyeIconGraySvg} width={16} height={16} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Update Button */}
                        <TouchableOpacity
                            style={[styles.updateButton, { backgroundColor: primaryColor }]}
                            activeOpacity={0.8}
                            onPress={() => { }}
                        >
                            <Text style={styles.updateButtonText}>{t('Update Password')}</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

function RequirementItem({ label, isValid }: { label: string; isValid: boolean }) {
    const { isRTL } = useLocalization();
    return (
        <View style={[styles.reqItem, isRTL && styles.rowReverse]}>
            <View style={styles.reqIcon}>
                {isValid && <SvgXml xml={checkIconGreenSvg} width={9} height={7} />}
            </View>
            <Text style={[styles.reqText, isValid && styles.reqTextValid]}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    /* Header (Same as ChangeEmailScreen) */
    headerContainer: {
        height: 132,
        width: '100%',
        position: 'relative',
        marginBottom: 24,
    },
    headerBgImage: {
        ...StyleSheet.absoluteFillObject,
        width: undefined,
        height: undefined,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    headerOverlay: {
        ...StyleSheet.absoluteFillObject,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        opacity: 0.78,
    },
    headerContentWrapper: {
        flex: 1,
        justifyContent: 'flex-start',
    },
    headerTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 10,
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    swiftUiBackHost: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    backButtonGlass: {
        width: 34,
        height: 34,
        borderRadius: 17,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.45)',
        backgroundColor: 'rgba(255,255,255,0.12)',
    },
    backButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },

    /* Content */
    scrollContent: {
        flexGrow: 1,
    },
    formContainer: {
        paddingHorizontal: 16,
        gap: 24, // Spacing between input groups
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#22292F',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12, // Gap 8px + padding
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 8,
        gap: 8,
        height: 44, // Design says 44px
    },
    iconWrapper: {
        width: 16,
        height: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    eyeButton: {
        padding: 4,
    },
    input: {
        flex: 1,
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold', // Inputs use Bold?
        color: '#22292F',
        height: '100%',
    },

    /* Strength Meter */
    strengthMeter: {
        flexDirection: 'row',
        gap: 4, // Spacing between bars
        marginTop: 12, // From input to meter
    },
    bar: {
        flex: 1,
        height: 4,
        borderRadius: 2,
    },
    barEmpty: {
        backgroundColor: '#D5DDE2', // Gray 200
    },
    barFilled: {
        backgroundColor: '#10A949', // Success 600
    },

    /* Requirements */
    requirementsList: {
        marginTop: 12, // From meter to list (or from input if no meter)
        gap: 6,
    },
    reqItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    reqIcon: {
        width: 16,
        height: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    reqText: {
        fontSize: 12,
        fontFamily: 'Inter_400Regular', // Use Inter as per design context
        color: '#859BAB', // Gray 400? Or Success? Design context says Success 600 for VALID ones. Invalid usually gray?
        // Let's assume gray for invalid, green for valid.
    },
    reqTextValid: {
        color: '#10A949',
    },

    /* Button */
    updateButton: {
        backgroundColor: '#CBD5E1',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 24,
    },
    updateButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
});
