import React, { useState } from 'react';
import {
    Animated,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme, withAlpha } from '../theme/ThemeContext';
import { SvgXml } from 'react-native-svg';
import FilterBottomSheet from '../components/FilterBottomSheet';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';

const chatIconSvg = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M9.00149 0C4.03149 0 0.00246235 4.02902 0.00246235 8.99902C0.00246235 10.339 0.30254 11.619 0.83254 12.758C1.04254 13.198 1.0426 13.708 0.892599 14.178L0.0525112 16.678C-0.207489 17.458 0.542531 18.208 1.32253 17.948L3.82253 17.108C4.29253 16.958 4.80245 16.958 5.24245 17.168C6.38245 17.698 7.66246 17.998 9.00246 17.998C13.9725 17.998 18.0015 13.969 18.0015 8.99902C18.0005 4.02902 13.9715 0 9.00149 0ZM5.00246 10C4.45046 10 3.99758 9.552 3.99758 9C3.99758 8.448 4.44045 8 4.99245 8H5.00246C5.55546 8 6.00246 8.448 6.00246 9C6.00246 9.552 5.55546 10 5.00246 10ZM9.00246 10C8.45046 10 7.99758 9.552 7.99758 9C7.99758 8.448 8.44045 8 8.99245 8H9.00246C9.55546 8 10.0025 8.448 10.0025 9C10.0025 9.552 9.55546 10 9.00246 10ZM13.0025 10C12.4505 10 11.9976 9.552 11.9976 9C11.9976 8.448 12.4405 8 12.9925 8H13.0025C13.5555 8 14.0025 8.448 14.0025 9C14.0025 9.552 13.5555 10 13.0025 10Z" fill="#B0BFC9"/>
</svg>`;

// Mock Data for Members
const MEMBERS = [
    { id: '1', name: 'Abi Grewich', avatar: 'https://i.pravatar.cc/150?u=1' },
    { id: '2', name: 'Addison Gray', avatar: 'https://i.pravatar.cc/150?u=2' },
    { id: '3', name: 'Agatha Romanyuk', avatar: 'https://i.pravatar.cc/150?u=3' },
    { id: '4', name: 'Aiden Mitchell', avatar: 'https://i.pravatar.cc/150?u=4' },
    { id: '5', name: 'Ally Alexx', avatar: 'https://i.pravatar.cc/150?u=5' },
    { id: '6', name: 'Alexis Green', avatar: 'https://i.pravatar.cc/150?u=6' },
    { id: '7', name: 'Alex Seann', avatar: 'https://i.pravatar.cc/150?u=7' },
    { id: '8', name: 'Abi Grewich', avatar: 'https://i.pravatar.cc/150?u=8' }, // Duplicate name in design?
];

const TABS = ['Members', 'Companies'];

type NavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

export default function ExploreScreen() {
    const insets = useSafeAreaInsets();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const navigation = useNavigation<NavigationProp>();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState(0);
    const [tabContainerWidth, setTabContainerWidth] = useState(0);
    const [filterVisible, setFilterVisible] = useState(false);
    const tabIndicatorX = React.useRef(new Animated.Value(0)).current;
    const tabCount = TABS.length;
    const tabPillWidth = tabContainerWidth > 8 ? (tabContainerWidth - 8) / tabCount : 0;

    React.useEffect(() => {
        if (!tabPillWidth) return;
        const visualIndex = isRTL ? tabCount - 1 - activeTab : activeTab;
        Animated.spring(tabIndicatorX, {
            toValue: visualIndex * tabPillWidth,
            useNativeDriver: true,
            stiffness: 320,
            damping: 30,
            mass: 0.9,
        }).start();
    }, [activeTab, isRTL, tabCount, tabPillWidth, tabIndicatorX]);

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            {/* Header Section */}
            <View style={[styles.headerContainer, { paddingTop: insets.top + 16 }]}>
                {/* Greeting Row */}
                <View style={[styles.headerRow, isRTL && styles.rowReverse]}>
                    <Text style={styles.greeting}>{t('Explore')}</Text>
                    <TouchableOpacity style={[styles.bellCircle, { backgroundColor: withAlpha(primaryColor, 0.18) }]}>
                        <Ionicons name="notifications-outline" size={20} color={primaryColor} />
                    </TouchableOpacity>
                </View>

                {/* Search Bar */}
                {/* Tabs */}
                <View
                    style={[styles.tabContainer, isRTL && styles.rowReverse]}
                    onLayout={(event) => setTabContainerWidth(event.nativeEvent.layout.width)}
                >
                    {tabPillWidth > 0 && (
                        <Animated.View
                            pointerEvents="none"
                            style={[
                                styles.tabPill,
                                {
                                    width: tabPillWidth,
                                    transform: [{ translateX: tabIndicatorX }],
                                },
                            ]}
                        />
                    )}
                    {TABS.map((tab, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.tab}
                            onPress={() => setActiveTab(index)}
                            activeOpacity={0.7}
                        >
                            <Text style={[
                                styles.tabText,
                                activeTab === index && styles.tabTextActive,
                                activeTab === index && { color: primaryColor },
                            ]}>
                                {t(tab)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Content */}
            <ScrollView
                style={styles.content}
                contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
                showsVerticalScrollIndicator={false}
            >
                <Text style={[styles.sectionTitle, isRTL && { textAlign: 'right' }]}>
                    {activeTab === 0 ? t('All Members') : t('All Companies')}
                </Text>
                <View style={[styles.searchBar, isRTL && styles.rowReverse]}>
                    <Ionicons name="search" size={20} color="#859BAB" />
                    <TextInput
                        style={[styles.searchInput, isRTL && { textAlign: 'right' }]}
                        placeholder={activeTab === 0 ? t('Search members') : t('Search companies')}
                        placeholderTextColor="#859BAB"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    <TouchableOpacity onPress={() => setFilterVisible(true)}>
                        <Ionicons name="options-outline" size={20} color="#859BAB" />
                    </TouchableOpacity>
                </View>

                {activeTab === 0 ? (
                    <View style={styles.membersList}>
                        {MEMBERS.map((member, index) => (
                            <TouchableOpacity 
                                key={index} 
                                style={[styles.memberCard, isRTL && styles.rowReverse]} 
                                activeOpacity={0.7}
                                onPress={() => navigation.navigate('ChatDetail', {
                                    name: member.name,
                                    avatarUrl: member.avatar,
                                    isOnline: true,
                                })}
                            >
                                <View style={[styles.memberInfo, isRTL && styles.rowReverse]}>
                                    {/* Avatar */}
                                    <View style={styles.avatarContainer}>
                                        <View style={[styles.avatarInitials, { backgroundColor: withAlpha(primaryColor, 0.1) }]}>
                                            <Text style={[styles.avatarInitialsText, { color: primaryColor }]}>
                                                {member.name.split(' ').length >= 2
                                                    ? `${member.name.split(' ')[0][0]}${member.name.split(' ')[member.name.split(' ').length - 1][0]}`
                                                    : member.name.slice(0, 2).toUpperCase()}
                                            </Text>
                                        </View>
                                    </View>
                                    <Text style={styles.memberName}>{member.name}</Text>
                                </View>

                                <TouchableOpacity 
                                    style={styles.chatButton}
                                    onPress={() => navigation.navigate('ChatDetail', {
                                        name: member.name,
                                        avatarUrl: member.avatar,
                                        isOnline: true,
                                    })}
                                >
                                    <SvgXml xml={chatIconSvg} width={24} height={24} />
                                </TouchableOpacity>
                            </TouchableOpacity>
                        ))}
                    </View>
                ) : (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateText}>{t('No companies yet')}</Text>
                    </View>
                )}
            </ScrollView>

            {/* Filter Bottom Sheet */}
            <FilterBottomSheet
                visible={filterVisible}
                onClose={() => setFilterVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    headerContainer: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        gap: 16,
        backgroundColor: '#FFFFFF',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    greeting: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    bellCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        height: 44,
        paddingHorizontal: 12,
        gap: 10,
        marginBottom: 16,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        height: '100%',
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#ECEFF2',
        borderRadius: 8,
        padding: 4,
        position: 'relative',
        overflow: 'hidden',
    },
    tabPill: {
        position: 'absolute',
        left: 4,
        top: 4,
        bottom: 4,
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    tab: {
        flex: 1,
        height: 36,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    tabText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#516778',
    },
    tabTextActive: {
        color: '#3F52FF',
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        marginBottom: 16,
        marginTop: 8,
    },
    membersList: {
        gap: 16,
    },
    emptyState: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        paddingVertical: 24,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyStateText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    memberCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 4,
    },
    memberInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatarContainer: {
        width: 42,
        height: 42,
        borderRadius: 10, // Squircle-ish
        position: 'relative',
    },
    avatarInitials: {
        width: '100%',
        height: '100%',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarInitialsText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    memberName: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    chatButton: {
        padding: 4,
    },
});
