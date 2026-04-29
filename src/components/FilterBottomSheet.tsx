import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    Pressable,
    ScrollView,
    Dimensions,
    Platform,
    Animated,
    PanResponder,
    BackHandler,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const closeIconSvg = `<svg viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.75 0.75L0.75 8.75M0.75 0.75L8.75 8.75" stroke="#668091" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

interface FilterBottomSheetProps {
    visible: boolean;
    onClose: () => void;
}

type JobRole = '🚀 Founder' | '💼 Team Member' | '📘 Coach' | '🤝 Investor' | '🏛️ Government' | '✨ Curious' | '🏛️ NGO';

interface FilterState {
    jobRole: JobRole | null;
    industry: string | null;
    country: string | null;
    residence: string | null;
    city: string | null;
}

interface DropdownOption {
    label: string;
    value: string;
}

const JOB_ROLES: JobRole[] = ['🚀 Founder', '💼 Team Member', '📘 Coach', '🤝 Investor', '🏛️ Government', '✨ Curious', '🏛️ NGO'];

const INDUSTRIES: DropdownOption[] = [
    { label: 'Technology & Software', value: 'Technology & Software' },
    { label: 'Finance & Banking', value: 'Finance & Banking' },
    { label: 'Healthcare & Medical', value: 'Healthcare & Medical' },
    { label: 'Education & Training', value: 'Education & Training' },
    { label: 'Real Estate & Construction', value: 'Real Estate & Construction' },
    { label: 'Retail & E-commerce', value: 'Retail & E-commerce' },
    { label: 'Manufacturing', value: 'Manufacturing' },
    { label: 'Energy & Utilities', value: 'Energy & Utilities' },
    { label: 'Transportation & Logistics', value: 'Transportation & Logistics' },
    { label: 'Media & Entertainment', value: 'Media & Entertainment' },
    { label: 'Consulting & Professional Services', value: 'Consulting & Professional Services' },
    { label: 'Hospitality & Tourism', value: 'Hospitality & Tourism' },
    { label: 'Agriculture & Food', value: 'Agriculture & Food' },
    { label: 'Non-Profit & NGO', value: 'Non-Profit & NGO' },
    { label: 'Government & Public Sector', value: 'Government & Public Sector' },
];

const COUNTRIES: DropdownOption[] = [
    { label: 'United Arab Emirates', value: 'United Arab Emirates' },
    { label: 'Saudi Arabia', value: 'Saudi Arabia' },
    { label: 'Kuwait', value: 'Kuwait' },
    { label: 'Qatar', value: 'Qatar' },
    { label: 'Bahrain', value: 'Bahrain' },
    { label: 'Oman', value: 'Oman' },
    { label: 'Egypt', value: 'Egypt' },
    { label: 'Jordan', value: 'Jordan' },
    { label: 'Lebanon', value: 'Lebanon' },
    { label: 'Iraq', value: 'Iraq' },
];

const CITIES_BY_COUNTRY: Record<string, DropdownOption[]> = {
    'United Arab Emirates': [{ label: 'Dubai', value: 'Dubai' }, { label: 'Abu Dhabi', value: 'Abu Dhabi' }, { label: 'Sharjah', value: 'Sharjah' }, { label: 'Ajman', value: 'Ajman' }, { label: 'Ras Al Khaimah', value: 'Ras Al Khaimah' }, { label: 'Fujairah', value: 'Fujairah' }, { label: 'Umm Al Quwain', value: 'Umm Al Quwain' }, { label: 'Al Ain', value: 'Al Ain' }],
    'Saudi Arabia': [{ label: 'Riyadh', value: 'Riyadh' }, { label: 'Jeddah', value: 'Jeddah' }, { label: 'Mecca', value: 'Mecca' }, { label: 'Medina', value: 'Medina' }, { label: 'Dammam', value: 'Dammam' }, { label: 'Khobar', value: 'Khobar' }, { label: 'Tabuk', value: 'Tabuk' }, { label: 'Abha', value: 'Abha' }, { label: 'Taif', value: 'Taif' }, { label: 'Buraidah', value: 'Buraidah' }],
    'Kuwait': [{ label: 'Kuwait City', value: 'Kuwait City' }, { label: 'Hawalli', value: 'Hawalli' }, { label: 'Salmiya', value: 'Salmiya' }, { label: 'Jahra', value: 'Jahra' }, { label: 'Ahmadi', value: 'Ahmadi' }, { label: 'Farwaniya', value: 'Farwaniya' }],
    'Qatar': [{ label: 'Doha', value: 'Doha' }, { label: 'Al Rayyan', value: 'Al Rayyan' }, { label: 'Al Wakrah', value: 'Al Wakrah' }, { label: 'Al Khor', value: 'Al Khor' }, { label: 'Umm Salal', value: 'Umm Salal' }],
    'Bahrain': [{ label: 'Manama', value: 'Manama' }, { label: 'Riffa', value: 'Riffa' }, { label: 'Muharraq', value: 'Muharraq' }, { label: 'Hamad Town', value: 'Hamad Town' }, { label: 'Isa Town', value: 'Isa Town' }],
    'Oman': [{ label: 'Muscat', value: 'Muscat' }, { label: 'Salalah', value: 'Salalah' }, { label: 'Sohar', value: 'Sohar' }, { label: 'Nizwa', value: 'Nizwa' }, { label: 'Sur', value: 'Sur' }],
    'Egypt': [{ label: 'Cairo', value: 'Cairo' }, { label: 'Alexandria', value: 'Alexandria' }, { label: 'Giza', value: 'Giza' }, { label: 'Sharm El Sheikh', value: 'Sharm El Sheikh' }, { label: 'Luxor', value: 'Luxor' }, { label: 'Aswan', value: 'Aswan' }, { label: 'Hurghada', value: 'Hurghada' }],
    'Jordan': [{ label: 'Amman', value: 'Amman' }, { label: 'Irbid', value: 'Irbid' }, { label: 'Zarqa', value: 'Zarqa' }, { label: 'Aqaba', value: 'Aqaba' }, { label: 'Madaba', value: 'Madaba' }],
    'Lebanon': [{ label: 'Beirut', value: 'Beirut' }, { label: 'Tripoli', value: 'Tripoli' }, { label: 'Sidon', value: 'Sidon' }, { label: 'Byblos', value: 'Byblos' }, { label: 'Zahle', value: 'Zahle' }],
    'Iraq': [{ label: 'Baghdad', value: 'Baghdad' }, { label: 'Basra', value: 'Basra' }, { label: 'Erbil', value: 'Erbil' }, { label: 'Mosul', value: 'Mosul' }, { label: 'Najaf', value: 'Najaf' }],
};

interface DropdownFieldProps {
    label: string;
    value: string | null;
    placeholder: string;
    options: DropdownOption[];
    onSelect: (value: string) => void;
    isRTL: boolean;
}

function DropdownField({ label, value, placeholder, options, onSelect, isRTL }: DropdownFieldProps) {
    const { primaryColor } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const selectedLabel = value ? options.find((opt) => opt.value === value)?.label ?? placeholder : placeholder;

    return (
        <View style={styles.dropdownField}>
            <Text style={styles.dropdownLabel}>{label}</Text>
            <TouchableOpacity style={[styles.dropdownButton, isRTL && styles.rowReverse]} onPress={() => setIsOpen(true)} activeOpacity={0.75}>
                <Text style={[styles.dropdownButtonText, !value && styles.dropdownPlaceholder]} numberOfLines={1} ellipsizeMode="tail">{selectedLabel}</Text>
                <Ionicons name="chevron-down" size={16} color="#859BAB" />
            </TouchableOpacity>
            <Modal visible={isOpen} transparent animationType="fade" onRequestClose={() => setIsOpen(false)}>
                <TouchableOpacity style={styles.dropdownOverlay} onPress={() => setIsOpen(false)} activeOpacity={1}>
                    <View style={styles.dropdownMenu}>
                        {options.map((item) => (
                            <TouchableOpacity key={item.value} style={[styles.dropdownItem, isRTL && styles.rowReverse]} onPress={() => { onSelect(item.value); setIsOpen(false); }}>
                                <Text style={styles.dropdownItemText}>{item.label}</Text>
                                {value === item.value && <Ionicons name="checkmark" size={18} color={primaryColor} />}
                            </TouchableOpacity>
                        ))}
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

// Custom hook to create animation values that work with Fast Refresh
function useBottomSheetAnimation(visible: boolean, onClose: () => void) {
    const [animationValues, setAnimationValues] = useState(() => ({
        translateY: new Animated.Value(SCREEN_HEIGHT),
        opacity: new Animated.Value(0),
    }));
    
    const panResponder = useMemo(() => {
        return PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 0,
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dy > 0) {
                    animationValues.translateY.setValue(gestureState.dy);
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 100) {
                    Animated.timing(animationValues.translateY, {
                        toValue: SCREEN_HEIGHT,
                        duration: 350,
                        easing: (t) => 1 - Math.pow(1 - t, 3),
                        useNativeDriver: true,
                    }).start(() => onClose());
                } else {
                    Animated.timing(animationValues.translateY, {
                        toValue: 0,
                        duration: 250,
                        easing: (t) => 1 - Math.pow(1 - t, 3),
                        useNativeDriver: true,
                    }).start();
                }
            },
        });
    }, [animationValues.translateY, onClose]);

    useEffect(() => {
        const translateY = new Animated.Value(visible ? 0 : SCREEN_HEIGHT);
        const opacity = new Animated.Value(visible ? 1 : 0);
        setAnimationValues({ translateY, opacity });
        
        let animation: Animated.CompositeAnimation | null = null;
        
        if (visible) {
            translateY.setValue(SCREEN_HEIGHT);
            opacity.setValue(0);
            
            animation = Animated.parallel([
                Animated.timing(translateY, {
                    toValue: 0,
                    duration: 350,
                    easing: (t) => 1 - Math.pow(1 - t, 3),
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 300,
                    easing: (x) => x * x * x,
                    useNativeDriver: true,
                }),
            ]);
            animation.start();
        } else {
            animation = Animated.parallel([
                Animated.timing(translateY, {
                    toValue: SCREEN_HEIGHT,
                    duration: 400,
                    easing: (t) => 1 - Math.pow(1 - t, 4),
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]);
            animation.start();
        }

        return () => {
            if (animation) {
                animation.stop();
            }
        };
    }, [visible]);

    return { ...animationValues, panResponder };
}

export default function FilterBottomSheet({ visible, onClose }: FilterBottomSheetProps) {
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    
    const { translateY, opacity, panResponder } = useBottomSheetAnimation(visible, onClose);
    
    const [filters, setFilters] = useState<FilterState>({
        jobRole: '🚀 Founder',
        industry: null,
        country: null,
        residence: null,
        city: null,
    });

    const availableCities = useMemo(() => {
        const countryToUse = filters.country || filters.residence;
        return countryToUse ? (CITIES_BY_COUNTRY[countryToUse] || []) : [];
    }, [filters.country, filters.residence]);

    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            if (visible) {
                onClose();
                return true;
            }
            return false;
        });
        return () => backHandler.remove();
    }, [visible, onClose]);

    const handleJobRoleSelect = (role: JobRole) => setFilters(prev => ({ ...prev, jobRole: role }));
    const handleCountrySelect = (value: string) => setFilters(prev => ({ ...prev, country: value, city: prev.city && CITIES_BY_COUNTRY[value]?.some(c => c.value === prev.city) ? prev.city : null }));
    const handleResidenceSelect = (value: string) => setFilters(prev => ({ ...prev, residence: value, city: prev.city && CITIES_BY_COUNTRY[value]?.some(c => c.value === prev.city) ? prev.city : null }));
    const handleClear = () => setFilters({ jobRole: null, industry: null, country: null, residence: null, city: null });
    const handleShowResults = () => onClose();

    return (
        <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
            <View style={styles.overlay} pointerEvents="box-none">
                <Pressable style={[styles.backdrop, { opacity }]} onPress={onClose} />
                
                <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]} {...panResponder.panHandlers}>
                    <View style={styles.dragHandleContainer}>
                        <View style={styles.dragHandle} />
                    </View>
                    
                    <View style={styles.contentContainer}>
                        <View style={[styles.header, isRTL && styles.rowReverse]}>
                            <View style={styles.headerSpacer} />
                            <Text style={styles.headerTitle}>{t('Filter')}</Text>
                            <TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.7}>
                                <SvgXml xml={closeIconSvg} width={10} height={10} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollContentContainer} showsVerticalScrollIndicator={false}>
                            <View style={styles.filterSection}>
                                <Text style={styles.filterLabel}>{t('Jobs')}</Text>
                                <View style={styles.chipsContainer}>
                                    {JOB_ROLES.map((role) => (
                                        <TouchableOpacity
                                            key={role}
                                            style={[
                                                styles.chip,
                                                filters.jobRole === role ? styles.chipActive : styles.chipInactive,
                                                filters.jobRole === role && { backgroundColor: primaryColor, borderColor: primaryColor },
                                            ]}
                                            onPress={() => handleJobRoleSelect(role)}
                                            activeOpacity={0.7}
                                        >
                                            <Text style={[styles.chipText, filters.jobRole === role ? styles.chipTextActive : styles.chipTextInactive]}>{role}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={[styles.dropdownRow, isRTL && styles.rowReverse]}>
                                <DropdownField label={t('Industry')} value={filters.industry} placeholder={t('Select Industry')} options={INDUSTRIES} onSelect={(value) => setFilters(prev => ({ ...prev, industry: value }))} isRTL={isRTL} />
                                <DropdownField label={t('Country')} value={filters.country} placeholder={t('Select country')} options={COUNTRIES} onSelect={handleCountrySelect} isRTL={isRTL} />
                            </View>

                            <View style={[styles.dropdownRow, isRTL && styles.rowReverse]}>
                                <DropdownField label={t('Residence')} value={filters.residence} placeholder={t('Select country')} options={COUNTRIES} onSelect={handleResidenceSelect} isRTL={isRTL} />
                                <DropdownField label={t('City')} value={filters.city} placeholder={t('Select City')} options={availableCities.length > 0 ? availableCities : CITIES_BY_COUNTRY['United Arab Emirates']} onSelect={(value) => setFilters(prev => ({ ...prev, city: value }))} isRTL={isRTL} />
                            </View>
                        </ScrollView>

                        <View style={[styles.footer, isRTL && styles.rowReverse]}>
                            <TouchableOpacity style={styles.clearButton} onPress={handleClear} activeOpacity={0.7}>
                                <Text style={styles.clearButtonText}>{t('Clear')}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.showResultsButton, { backgroundColor: primaryColor }]} onPress={handleShowResults} activeOpacity={0.8}>
                                <Text style={styles.showResultsText}>{t('Show 20 Results')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'transparent' },
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: '90%',
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 10,
        paddingBottom: Platform.OS === 'ios' ? 34 : 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 16,
    },
    dragHandleContainer: { alignItems: 'center', paddingVertical: 8 },
    dragHandle: { width: 36, height: 6, backgroundColor: '#C8CFD8', borderRadius: 16 },
    rowReverse: { flexDirection: 'row-reverse' },
    contentContainer: { flex: 1, paddingHorizontal: 16, alignItems: 'center' },
    scrollContent: { width: '100%' },
    scrollContentContainer: { gap: 16, paddingBottom: 8 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' },
    headerSpacer: { width: 34 },
    headerTitle: { fontSize: 18, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000', textAlign: 'center', flex: 1 },
    closeButton: { width: 34, height: 34, borderRadius: 9999, backgroundColor: '#ECEFF2', justifyContent: 'center', alignItems: 'center' },
    filterSection: { gap: 8 },
    filterLabel: { fontSize: 16, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000', letterSpacing: 0.2 },
    chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, minHeight: 32, justifyContent: 'center', alignItems: 'center' },
    chipActive: { backgroundColor: '#CBD5E1', borderColor: '#CBD5E1' },
    chipInactive: { backgroundColor: '#FFFFFF', borderColor: '#D5DDE2' },
    chipText: { fontSize: 12, fontFamily: 'InstrumentSans_500Medium', lineHeight: 16 },
    chipTextActive: { color: '#FFFFFF' },
    chipTextInactive: { color: '#22292F' },
    dropdownRow: { flexDirection: 'row', gap: 12, width: '100%' },
    dropdownField: { flex: 1, gap: 6 },
    dropdownLabel: { fontSize: 14, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000', marginBottom: 2 },
    dropdownButton: { width: '100%', minHeight: 44, borderWidth: 1, borderColor: '#D5DDE2', borderRadius: 12, backgroundColor: '#F9FAFB', paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', overflow: 'hidden' },
    dropdownButtonText: { fontSize: 14, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000', flex: 1, marginRight: 8, lineHeight: 20 },
    dropdownPlaceholder: { color: '#859BAB' },
    dropdownOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.3)', justifyContent: 'center' },
    dropdownMenu: { marginHorizontal: 20, backgroundColor: 'rgba(255, 255, 255, 0.85)', borderRadius: 20, maxHeight: 300, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.7)', overflow: 'hidden', shadowColor: '#000000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 10 } as any,
    dropdownItem: { paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(213, 221, 226, 0.4)' },
    dropdownItemText: { fontSize: 16, color: '#000000', fontFamily: 'InstrumentSans_500Medium' },
    footer: { flexDirection: 'row', gap: 12, width: '100%', marginTop: 8 },
    clearButton: { flex: 1, height: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
    clearButtonText: { fontSize: 14, fontFamily: 'InstrumentSans_700Bold', color: '#22292F' },
    showResultsButton: { flex: 1, height: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 8, backgroundColor: '#CBD5E1' },
    showResultsText: { fontSize: 14, fontFamily: 'InstrumentSans_700Bold', color: '#FFFFFF' },
});
