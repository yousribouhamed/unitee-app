import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    TextInput,
    Modal,
    Image,
    Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
    Host,
    ContextMenu,
    Button as SwiftUIButton,
    DateTimePicker as SwiftUIDateTimePicker,
} from '@expo/ui/swift-ui';
import Constants from 'expo-constants';
import CommunityDateTimePicker from '@react-native-community/datetimepicker';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

type NavigationProp = StackNavigationProp<RootStackParamList, 'SetupProfile'>;
type RoutePropType = RouteProp<RootStackParamList, 'SetupProfile'>;

interface DropdownOption {
    label: string;
    value: string;
}

const PHONE_DIGITS = 9;
const PHONE_COUNTRY_OPTIONS = [
    { label: 'United Arab Emirates', code: '+971', flag: '🇦🇪' },
    { label: 'Saudi Arabia', code: '+966', flag: '🇸🇦' },
    { label: 'Qatar', code: '+974', flag: '🇶🇦' },
    { label: 'Kuwait', code: '+965', flag: '🇰🇼' },
];

interface ContextDropdownFieldProps {
    value: string;
    placeholder: string;
    options: DropdownOption[];
    onSelect: (value: string) => void;
    leftIconName?: keyof typeof Ionicons.glyphMap;
    useSwiftUi: boolean;
}

const GENDER_OPTIONS: DropdownOption[] = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
    { label: 'Other', value: 'other' },
];

const COUNTRY_OPTIONS: DropdownOption[] = [
    { label: 'United Arab Emirates', value: 'uae' },
    { label: 'Saudi Arabia', value: 'sa' },
    { label: 'Kuwait', value: 'kw' },
    { label: 'Qatar', value: 'qa' },
];

const CITY_OPTIONS: DropdownOption[] = [
    { label: 'Dubai', value: 'dubai' },
    { label: 'Abu Dhabi', value: 'abudhabi' },
    { label: 'Sharjah', value: 'sharjah' },
];

