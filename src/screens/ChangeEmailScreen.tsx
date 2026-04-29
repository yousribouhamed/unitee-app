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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { Host, Button } from '@expo/ui/swift-ui';
import { frame, clipShape } from '@expo/ui/swift-ui/modifiers';
import Constants from 'expo-constants';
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

const mailIconGraySvg = `<svg viewBox="0 0 14.8335 12.1667" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Vector" d="M14.0834 2.75L8.08943 6.568C7.88602 6.68614 7.65499 6.74837 7.41976 6.74837C7.18454 6.74837 6.9535 6.68614 6.75009 6.568L0.750095 2.75M2.08343 0.75H12.7501C13.4865 0.75 14.0834 1.34695 14.0834 2.08333V10.0833C14.0834 10.8197 13.4865 11.4167 12.7501 11.4167H2.08343C1.34705 11.4167 0.750095 10.8197 0.750095 10.0833V2.08333C0.750095 1.34695 1.34705 0.75 2.08343 0.75Z" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export default function ChangeEmailScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const canUseSwiftUiBackButton = Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient';

    const [currentEmail, setCurrentEmail] = useState('rosalie.arroyo@example.com');
    const [newEmail, setNewEmail] = useState('');
    const [confirmEmail, setConfirmEmail] = useState('');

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

                        <Text style={styles.headerTitle}>{t('Change Email Address')}</Text>

                        <BlurView intensity={55} tint="light" style={styles.backButtonGlass}>
                            <TouchableOpacity
                                style={styles.backButton}
                                activeOpacity={0.75}
                                onPress={() => { }} // Handle save/submit if needed, or rely on main button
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
                        {/* Current Email */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('Current Email')}</Text>
                            <View style={[styles.inputContainer, isRTL && styles.rowReverse]}>
                                <View style={styles.iconWrapper}>
                                    <SvgXml xml={mailIconGraySvg} width={16} height={13} />
                                </View>
                                <TextInput
                                    style={styles.input}
                                    value={currentEmail}
                                    onChangeText={setCurrentEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        {/* New Email Address */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('New Email Address')}</Text>
                            <View style={[styles.inputContainer, isRTL && styles.rowReverse]}>
                                <View style={styles.iconWrapper}>
                                    <SvgXml xml={mailIconGraySvg} width={16} height={13} />
                                </View>
                                <TextInput
                                    style={styles.input}
                                    placeholder={t('Enter new email')}
                                    placeholderTextColor="#859BAB"
                                    value={newEmail}
                                    onChangeText={setNewEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        {/* Confirm New Email Address */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t('Confirm New Email')}</Text>
                            <View style={[styles.inputContainer, isRTL && styles.rowReverse]}>
                                <View style={styles.iconWrapper}>
                                    <SvgXml xml={mailIconGraySvg} width={16} height={13} />
                                </View>
                                <TextInput
                                    style={styles.input}
                                    placeholder={t('Confirm new email')}
                                    placeholderTextColor="#859BAB"
                                    value={confirmEmail}
                                    onChangeText={setConfirmEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        {/* Update Button */}
                        <TouchableOpacity
                            style={[styles.updateButton, { backgroundColor: primaryColor }]}
                            activeOpacity={0.8}
                            onPress={() => { }}
                        >
                            <Text style={styles.updateButtonText}>{t('Update Email Address')}</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    /* Header */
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
    backButtonGlass: {
        width: 34,
        height: 34,
        borderRadius: 17,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.45)', // Match SecurityScreen glass style
        backgroundColor: 'rgba(255,255,255,0.12)',
    },
    backButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    swiftUiBackHost: {
        width: 44,
        height: 44,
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
        gap: 24, // Spacing between inputs
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#22292F', // Gray 950
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 12, // Height ~44px
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D5DDE2', // Gray 200
        borderRadius: 8,
        gap: 8,
        height: 48,
    },
    inputDisabled: {
        backgroundColor: '#FFFFFF', // Design shows white bg for disabled too? Or gray? Design code context says white.
        // It's just read-only text.
    },
    iconWrapper: {
        width: 16,
        height: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    input: {
        flex: 1,
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold', // Design uses Bold for input text? Line 102 says Bold.
        color: '#22292F', // Default text color
    },
    disabledText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold', // Design context line 83 says Bold
        color: '#859BAB', // Gray 400
    },

    /* Button */
    updateButton: {
        backgroundColor: '#CBD5E1',
        borderRadius: 12, // Or from theme? Design uses Button component. Usually 12px or 9999px.
        // Node 1294:4016 -> Button.
        // Assuming typical primary button style.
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
