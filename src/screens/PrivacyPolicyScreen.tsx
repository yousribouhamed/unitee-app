import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Platform,
    ScrollView,
    Modal,
    KeyboardAvoidingView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SvgXml } from 'react-native-svg';
import Constants from 'expo-constants';
import {
    Host,
    ContextMenu,
    Button as SwiftUIButton,
    DateTimePicker as SwiftUIDateTimePicker,
} from '@expo/ui/swift-ui';
import CommunityDateTimePicker from '@react-native-community/datetimepicker';
import { RootStackParamList } from '../navigation';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

/* ── SVG Icons ── */
const chevronLeftSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 12L6 8L10 4" stroke="#1D2939" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const chevronDownSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6L8 10L12 6" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

type NavigationProp = StackNavigationProp<RootStackParamList>;

export default function PrivacyPolicyScreen() {
    const navigation = useNavigation<NavigationProp>();
    const insets = useSafeAreaInsets();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();

    const canUseSwiftUi = Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient';

    // ── State ──
    const [dateOfBirth, setDateOfBirth] = useState('');
    const [dateOfBirthValue, setDateOfBirthValue] = useState<Date | null>(null);
    const [datePickerVisible, setDatePickerVisible] = useState(false);

    const [gender, setGender] = useState<'Male' | 'Female' | null>(null);

    const [heightValue, setHeightValue] = useState('');
    const [heightUnit, setHeightUnit] = useState<'cm' | 'in'>('cm');

    const [weightValue, setWeightValue] = useState('');
    const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');

    const heightRef = useRef<TextInput>(null);
    const weightRef = useRef<TextInput>(null);

    // ── Date helpers ──
    const formatDate = (date: Date) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${months[date.getMonth()]}/${date.getDate()}/${date.getFullYear()}`;
    };

    const handleSwiftUiDateSelected = (selected: Date) => {
        setDateOfBirthValue(selected);
        setDateOfBirth(formatDate(selected));
    };

    const handleDateChange = (_event: any, selected?: Date) => {
        if (Platform.OS === 'android') {
            setDatePickerVisible(false);
        }
        if (selected) {
            setDateOfBirthValue(selected);
            setDateOfBirth(formatDate(selected));
        }
    };

    // ── Validation ──
    const isFormValid = dateOfBirth.length > 0 && gender !== null;

    // ── Step indicator ──
    const steps = [true, false, false, false, false]; // first step active

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <StatusBar style="dark" />

            <ScrollView
                style={[styles.scrollView, { paddingTop: insets.top }]}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Back Button */}
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.7}
                >
                    <SvgXml
                        xml={chevronLeftSvg}
                        width={16}
                        height={16}
                        style={isRTL ? { transform: [{ rotate: '180deg' }] } : undefined}
                    />
                </TouchableOpacity>

                {/* Title Section */}
                <View style={styles.titleSection}>
                    <Text style={styles.title}>
                        {t('Personal Fitness')}
                        {'\n'}
                        {t('and Health')}
                    </Text>
                    <Text style={styles.subtitle}>
                        {t('This information ensures Fitness and')}{'\n'}
                        {t('Health data are as accurete as possible')}{'\n'}
                        {t('These details are not shared with Apple')}
                    </Text>
                </View>

                {/* Form Card */}
                <View style={styles.formCard}>
                    {/* Date of Birth */}
                    <View style={styles.formRow}>
                        <Text style={styles.formLabel}>{t('Date of Birth')}</Text>
                        {canUseSwiftUi ? (
                            <Host style={styles.swiftUiDateHost}>
                                <SwiftUIDateTimePicker
                                    displayedComponents="date"
                                    variant="compact"
                                    initialDate={dateOfBirthValue ? dateOfBirthValue.toISOString() : undefined}
                                    onDateSelected={handleSwiftUiDateSelected}
                                />
                            </Host>
                        ) : (
                            <TouchableOpacity
                                onPress={() => setDatePickerVisible(true)}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.formValueActive, { color: dateOfBirth ? primaryColor : '#859BAB' }]}>
                                    {dateOfBirth || t('Select date')}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Separator */}
                    <View style={styles.separator} />

                    {/* Gender */}
                    <View style={styles.formRow}>
                        <Text style={styles.formLabel}>{t('Gender')}</Text>
                        {canUseSwiftUi ? (
                            <Host>
                                <ContextMenu activationMethod="singlePress">
                                    <ContextMenu.Items>
                                        <SwiftUIButton
                                            systemImage={gender === 'Male' ? 'checkmark' : undefined}
                                            onPress={() => setGender('Male')}
                                        >
                                            Male
                                        </SwiftUIButton>
                                        <SwiftUIButton
                                            systemImage={gender === 'Female' ? 'checkmark' : undefined}
                                            onPress={() => setGender('Female')}
                                        >
                                            Female
                                        </SwiftUIButton>
                                    </ContextMenu.Items>
                                    <ContextMenu.Trigger>
                                        <View style={styles.dropdownTrigger}>
                                            <Text style={[styles.formValueMuted, gender && { color: '#859BAB' }]}>
                                                {gender || t('Select')}
                                            </Text>
                                            <SvgXml xml={chevronDownSvg} width={16} height={16} />
                                        </View>
                                    </ContextMenu.Trigger>
                                </ContextMenu>
                            </Host>
                        ) : (
                            <TouchableOpacity
                                style={styles.dropdownTrigger}
                                activeOpacity={0.7}
                                onPress={() => {
                                    // Toggle for non-SwiftUI
                                    setGender(gender === 'Male' ? 'Female' : 'Male');
                                }}
                            >
                                <Text style={[styles.formValueMuted, gender && { color: '#859BAB' }]}>
                                    {gender || t('Select')}
                                </Text>
                                <SvgXml xml={chevronDownSvg} width={16} height={16} />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Separator */}
                    <View style={styles.separator} />

                    {/* Height */}
                    <View style={styles.formRow}>
                        <Text style={styles.formLabel}>{t('Height')}</Text>
                        <View style={styles.inputWithUnit}>
                            <TextInput
                                ref={heightRef}
                                style={styles.numberInput}
                                value={heightValue}
                                onChangeText={(text) => setHeightValue(text.replace(/[^0-9.]/g, ''))}
                                keyboardType="numeric"
                                placeholder="—"
                                placeholderTextColor="#859BAB"
                                maxLength={6}
                            />
                            {canUseSwiftUi ? (
                                <Host>
                                    <ContextMenu activationMethod="singlePress">
                                        <ContextMenu.Items>
                                            <SwiftUIButton
                                                systemImage={heightUnit === 'in' ? 'checkmark' : undefined}
                                                onPress={() => setHeightUnit('in')}
                                            >
                                                in
                                            </SwiftUIButton>
                                            <SwiftUIButton
                                                systemImage={heightUnit === 'cm' ? 'checkmark' : undefined}
                                                onPress={() => setHeightUnit('cm')}
                                            >
                                                cm
                                            </SwiftUIButton>
                                        </ContextMenu.Items>
                                        <ContextMenu.Trigger>
                                            <View style={styles.unitTrigger}>
                                                <Text style={styles.formValueMuted}>{heightUnit}</Text>
                                            </View>
                                        </ContextMenu.Trigger>
                                    </ContextMenu>
                                </Host>
                            ) : (
                                <TouchableOpacity
                                    style={styles.unitTrigger}
                                    activeOpacity={0.7}
                                    onPress={() => setHeightUnit(heightUnit === 'cm' ? 'in' : 'cm')}
                                >
                                    <Text style={styles.formValueMuted}>{heightUnit}</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {/* Separator */}
                    <View style={styles.separator} />

                    {/* Weight */}
                    <View style={styles.formRow}>
                        <Text style={styles.formLabel}>{t('Weight')}</Text>
                        <View style={styles.inputWithUnit}>
                            <TextInput
                                ref={weightRef}
                                style={styles.numberInput}
                                value={weightValue}
                                onChangeText={(text) => setWeightValue(text.replace(/[^0-9.]/g, ''))}
                                keyboardType="numeric"
                                placeholder="—"
                                placeholderTextColor="#859BAB"
                                maxLength={6}
                            />
                            {canUseSwiftUi ? (
                                <Host>
                                    <ContextMenu activationMethod="singlePress">
                                        <ContextMenu.Items>
                                            <SwiftUIButton
                                                systemImage={weightUnit === 'kg' ? 'checkmark' : undefined}
                                                onPress={() => setWeightUnit('kg')}
                                            >
                                                kg
                                            </SwiftUIButton>
                                            <SwiftUIButton
                                                systemImage={weightUnit === 'lb' ? 'checkmark' : undefined}
                                                onPress={() => setWeightUnit('lb')}
                                            >
                                                lb
                                            </SwiftUIButton>
                                        </ContextMenu.Items>
                                        <ContextMenu.Trigger>
                                            <View style={styles.unitTrigger}>
                                                <Text style={styles.formValueMuted}>{weightUnit}</Text>
                                            </View>
                                        </ContextMenu.Trigger>
                                    </ContextMenu>
                                </Host>
                            ) : (
                                <TouchableOpacity
                                    style={styles.unitTrigger}
                                    activeOpacity={0.7}
                                    onPress={() => setWeightUnit(weightUnit === 'kg' ? 'lb' : 'kg')}
                                >
                                    <Text style={styles.formValueMuted}>{weightUnit}</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </View>

                {/* Spacer */}
                <View style={styles.spacer} />
            </ScrollView>

            {/* Bottom Section — fixed */}
            <View style={[styles.bottomSection, { paddingBottom: insets.bottom + 16 }]}>
                {/* Step Indicator */}
                <View style={styles.stepIndicator}>
                    {steps.map((active, i) => (
                        <View
                            key={i}
                            style={[
                                styles.stepDot,
                                active
                                    ? [styles.stepDotActive, { backgroundColor: primaryColor }]
                                    : styles.stepDotInactive,
                            ]}
                        />
                    ))}
                </View>

                {/* Next Button */}
                <TouchableOpacity
                    style={[styles.nextButton, { backgroundColor: primaryColor, opacity: isFormValid ? 1 : 0.5 }]}
                    activeOpacity={0.8}
                    disabled={!isFormValid}
                    onPress={() => {
                        // TODO: Save data and navigate to next step
                        navigation.goBack();
                    }}
                >
                    <Text style={styles.nextButtonText}>{t('Next')}</Text>
                </TouchableOpacity>

                {/* Skip Button */}
                <TouchableOpacity
                    style={styles.skipButton}
                    activeOpacity={0.7}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={[styles.skipButtonText, { color: primaryColor }]}>
                        {t('Skip to home')}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* iOS Date Picker Modal Fallback (Expo Go) */}
            {!canUseSwiftUi && datePickerVisible && Platform.OS === 'ios' && (
                <Modal transparent animationType="slide" onRequestClose={() => setDatePickerVisible(false)}>
                    <TouchableOpacity
                        style={styles.datePickerOverlay}
                        activeOpacity={1}
                        onPress={() => setDatePickerVisible(false)}
                    >
                        <TouchableOpacity style={styles.datePickerSheet} activeOpacity={1}>
                            <View style={styles.datePickerHeader}>
                                <TouchableOpacity onPress={() => setDatePickerVisible(false)}>
                                    <Text style={[styles.datePickerDone, { color: primaryColor }]}>
                                        {t('Done')}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                            <CommunityDateTimePicker
                                value={dateOfBirthValue ?? new Date(2000, 0, 1)}
                                mode="date"
                                display="spinner"
                                maximumDate={new Date()}
                                onChange={handleDateChange}
                            />
                        </TouchableOpacity>
                    </TouchableOpacity>
                </Modal>
            )}

            {/* Android Date Picker Fallback */}
            {!canUseSwiftUi && datePickerVisible && Platform.OS === 'android' && (
                <CommunityDateTimePicker
                    value={dateOfBirthValue ?? new Date(2000, 0, 1)}
                    mode="date"
                    display="default"
                    maximumDate={new Date()}
                    onChange={handleDateChange}
                />
            )}
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 2,
        flexGrow: 1,
    },

    /* ── Back Button ── */
    backButton: {
        width: 34,
        height: 34,
        borderRadius: 9999,
        backgroundColor: '#ECEFF2',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 33,
    },

    /* ── Title Section ── */
    titleSection: {
        gap: 16,
        marginBottom: 32,
    },
    title: {
        fontSize: 32,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#000000',
        lineHeight: 35,
    },
    subtitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#859BAB',
        lineHeight: 26,
        letterSpacing: 0.2,
    },

    /* ── Form Card ── */
    formCard: {
        backgroundColor: '#ECEFF2',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 8,
        overflow: 'hidden',
    },

    formRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 48,
    },

    separator: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: '#D5DDE2',
    },

    formLabel: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#000000',
        flexShrink: 0,
    },

    formValueActive: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        textAlign: 'right',
    },

    formValueMuted: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#859BAB',
        textAlign: 'right',
    },

    dropdownTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },

    /* ── Height / Weight ── */
    inputWithUnit: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },

    numberInput: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#000000',
        textAlign: 'right',
        minWidth: 50,
        paddingVertical: 4,
        paddingHorizontal: 4,
    },

    unitTrigger: {
        paddingVertical: 4,
        paddingHorizontal: 4,
    },

    /* ── SwiftUI Date Host ── */
    swiftUiDateHost: {
        height: 36,
        width: 160,
        justifyContent: 'center',
        alignItems: 'flex-end',
    },

    /* ── Spacer ── */
    spacer: {
        flex: 1,
        minHeight: 40,
    },

    /* ── Bottom Section ── */
    bottomSection: {
        paddingHorizontal: 20,
        gap: 0,
        alignItems: 'center',
    },

    stepIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 24,
    },

    stepDot: {
        height: 8,
        borderRadius: 9999,
    },

    stepDotActive: {
        width: 29,
    },

    stepDotInactive: {
        width: 11,
        backgroundColor: '#E4D0FF',
    },

    nextButton: {
        width: '100%',
        height: 52,
        borderRadius: 9999,
        alignItems: 'center',
        justifyContent: 'center',
    },

    nextButtonText: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#FFFFFF',
    },

    skipButton: {
        width: '100%',
        height: 55,
        alignItems: 'center',
        justifyContent: 'center',
    },

    skipButtonText: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_500Medium',
    },

    /* ── Date Picker Modal (Fallback) ── */
    datePickerOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.35)',
    },
    datePickerSheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 30,
    },
    datePickerHeader: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#E5E7EB',
    },
    datePickerDone: {
        fontSize: 17,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
});