function ContextDropdownField({
    value,
    placeholder,
    options,
    onSelect,
    leftIconName,
    useSwiftUi,
}: ContextDropdownFieldProps) {
    const { isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const selectedLabel = value
        ? options.find((opt) => opt.value === value)?.label ?? placeholder
        : placeholder;

    if (!useSwiftUi) {
        return (
            <>
                <TouchableOpacity
                    style={[styles.dropdownButton, isRTL && styles.rowReverse]}
                    onPress={() => setIsOpen(true)}
                    activeOpacity={0.75}
                >
                    {leftIconName && (
                        <Ionicons
                            name={leftIconName}
                            size={16}
                            color="#859BAB"
                            style={isRTL ? styles.iconMarginLeft : styles.iconMarginRight}
                        />
                    )}
                    <Text
                        style={[
                            styles.dropdownButtonText,
                            !value && styles.dropdownPlaceholder,
                        ]}
                    >
                        {selectedLabel}
                    </Text>
                    <Ionicons
                        name="chevron-down"
                        size={16}
                        color="#859BAB"
                    />
                </TouchableOpacity>
                <Modal
                    visible={isOpen}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setIsOpen(false)}
                >
                    <TouchableOpacity
                        style={styles.dropdownOverlay}
                        onPress={() => setIsOpen(false)}
                        activeOpacity={1}
                    >
                        <View style={styles.dropdownMenu}>
                            {options.map((item) => (
                                <TouchableOpacity
                                    key={item.value}
                                    style={[styles.dropdownItem, isRTL && styles.rowReverse]}
                                    onPress={() => {
                                        onSelect(item.value);
                                        setIsOpen(false);
                                    }}
                                >
                                    <Text style={styles.dropdownItemText}>
                                        {item.label}
                                    </Text>
                                    {value === item.value && (
                                        <Ionicons name="checkmark" size={18} color={primaryColor} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </TouchableOpacity>
                </Modal>
            </>
        );
    }

    return (
        <Host>
            <ContextMenu activationMethod="singlePress">
                <ContextMenu.Items>
                    {options.map((item) => (
                        <SwiftUIButton
                            key={item.value}
                            onPress={() => onSelect(item.value)}
                            systemImage={value === item.value ? 'checkmark' : undefined}
                        >
                            {item.label}
                        </SwiftUIButton>
                    ))}
                </ContextMenu.Items>
                <ContextMenu.Trigger>
                    <View style={[styles.dropdownButton, isRTL && styles.rowReverse]}>
                        {leftIconName && (
                            <Ionicons
                                name={leftIconName}
                                size={16}
                                color="#859BAB"
                                style={isRTL ? styles.iconMarginLeft : styles.iconMarginRight}
                            />
                        )}
                        <Text
                            style={[
                                styles.dropdownButtonText,
                                !value && styles.dropdownPlaceholder,
                            ]}
                        >
                            {selectedLabel}
                        </Text>
                        <Ionicons
                            name="chevron-down"
                            size={16}
                            color="#859BAB"
                        />
                    </View>
                </ContextMenu.Trigger>
            </ContextMenu>
        </Host>
    );
}

export default function SetupProfileScreen() {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<RoutePropType>();
    const insets = useSafeAreaInsets();
    const canUseSwiftUiContextMenu = Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient';
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const email = route.params?.email || '';

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [selectedCountryCode, setSelectedCountryCode] = useState(PHONE_COUNTRY_OPTIONS[0].code);
    const [isCountryCodeMenuOpen, setIsCountryCodeMenuOpen] = useState(false);
    const [dateOfBirth, setDateOfBirth] = useState('');
    const [dateOfBirthValue, setDateOfBirthValue] = useState<Date | null>(null);
    const [datePickerVisible, setDatePickerVisible] = useState(false);
    const [gender, setGender] = useState('');
    const [country, setCountry] = useState('');
    const [city, setCity] = useState('');
    const [nationality, setNationality] = useState('');
    const [address, setAddress] = useState('');
    const [addressHeight, setAddressHeight] = useState(44);
    const [linkedIn, setLinkedIn] = useState('');
    const [jobTitle, setJobTitle] = useState('');
    const [termsAccepted, setTermsAccepted] = useState(false);

    const [avatarImage, setAvatarImage] = useState<string | null>(null);

    const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
    const selectedPhoneCountry = PHONE_COUNTRY_OPTIONS.find((option) => option.code === selectedCountryCode);
    const selectedCountryFlag = selectedPhoneCountry?.flag ?? '🏳️';

    const isFormValid =
        firstName &&
        lastName &&
        phoneNumber &&
        dateOfBirth &&
        gender &&
        country &&
        city &&
        nationality &&
        termsAccepted;

    const handleFieldTouch = (field: string) => {
        setTouchedFields((prev) => new Set(prev).add(field));
    };

    const formatDate = (date: Date) => {
        const day = `${date.getDate()}`.padStart(2, '0');
        const month = `${date.getMonth() + 1}`.padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const handleSwiftUiDateSelected = (selected: Date) => {
        setDateOfBirthValue(selected);
        setDateOfBirth(formatDate(selected));
        handleFieldTouch('dateOfBirth');
    };

    const handleDateChange = (_event: any, selected?: Date) => {
        if (Platform.OS === 'android') {
            setDatePickerVisible(false);
        }
        if (selected) {
            setDateOfBirthValue(selected);
            setDateOfBirth(formatDate(selected));
            handleFieldTouch('dateOfBirth');
        }
    };

    const handlePhoneChange = (text: string) => {
        const digits = text.replace(/\D/g, '');
        setPhoneNumber(digits.slice(0, PHONE_DIGITS));
    };

    const compressImage = async (uri: string) => {
        try {
            const result = await manipulateAsync(uri, [], {
                compress: 0.8,
                format: SaveFormat.JPEG,
            });
            return result.uri;
        } catch {
            return uri;
        }
    };

    const pickFromCamera = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(t('Permission Denied'), t('Camera permission is required to take a photo'));
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setAvatarImage(await compressImage(result.assets[0].uri));
        }
    };

    const pickFromLibrary = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(t('Permission Denied'), t('Photo library permission is required to select a photo'));
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setAvatarImage(await compressImage(result.assets[0].uri));
        }
    };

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
                    {/* Header */}
                    <View style={styles.headerRow}>
                        <TouchableOpacity
                            style={[styles.backBtn, isRTL && styles.backBtnRTL]}
                            onPress={() => navigation.goBack()}
                        >
                            <Ionicons name="chevron-back" size={16} color="#000" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>{t('Setup Profile')}</Text>
                    </View>

                    {/* Progress Stepper */}
                    <View style={styles.stepperRow}>
                        <View style={[styles.stepperDot, styles.stepperActive, { backgroundColor: primaryColor }]} />
                        <View style={[styles.stepperDot, styles.stepperActive, { backgroundColor: primaryColor }]} />
                    </View>

                    {/* Profile Picture Upload */}
                    {canUseSwiftUiContextMenu ? (
                        <Host>
                            <ContextMenu activationMethod="singlePress">
                                <ContextMenu.Items>
                                    <SwiftUIButton systemImage="camera" onPress={pickFromCamera}>
                                        {t('Take a Photo')}
                                    </SwiftUIButton>
                                    <SwiftUIButton systemImage="photo.on.rectangle" onPress={pickFromLibrary}>
                                        {t('Choose from Library')}
                                    </SwiftUIButton>
                                    {avatarImage ? (
                                        <SwiftUIButton role="destructive" systemImage="trash" onPress={() => setAvatarImage(null)}>
                                            {t('Remove Photo')}
                                        </SwiftUIButton>
                                    ) : null}
                                </ContextMenu.Items>
                                <ContextMenu.Trigger>
                                    <View style={styles.profilePrompt}>
                                        {avatarImage ? (
                                            <>
                                                <Image
                                                    source={{ uri: avatarImage }}
                                                    style={styles.avatarImage}
                                                />
                                                <View style={styles.avatarEditBadge}>
                                                    <Ionicons name="camera" size={14} color="#FFFFFF" />
                                                </View>
                                            </>
                                        ) : (
                                            <>
                                                <View style={styles.profilePromptIcon}>
                                                    <Ionicons name="camera" size={24} color={primaryColor} />
                                                </View>
                                                <Text style={styles.profilePromptText}>
                                                    {t("You're 10x more likely to get noticed if you have a profile picture!")}
                                                </Text>
                                            </>
                                        )}
                                    </View>
                                </ContextMenu.Trigger>
                            </ContextMenu>
                        </Host>
                    ) : (
                        <TouchableOpacity
                            style={styles.profilePrompt}
                            onPress={pickFromLibrary}
                            activeOpacity={0.7}
                        >
                            {avatarImage ? (
                                <>
                                    <Image
                                        source={{ uri: avatarImage }}
                                        style={styles.avatarImage}
                                    />
                                    <View style={styles.avatarEditBadge}>
                                        <Ionicons name="camera" size={14} color="#FFFFFF" />
                                    </View>
                                </>
                            ) : (
                                <>
                                    <View style={styles.profilePromptIcon}>
                                        <Ionicons name="camera" size={24} color={primaryColor} />
                                    </View>
                                    <Text style={styles.profilePromptText}>
                                        {t("You're 10x more likely to get noticed if you have a profile picture!")}
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>
                    )}

                    {/* Form Fields */}
                    <View style={styles.formContainer}>
                        {/* Name Row */}
                        <View style={[styles.nameRow, isRTL && styles.rowReverse]}>
                            <View style={styles.nameField}>
                                <Text style={styles.fieldLabel}>
                                    {t('First Name')}<Text style={styles.required}>*</Text>
                                </Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder={t('First Name')}
                                    placeholderTextColor="#859BAB"
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    onBlur={() => handleFieldTouch('firstName')}
                                />
                            </View>
                            <View style={styles.nameField}>
                                <Text style={styles.fieldLabel}>
                                    {t('Last Name')}<Text style={styles.required}>*</Text>
                                </Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder={t('Last Name')}
                                    placeholderTextColor="#859BAB"
                                    value={lastName}
                                    onChangeText={setLastName}
                                    onBlur={() => handleFieldTouch('lastName')}
                                />
                            </View>
                        </View>

                        {/* Phone Number */}
                        <View style={styles.formField}>
                            <Text style={styles.fieldLabel}>
                                {t('Phone Number')}<Text style={styles.required}>*</Text>
                            </Text>
                            <View style={[styles.phoneInputContainer, isRTL && styles.rowReverse]}>
                                {canUseSwiftUiContextMenu ? (
                                    <Host>
                                        <ContextMenu activationMethod="singlePress">
                                            <ContextMenu.Items>
                                                {PHONE_COUNTRY_OPTIONS.map((option) => (
                                                    <SwiftUIButton
                                                        key={option.code}
                                                        onPress={() => setSelectedCountryCode(option.code)}
                                                        systemImage={selectedCountryCode === option.code ? 'checkmark' : undefined}
                                                    >
                                                        {`${option.flag} ${t(option.label)} (${option.code})`}
                                                    </SwiftUIButton>
                                                ))}
                                            </ContextMenu.Items>
                                            <ContextMenu.Trigger>
                                                <View style={[styles.countryCodeBox, isRTL && styles.rowReverse]}>
                                                    <Text style={styles.flagText}>{selectedCountryFlag}</Text>
                                                    <Text style={styles.countryCode}>{selectedCountryCode}</Text>
                                                    <Ionicons name="chevron-down" size={20} color="#000000" />
                                                </View>
                                            </ContextMenu.Trigger>
                                        </ContextMenu>
                                    </Host>
                                ) : (
                                    <TouchableOpacity
                                        style={[styles.countryCodeBox, isRTL && styles.rowReverse]}
                                        onPress={() => setIsCountryCodeMenuOpen(true)}
                                        activeOpacity={0.75}
                                    >
                                        <Text style={styles.flagText}>{selectedCountryFlag}</Text>
                                        <Text style={styles.countryCode}>{selectedCountryCode}</Text>
                                        <Ionicons name="chevron-down" size={20} color="#000000" />
                                    </TouchableOpacity>
                                )}
                                <TextInput
                                    style={styles.phoneInput}
                                    placeholder="50 123 4567"
                                    placeholderTextColor="#859BAB"
                                    value={phoneNumber}
                                    onChangeText={handlePhoneChange}
                                    keyboardType="phone-pad"
                                    maxLength={PHONE_DIGITS}
                                    onBlur={() => handleFieldTouch('phoneNumber')}
                                />
                            </View>
                        </View>

                        {/* Date of Birth + Gender */}
                        <View style={[styles.pairRow, isRTL && styles.rowReverse]}>
                            <View style={styles.pairField}>
                                <Text style={styles.fieldLabel}>
                                    {t('Date of Birth')}<Text style={styles.required}>*</Text>
                                </Text>
                                {canUseSwiftUiContextMenu ? (
                                    <View style={styles.inputWithIcon}>
                                        <Ionicons name="calendar" size={18} color="#859BAB" />
                                        <Host style={styles.swiftUiDateHost}>
                                            <SwiftUIDateTimePicker
                                                displayedComponents="date"
                                                variant="compact"
                                                initialDate={dateOfBirthValue ? dateOfBirthValue.toISOString() : undefined}
                                                onDateSelected={handleSwiftUiDateSelected}
                                            />
                                        </Host>
                                    </View>
                                ) : (
                                    <TouchableOpacity
                                        style={styles.inputWithIcon}
                                        onPress={() => setDatePickerVisible(true)}
                                        activeOpacity={0.7}
                                    >
                                        <Ionicons name="calendar" size={18} color="#859BAB" />
                                        <TextInput
                                            style={styles.inputTextWithIcon}
                                            placeholder={t('Select date')}
                                            placeholderTextColor="#859BAB"
                                            value={dateOfBirth}
                                            editable={false}
                                            pointerEvents="none"
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                            <View style={styles.pairField}>
                                <Text style={styles.fieldLabel}>
                                    {t('Gender')}<Text style={styles.required}>*</Text>
                                </Text>
                                <ContextDropdownField
                                    value={gender}
                                    placeholder={t('Select Gender')}
                                    options={GENDER_OPTIONS.map((option) => ({ ...option, label: t(option.label) }))}
                                    onSelect={setGender}
                                    useSwiftUi={canUseSwiftUiContextMenu}
                                />
                            </View>
                        </View>

                        {/* Country + City */}
                        <View style={[styles.pairRow, isRTL && styles.rowReverse]}>
                            <View style={styles.pairField}>
                                <Text style={styles.fieldLabel}>
                                    {t('Country of Residence')}<Text style={styles.required}>*</Text>
                                </Text>
                                <ContextDropdownField
                                    value={country}
                                    placeholder={t('Select Country')}
                                    options={COUNTRY_OPTIONS.map((option) => ({ ...option, label: t(option.label) }))}
                                    onSelect={setCountry}
                                    leftIconName="map-outline"
                                    useSwiftUi={canUseSwiftUiContextMenu}
                                />
                            </View>
                            <View style={styles.pairField}>
                                <Text style={styles.fieldLabel}>
                                    {t('City')}<Text style={styles.required}>*</Text>
                                </Text>
                                <ContextDropdownField
                                    value={city}
                                    placeholder={t('Select City')}
                                    options={CITY_OPTIONS.map((option) => ({ ...option, label: t(option.label) }))}
                                    onSelect={setCity}
                                    leftIconName="map-outline"
                                    useSwiftUi={canUseSwiftUiContextMenu}
                                />
                            </View>
                        </View>

                        {/* Nationality */}
                        <View style={styles.formField}>
                            <Text style={styles.fieldLabel}>
                                {t('Nationality')}<Text style={styles.required}>*</Text>
                            </Text>
                            <ContextDropdownField
                                value={nationality}
                                placeholder={t('Select Nationality')}
                                options={COUNTRY_OPTIONS.map((option) => ({ ...option, label: t(option.label) }))}
                                onSelect={setNationality}
                                useSwiftUi={canUseSwiftUiContextMenu}
                            />
                        </View>

                        {/* Address */}
                        <View style={styles.formField}>
                            <View style={styles.labelRow}>
                                <Text style={styles.fieldLabel}>{t('Address')}</Text>
                                <Text style={styles.optional}>{t('Optional')}</Text>
                            </View>
                            <TextInput
                                style={[styles.textArea, { height: Math.max(44, addressHeight) }]}
                                placeholder={t('Address')}
                                placeholderTextColor="#859BAB"
                                value={address}
                                onChangeText={setAddress}
                                multiline
                                onContentSizeChange={(event) => {
                                    const nextHeight = Math.ceil(event.nativeEvent.contentSize.height);
                                    if (Number.isFinite(nextHeight)) {
                                        setAddressHeight(nextHeight);
                                    }
                                }}
                            />
                        </View>

                        {/* LinkedIn */}
                        <View style={styles.formField}>
                            <View style={styles.labelRow}>
                                <Text style={styles.fieldLabel}>{t('LinkedIn')}</Text>
                                <Text style={styles.optional}>{t('Optional')}</Text>
                            </View>
                            <View style={[styles.linkedInContainer, isRTL && styles.rowReverse]}>
                                <Text style={styles.linkedInPrefix}>linkedin.com/in/</Text>
                                <TextInput
                                    style={styles.linkedInInput}
                                    placeholder={t('your-handle')}
                                    placeholderTextColor="#859BAB"
                                    value={linkedIn}
                                    onChangeText={setLinkedIn}
                                />
                            </View>
                        </View>

                        {/* Job Title */}
                        <View style={styles.formField}>
                            <View style={styles.labelRow}>
                                <Text style={styles.fieldLabel}>{t('Job Title')}</Text>
                                <Text style={styles.optional}>{t('Optional')}</Text>
                            </View>
                            <TouchableOpacity style={[styles.inputWithIcon, isRTL && styles.rowReverse]}>
                                <Ionicons name="briefcase" size={18} color="#859BAB" />
                                <TextInput
                                    style={styles.inputTextWithIcon}
                                    placeholder={t('Job Title')}
                                    placeholderTextColor="#859BAB"
                                    value={jobTitle}
                                    onChangeText={setJobTitle}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Terms & Conditions */}
                        <View style={[styles.termsContainer, isRTL && styles.rowReverse]}>
                            <TouchableOpacity
                                style={styles.checkbox}
                                onPress={() => setTermsAccepted(!termsAccepted)}
                            >
                                {termsAccepted ? (
                                    <View style={styles.checkboxChecked}>
                                        <Ionicons
                                            name="checkmark"
                                            size={14}
                                            color="#FFFFFF"
                                        />
                                    </View>
                                ) : (
                                    <View style={styles.checkboxUnchecked} />
                                )}
                            </TouchableOpacity>
                            <Text style={styles.termsText}>
                                {t('I agree to the')}{' '}
                                <Text style={[styles.termsLink, { color: primaryColor }]}>{t('Terms & Conditions')}</Text>
                            </Text>
                        </View>

                        {/* Sign Up Button */}
                        <TouchableOpacity
                            style={[
                                styles.signUpBtn,
                                { backgroundColor: primaryColor },
                                !isFormValid && styles.signUpBtnDisabled,
                            ]}
                            onPress={() => {
                                if (isFormValid) {
                                    // Navigate to SetupComplete screen
                                    navigation.navigate('SetupComplete');
                                }
                            }}
                            disabled={!isFormValid}
                        >
                            <Text style={styles.signUpBtnText}>{t('Sign Up')}</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {!canUseSwiftUiContextMenu && (
                <Modal
                    visible={isCountryCodeMenuOpen}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setIsCountryCodeMenuOpen(false)}
                >
                    <TouchableOpacity
                        style={styles.dropdownOverlay}
                        onPress={() => setIsCountryCodeMenuOpen(false)}
                        activeOpacity={1}
                    >
                        <View style={styles.dropdownMenu}>
                            {PHONE_COUNTRY_OPTIONS.map((option) => (
                                <TouchableOpacity
                                    key={option.code}
                                    style={[styles.dropdownItem, isRTL && styles.rowReverse]}
                                    onPress={() => {
                                        setSelectedCountryCode(option.code);
                                        setIsCountryCodeMenuOpen(false);
                                    }}
                                >
                                    <Text style={styles.dropdownItemText}>
                                        {`${option.flag} ${t(option.label)} (${option.code})`}
                                    </Text>
                                    {selectedCountryCode === option.code && (
                                        <Ionicons name="checkmark" size={18} color={primaryColor} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </TouchableOpacity>
                </Modal>
            )}

            {!canUseSwiftUiContextMenu && datePickerVisible && Platform.OS === 'ios' && (
                <Modal transparent animationType="slide" onRequestClose={() => setDatePickerVisible(false)}>
                    <TouchableOpacity
                        style={styles.datePickerOverlay}
                        activeOpacity={1}
                        onPress={() => setDatePickerVisible(false)}
                    >
                        <TouchableOpacity style={styles.datePickerSheet} activeOpacity={1}>
                            <View style={styles.datePickerHeader}>
                                <TouchableOpacity onPress={() => setDatePickerVisible(false)}>
                                    <Text style={[styles.datePickerDone, { color: primaryColor }]}>{t('Done')}</Text>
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

            {!canUseSwiftUiContextMenu && datePickerVisible && Platform.OS === 'android' && (
                <CommunityDateTimePicker
                    value={dateOfBirthValue ?? new Date(2000, 0, 1)}
                    mode="date"
                    display="default"
                    maximumDate={new Date()}
                    onChange={handleDateChange}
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
        paddingBottom: 20,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        position: 'relative',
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
    backBtn: {
        position: 'absolute',
        left: 0,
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
    },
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
    profilePrompt: {
        backgroundColor: 'transparent',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 32,
        gap: 12,
    },
    profilePromptIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#BED7FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    profilePromptText: {
        flex: 1,
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#22292F',
        lineHeight: 20,
    },
    avatarImage: {
        width: '100%',
        height: 220,
        borderRadius: 12,
    },
    avatarEditBadge: {
        position: 'absolute',
        bottom: 12,
        right: 12,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#CBD5E1',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    formContainer: {
        gap: 20,
    },
    formField: {
        gap: 8,
    },
    pairRow: {
        flexDirection: 'row',
        gap: 12,
    },
    pairField: {
        flex: 1,
        gap: 8,
    },
    nameRow: {
        flexDirection: 'row',
        gap: 12,
    },
    nameField: {
        flex: 1,
        gap: 8,
    },
    fieldLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        lineHeight: 22,
    },
    required: {
        color: '#F43F42',
    },
    optional: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#859BAB',
    },
    labelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    input: {
        height: 44,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 12,
        fontSize: 16,
        color: '#000000',
    },
    phoneInputContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    countryCodeBox: {
        width: 120,
        height: 44,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        flexDirection: 'row',
        gap: 8,
        paddingHorizontal: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    countryCode: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#000000',
        flex: 1,
        lineHeight: 20,
    },
    flagText: {
        fontSize: 20,
        lineHeight: 22,
    },
    phoneInput: {
        flex: 1,
        height: 44,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#000000',
        lineHeight: 20,
        textAlignVertical: 'center',
    },
    inputWithIcon: {
        height: 44,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    inputTextWithIcon: {
        flex: 1,
        fontSize: 16,
        color: '#000000',
    },
    swiftUiDateHost: {
        flex: 1,
        minHeight: 32,
        justifyContent: 'center',
    },
    dropdownButton: {
        height: 44,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 0,
        },
        shadowOpacity: 0,
        shadowRadius: 0,
    },
    dropdownButtonText: {
        fontSize: 16,
        color: '#000000',
        flex: 1,
    },
    dropdownPlaceholder: {
        color: '#859BAB',
    },
    dropdownOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'center',
    },
    dropdownMenu: {
        marginHorizontal: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        borderRadius: 20,
        maxHeight: 300,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.7)',
        overflow: 'hidden',
        // iOS liquid glass effect
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.15,
        shadowRadius: 24,
        elevation: 10,
    } as any,
    dropdownItem: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(213, 221, 226, 0.4)',
    },
    dropdownItemText: {
        fontSize: 16,
        color: '#000000',
        fontFamily: 'InstrumentSans_500Medium',
    },
    textArea: {
        minHeight: 44,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 8,
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        color: '#000000',
        textAlignVertical: 'top',
    },
    linkedInContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 44,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 12,
        gap: 4,
    },
    linkedInPrefix: {
        fontSize: 14,
        color: '#859BAB',
        fontFamily: 'InstrumentSans_500Medium',
    },
    linkedInInput: {
        flex: 1,
        fontSize: 16,
        color: '#000000',
    },
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 20,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 4,
    },
    checkboxUnchecked: {
        width: 20,
        height: 20,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#D5DDE2',
    },
    checkboxChecked: {
        width: 20,
        height: 20,
        borderRadius: 4,
        backgroundColor: '#CBD5E1',
        alignItems: 'center',
        justifyContent: 'center',
    },
    termsText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#000000',
        flex: 1,
    },
    termsLink: {
        color: '#22292F',
        textDecorationLine: 'underline',
    },
    signUpBtn: {
        backgroundColor: '#CBD5E1',
        height: 44,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    signUpBtnDisabled: {
        backgroundColor: '#ECEFF2',
    },
    signUpBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    datePickerOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'flex-end',
    },
    datePickerSheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        paddingBottom: 24,
    },
    datePickerHeader: {
        alignItems: 'flex-end',
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#ECEFF2',
    },
    datePickerDone: {
        color: '#22292F',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
});
