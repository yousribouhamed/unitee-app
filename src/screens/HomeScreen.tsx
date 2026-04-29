import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
    RefreshControl,
    Animated,
    Easing,
    Dimensions,
    ActivityIndicator,
    Platform,
    TextInput,
} from 'react-native';
import Constants from 'expo-constants'; // Added Constants import
import EventDateBadge from '../components/EventDateBadge'; // Added EventDateBadge import
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SymbolView } from 'expo-symbols';
import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { RootStackParamList } from '../navigation';
import CalendarView from '../components/CalendarView';
import ProgressiveBlurOverlay from '../components/ProgressiveBlurOverlay';
import { useLocalization } from '../localization/LocalizationContext';
import { replacePrimaryColor, useTheme, withAlpha } from '../theme/ThemeContext';

import { useData } from '../services/DataContext';
import { fetchTeamLogoFromWebsite } from '../utils/teamLogo';

let LiquidGlassView: any = null;
let isLiquidGlassSupported = false;

try {
    const liquidGlass = require('@callstack/liquid-glass');
    LiquidGlassView = liquidGlass.LiquidGlassView;
    isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
} catch {
    // Liquid Glass not available
}

const HELLO_WORDS = ['Hello', 'Bonjour', 'Hola', 'مرحبا', 'こんにちは'];
const HELLO_HOLD_MS = 5000;
const HELLO_TRANSITION_MS = 700;
const HELLO_LINE_HEIGHT = 30;
/* ── Assets ── */
const eventCommunityImg = require('../assets/event-community-meetup.png');
const eventArtImg = require('../assets/event-art-festival.png');

/* ── SVG Icons (inline) ── */
const tagIconSvg = `<svg viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.94 2.48C4.06 2.48 4.15 2.39 4.15 2.28C4.15 2.16 4.06 2.07 3.94 2.07C3.83 2.07 3.73 2.16 3.73 2.28C3.73 2.39 3.83 2.48 3.94 2.48Z" fill="#D8E6FF"/><path d="M0.4 2.48V5.06C0.4 5.28 0.49 5.49 0.64 5.64L3.44 8.44C3.61 8.61 3.84 8.72 4.09 8.73C4.33 8.75 4.58 8.67 4.77 8.52M5.06 0.4C5.28 0.4 5.49 0.49 5.64 0.64L8.44 3.44C8.53 3.53 8.61 3.64 8.66 3.77C8.71 3.89 8.74 4.02 8.74 4.15C8.74 4.28 8.71 4.41 8.66 4.53C8.61 4.66 8.53 4.77 8.44 4.86L6.53 6.77C6.43 6.87 6.32 6.94 6.2 6.99C6.08 7.04 5.95 7.07 5.82 7.07C5.68 7.07 5.55 7.04 5.43 6.99C5.31 6.94 5.2 6.87 5.11 6.77L2.31 3.98C2.15 3.82 2.07 3.61 2.07 3.39V0.82C2.07 0.71 2.11 0.6 2.19 0.52C2.27 0.44 2.37 0.4 2.48 0.4H5.06ZM4.15 2.28C4.15 2.39 4.06 2.48 3.94 2.48C3.83 2.48 3.73 2.39 3.73 2.28C3.73 2.16 3.83 2.07 3.94 2.07C4.06 2.07 4.15 2.16 4.15 2.28Z" stroke="#D8E6FF" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── Upcoming Empty State SVGs (from Figma node 1181:3937) ── */
const emptyStateCircleSvg = `<svg viewBox="0 0 185.09 150.385" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Fill 34" fill-rule="evenodd" clip-rule="evenodd" d="M186.55 25.8972C186.55 27.1916 185.502 28.2406 184.208 28.2406C182.914 28.2406 181.865 27.1916 181.865 25.8972C181.865 24.6027 182.914 23.5538 184.208 23.5538C185.502 23.5538 186.55 24.6027 186.55 25.8972" fill="#EBECEE"/>
<path id="Stroke 36" fill-rule="evenodd" clip-rule="evenodd" d="M60.6696 135.343C60.6696 136.159 60.0085 136.821 59.1927 136.821C58.3773 136.821 57.7162 136.159 57.7162 135.343C57.7162 134.527 58.3773 133.866 59.1927 133.866C60.0085 133.866 60.6696 134.527 60.6696 135.343Z" stroke="#D2D8DF" stroke-width="2.921" stroke-linecap="round"/>
<path id="Stroke 38" fill-rule="evenodd" clip-rule="evenodd" d="M59.791 17.8C59.791 18.7765 58.9998 19.5675 58.024 19.5675C57.0482 19.5675 56.257 18.7765 56.257 17.8C56.257 16.8239 57.0482 16.0325 58.024 16.0325C58.9998 16.0325 59.791 16.8239 59.791 17.8Z" stroke="#D2D8DF" stroke-width="2.921" stroke-linecap="round"/>
<path id="Stroke 40" fill-rule="evenodd" clip-rule="evenodd" d="M104.865 151.702C103.735 152.132 102.472 151.565 102.042 150.436C101.613 149.306 102.179 148.042 103.309 147.612C104.438 147.183 105.701 147.75 106.131 148.879C106.561 150.009 105.994 151.273 104.865 151.702Z" stroke="#D2D8DF" stroke-width="2.921" stroke-linecap="round"/>
</svg>`;

const emptyStateDocsSvg = `<svg viewBox="0 0 61.6056 77.3742" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Fill 1" fill-rule="evenodd" clip-rule="evenodd" d="M56.0775 72.663H12.8985C9.85936 72.663 7.37166 70.1679 7.37166 67.1186V5.54318C7.37166 2.49381 9.85936 0 12.8985 0H56.0775C59.1179 0 61.6056 2.49381 61.6056 5.54318V67.1186C61.6056 70.1679 59.1179 72.663 56.0775 72.663" fill="#E0E2EE"/>
<path id="Fill 3" fill-rule="evenodd" clip-rule="evenodd" d="M52.3917 75.2957H9.2127C6.17355 75.2957 3.68585 72.8007 3.68585 69.7513V8.17595C3.68585 5.12657 6.17355 2.63277 9.2127 2.63277H52.3917C55.4321 2.63277 57.9198 5.12657 57.9198 8.17595V69.7513C57.9198 72.8007 55.4321 75.2957 52.3917 75.2957" fill="#E8EBF2"/>
<path id="Fill 5" fill-rule="evenodd" clip-rule="evenodd" d="M48.8066 77.3742H5.53831C2.49288 77.3742 3.41243e-05 74.8894 3.41243e-05 71.8527V10.5323C3.41243e-05 7.49553 2.49288 5.01205 5.53831 5.01205H48.8066C51.8533 5.01205 54.3461 7.49553 54.3461 10.5323V71.8527C54.3461 74.8894 51.8533 77.3742 48.8066 77.3742" fill="#D8DBEA"/>
<path id="Fill 8" fill-rule="evenodd" clip-rule="evenodd" d="M48.8066 77.3742H5.53831C2.49288 77.3742 3.41243e-05 74.8894 3.41243e-05 71.8527V10.5323C3.41243e-05 7.49553 2.49288 5.01205 5.53831 5.01205H48.8066C51.8533 5.01205 54.3461 7.49553 54.3461 10.5323V71.8527C54.3461 74.8894 51.8533 77.3742 48.8066 77.3742" fill="#F1F2F7"/>
<path id="Fill 11" fill-rule="evenodd" clip-rule="evenodd" d="M42.5699 23.6945H10.611C9.69836 23.6945 8.95128 22.9838 8.95128 22.1155C8.95128 21.246 9.69836 20.5353 10.611 20.5353H42.5699C43.4826 20.5353 44.2297 21.246 44.2297 22.1155C44.2297 22.9838 43.4826 23.6945 42.5699 23.6945" fill="#E0E2EE"/>
<path id="Fill 13" fill-rule="evenodd" clip-rule="evenodd" d="M42.5699 33.1722H10.611C9.69836 33.1722 8.95128 32.4615 8.95128 31.5932C8.95128 30.7237 9.69836 30.013 10.611 30.013H42.5699C43.4826 30.013 44.2297 30.7237 44.2297 31.5932C44.2297 32.4615 43.4826 33.1722 42.5699 33.1722" fill="#E0E2EE"/>
<path id="Fill 15" fill-rule="evenodd" clip-rule="evenodd" d="M42.5699 42.65H10.611C9.69836 42.65 8.95128 41.9393 8.95128 41.071C8.95128 40.2027 9.69836 39.4908 10.611 39.4908H42.5699C43.4826 39.4908 44.2297 40.2027 44.2297 41.071C44.2297 41.9393 43.4826 42.65 42.5699 42.65" fill="#E0E2EE"/>
<path id="Fill 17" fill-rule="evenodd" clip-rule="evenodd" d="M42.5699 52.1279H10.611C9.69836 52.1279 8.95128 51.4171 8.95128 50.5488C8.95128 49.6794 9.69836 48.9686 10.611 48.9686H42.5699C43.4826 48.9686 44.2297 49.6794 44.2297 50.5488C44.2297 51.4171 43.4826 52.1279 42.5699 52.1279" fill="#E0E2EE"/>
<path id="Fill 19" fill-rule="evenodd" clip-rule="evenodd" d="M27.2931 61.6056H10.6181C9.70156 61.6056 8.95128 60.8948 8.95128 60.0265C8.95128 59.1571 9.70156 58.4463 10.6181 58.4463H27.2931C28.2096 58.4463 28.9599 59.1571 28.9599 60.0265C28.9599 60.8948 28.2096 61.6056 27.2931 61.6056" fill="#E0E2EE"/>
</svg>`;

const emptyStateSearchSvg = `<svg viewBox="0 0 72.663 71.6099" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Fill 21" fill-rule="evenodd" clip-rule="evenodd" d="M35.676 35.1397C29.2855 41.5292 19.3922 42.25 12.2097 37.3169C11.2918 36.6751 10.4181 35.9543 9.60342 35.1397C9.184 34.7217 8.78869 34.2903 8.41617 33.8361C7.67113 32.9291 7.01854 31.9618 6.48388 30.9623C5.54185 29.2742 4.90133 27.4829 4.55159 25.6313C3.4233 19.8247 5.11037 13.5747 9.60342 9.08371C14.1072 4.57938 20.3583 2.90331 26.1659 4.02069C28.0165 4.38109 29.8094 5.0215 31.4978 5.95265C32.4988 6.49928 33.4529 7.15175 34.3614 7.89667C34.8143 8.26779 35.2458 8.66436 35.6639 9.08371C36.48 9.8983 37.2116 10.7705 37.8414 11.6896C42.7767 18.8695 42.0544 28.7624 35.676 35.1397" fill="white" fill-opacity="0.1"/>
<path id="Fill 23" fill-rule="evenodd" clip-rule="evenodd" d="M33.8878 33.8814C27.2393 40.5311 16.465 40.5299 9.81531 33.8814C3.17429 27.2404 3.17429 16.4648 9.82397 9.81634C16.465 3.17531 27.2393 3.17531 33.8804 9.81634C40.5288 16.4648 40.5288 27.2404 33.8878 33.8814M37.2998 6.4004C28.7659 -2.13347 14.937 -2.13347 6.40318 6.4004C-2.12944 14.933 -2.13687 28.7706 6.39576 37.3044C14.1626 45.0688 26.3362 45.769 34.8985 39.394C35.7348 38.7705 36.5402 38.0715 37.3084 37.3044C38.0755 36.5362 38.7745 35.7308 39.3967 34.8945C45.7718 26.3309 45.0654 14.166 37.2998 6.4004" fill="#E0E2EE"/>
<defs>
<linearGradient id="paint0_linear_3262_329064" x1="56.3402" y1="22.6413" x2="23.6945" y2="55.287" gradientUnits="userSpaceOnUse">
<stop stop-color="#3F52FF"/>
<stop offset="1" stop-color="#3F52FF"/>
</linearGradient>
<linearGradient id="paint1_linear_3262_329064" x1="44.2296" y1="32.6457" x2="33.6988" y2="43.1765" gradientUnits="userSpaceOnUse">
<stop stop-color="#FF404E"/>
<stop offset="1" stop-color="#FF62A5"/>
</linearGradient>
</defs>
<path id="Fill 25" fill-rule="evenodd" clip-rule="evenodd" d="M70.8844 69.4729L70.5261 69.8312C68.1559 72.2027 64.2745 72.2027 61.903 69.8312L40.0174 47.9456L48.9988 38.9642L70.8844 60.8498C73.2559 63.2213 73.2559 67.1015 70.8844 69.4729" fill="url(#paint0_linear_3262_329064)"/>
<path id="Fill 27" fill-rule="evenodd" clip-rule="evenodd" d="M39.8685 34.2253L46.3358 40.6926L41.7444 45.2827L35.2784 38.8154C36.1318 38.1792 36.9523 37.4659 37.7376 36.6832C38.5203 35.9005 39.2335 35.0787 39.8685 34.2253" fill="#E0E2EE"/>
<path id="Fill 29" fill-rule="evenodd" clip-rule="evenodd" d="M70.5568 60.5807L61.6326 69.5037L60.0259 67.8959L68.949 58.9728L70.5568 60.5807Z" fill="#EF545F"/>
<path id="Fill 31" fill-rule="evenodd" clip-rule="evenodd" d="M49.4951 39.2732L40.3264 48.442L38.9642 47.0799L48.1328 37.9111L49.4951 39.2732Z" fill="url(#paint1_linear_3262_329064)"/>
<path id="Fill 33" fill-rule="evenodd" clip-rule="evenodd" d="M29.4864 7.52881L7.00118 30.0129C6.15438 28.4953 5.57861 26.8849 5.26543 25.2203L24.6935 5.79195C26.357 6.11716 27.9687 6.6917 29.4864 7.52881" fill-opacity="0.5" fill="white"/>
<path id="Fill 35" fill-rule="evenodd" clip-rule="evenodd" d="M36.858 12.8731L12.549 35.8049C11.6785 35.2318 10.8499 34.5868 10.0772 33.8579C9.67944 33.4826 9.30327 33.0978 8.95124 32.6913L33.5563 9.47776C33.9872 9.81106 34.3964 10.1659 34.7929 10.5412C35.5656 11.2702 36.2607 12.0506 36.858 12.8731" fill-opacity="0.5" fill="white"/>
</svg>`;

/* ── Types ── */
type EventCardType = 'image' | 'vs';

interface EventData {
    id: string;
    type: EventCardType;
    chapter: string;
    league?: string;
    status: string;
    statusType: 'upcoming' | 'live' | 'booked';
    image?: any;
    day: string;
    month: string;
    title: string;
    time: string;
    location: string;
    // VS-specific
    team1Name?: string;
    team1Logo?: string;
    team2Name?: string;
    team2Logo?: string;
    vsGradient?: boolean;
    // Extra info
    tickets?: string;
    startDateISO?: string;
    description?: string;
    attendees?: number;
    isAttending?: boolean;
    maxSignups?: number;
}

function HomeHeaderActionGroup({
    onSearchPress,
    onBellPress,
    isRTL,
}: {
    onSearchPress: () => void;
    onBellPress: () => void;
    isRTL: boolean;
}) {
    const canUseLiquidGlass = Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView;

    const groupContent = (
        <View style={[styles.iconGroupContent, isRTL && styles.rowReverse]}>
            <TouchableOpacity style={styles.iconGroupButton} activeOpacity={0.75} onPress={onSearchPress}>
                {Platform.OS === 'ios' ? (
                    <SymbolView name="magnifyingglass" size={19} type="monochrome" tintColor="#1D2939" />
                ) : (
                    <Ionicons name="search" size={20} color="#1D2939" />
                )}
            </TouchableOpacity>
            <View style={styles.iconGroupDivider} />
            <TouchableOpacity style={styles.iconGroupButton} activeOpacity={0.75} onPress={onBellPress}>
                {Platform.OS === 'ios' ? (
                    <SymbolView name="bell" size={19} type="monochrome" tintColor="#1D2939" />
                ) : (
                    <Ionicons name="notifications-outline" size={20} color="#1D2939" />
                )}
            </TouchableOpacity>
        </View>
    );

    if (canUseLiquidGlass) {
        return (
            <LiquidGlassView
                style={styles.iconGroupContainer}
                effect="regular"
                interactive
                colorScheme="light"
                tintColor="rgba(255,255,255,0.12)"
            >
                {groupContent}
            </LiquidGlassView>
        );
    }

    return <View style={[styles.iconGroupContainer, styles.iconGroupFallback]}>{groupContent}</View>;
}

function HomeViewSwitchGroup({
    viewMode,
    onChange,
    isRTL,
    primaryColor,
    compact = false,
}: {
    viewMode: 'list' | 'calendar';
    onChange: (mode: 'list' | 'calendar') => void;
    isRTL: boolean;
    primaryColor: string;
    compact?: boolean;
}) {
    const canUseLiquidGlass = Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView;
    const groupContent = (
        <View style={[styles.iconGroupContent, isRTL && styles.rowReverse]}>
            <TouchableOpacity style={styles.iconGroupButton} activeOpacity={0.75} onPress={() => onChange('list')}>
                {Platform.OS === 'ios' ? (
                    <SymbolView
                        name="list.bullet"
                        size={16}
                        type="monochrome"
                        tintColor={viewMode === 'list' ? primaryColor : '#1D2939'}
                    />
                ) : (
                    <Ionicons
                        name="list"
                        size={16}
                        color={viewMode === 'list' ? primaryColor : '#1D2939'}
                    />
                )}
            </TouchableOpacity>
            <View style={styles.iconGroupDivider} />
            <TouchableOpacity style={styles.iconGroupButton} activeOpacity={0.75} onPress={() => onChange('calendar')}>
                {Platform.OS === 'ios' ? (
                    <SymbolView
                        name="calendar"
                        size={16}
                        type="monochrome"
                        tintColor={viewMode === 'calendar' ? primaryColor : '#1D2939'}
                    />
                ) : (
                    <Ionicons
                        name="calendar-outline"
                        size={16}
                        color={viewMode === 'calendar' ? primaryColor : '#1D2939'}
                    />
                )}
            </TouchableOpacity>
        </View>
    );

    if (canUseLiquidGlass) {
        return (
            <LiquidGlassView
                style={[styles.iconGroupContainer, compact && styles.iconGroupContainerCompact]}
                effect="regular"
                interactive
                colorScheme="light"
                tintColor="rgba(255,255,255,0.12)"
            >
                {groupContent}
            </LiquidGlassView>
        );
    }

    return (
        <View style={[styles.iconGroupContainer, compact && styles.iconGroupContainerCompact, styles.iconGroupFallback]}>
            {groupContent}
        </View>
    );
}

/* ── Mock Data ── */
const EVENTS: EventData[] = [
    {
        id: '1',
        type: 'image',
        chapter: 'Dubai Chapter',
        status: 'Upcoming',
        statusType: 'upcoming',
        image: eventCommunityImg,
        day: '28',
        month: 'Dec',
        title: 'Community Meetup:\nInnovation Summit 2024',
        time: '7:00 PM (+1 GMT)',
        location: 'Dubai Convention Center, Hall 3',
    },
    {
        id: '2',
        type: 'vs',
        chapter: 'Riyadh Chapter',
        status: 'Live',
        statusType: 'live',
        day: '25',
        month: 'Dec',
        title: 'Al Nassr vs Al Hilal – Derby\nMatch',
        time: '8:30 PM (+1 GMT)',
        location: 'Kingdom Arena, Riyadh',
        team1Name: 'Al Nassr',
        team1Logo: 'http://localhost:3845/assets/5aa98acf0b79ee9cd5581b2eb8331beb92f24ccf.svg',
        team2Name: 'Al-Hilal',
        team2Logo: 'http://localhost:3845/assets/e51d209e666b2b6d6bdf96bcfcce56319e2c748f.svg',
    },
    {
        id: '3',
        type: 'vs',
        chapter: 'Riyadh Chapter',
        status: 'Upcoming',
        statusType: 'upcoming',
        day: '24',
        month: 'Dec',
        title: 'Al Nassr vs Etihad',
        time: '8:30 PM (+1 GMT)',
        location: 'Kingdom Arena, Riyadh',
        team1Name: 'Team A',
        team2Name: 'Team B',
        vsGradient: true,
    },
    {
        id: '4',
        type: 'image',
        chapter: 'Abu Dhabi Chapter',
        status: 'Booked',
        statusType: 'booked',
        image: eventArtImg,
        day: '04',
        month: 'Dec',
        title: 'Art & Culter Festival',
        time: '8:30 PM (+1 GMT)',
        location: 'Louver Abu Dhabi',
        tickets: '20/80 Tickets Available',
    },
];

export default function HomeScreen() {
    const { events, isLoadingEvents, fetchEvents } = useData();
    const { primaryColor, refreshTheme } = useTheme();
    const insets = useSafeAreaInsets();
    const tabBarHeight = React.useContext(BottomTabBarHeightContext) ?? 0;
    const [isRefreshing, setIsRefreshing] = useState(false);
    const refreshSpin = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        if (events.length === 0) {
            void fetchEvents();
        }
    }, [events.length, fetchEvents]);
    const handleRefresh = React.useCallback(async () => {
        setIsRefreshing(true);
        try {
            await Promise.all([fetchEvents(), refreshTheme()]);
        } finally {
            setIsRefreshing(false);
        }
    }, [fetchEvents, refreshTheme]);
    React.useEffect(() => {
        if (!isRefreshing) {
            refreshSpin.stopAnimation();
            refreshSpin.setValue(0);
            return;
        }

        const animation = Animated.loop(
            Animated.timing(refreshSpin, {
                toValue: 1,
                duration: 850,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        );
        animation.start();
        return () => animation.stop();
    }, [isRefreshing, refreshSpin]);
    const { t, isRTL } = useLocalization();
    const [activeTab, setActiveTab] = useState(0);
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
    const [tabContainerWidth, setTabContainerWidth] = useState(0);
    const [helloIndex, setHelloIndex] = useState(0);
    const [helloNextIndex, setHelloNextIndex] = useState(1);
    const [helloTransitioning, setHelloTransitioning] = useState(false);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const tabIndicatorX = React.useRef(new Animated.Value(0)).current;
    const helloTransition = React.useRef(new Animated.Value(0)).current;

    // Search bar state & animation
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const searchAnim = React.useRef(new Animated.Value(0)).current; // 0 = closed, 1 = open
    const searchInputRef = React.useRef<TextInput>(null);

    const openSearch = React.useCallback(() => {
        setIsSearchOpen(true);
        Animated.timing(searchAnim, {
            toValue: 1,
            duration: 340,
            easing: Easing.bezier(0.4, 0, 0.2, 1),
            useNativeDriver: false, // need layout animation (width)
        }).start(() => {
            searchInputRef.current?.focus();
        });
    }, [searchAnim]);

    const closeSearch = React.useCallback(() => {
        searchInputRef.current?.blur();
        Animated.timing(searchAnim, {
            toValue: 0,
            duration: 280,
            easing: Easing.bezier(0.4, 0, 0.2, 1),
            useNativeDriver: false,
        }).start(() => {
            setIsSearchOpen(false);
            setSearchQuery('');
        });
    }, [searchAnim]);

    // Animated interpolations for search
    const searchBarWidth = searchAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1], // will use flex
    });
    const searchBarOpacity = searchAnim.interpolate({
        inputRange: [0, 0.3, 1],
        outputRange: [0, 0.5, 1],
    });
    const greetingOpacity = searchAnim.interpolate({
        inputRange: [0, 0.4],
        outputRange: [1, 0],
        extrapolate: 'clamp',
    });
    const greetingTranslateX = searchAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -40],
        extrapolate: 'clamp',
    });
    const actionGroupOpacity = searchAnim.interpolate({
        inputRange: [0, 0.3],
        outputRange: [1, 0],
        extrapolate: 'clamp',
    });
    const closeButtonOpacity = searchAnim.interpolate({
        inputRange: [0.5, 1],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });
    const closeButtonScale = searchAnim.interpolate({
        inputRange: [0.5, 1],
        outputRange: [0.6, 1],
        extrapolate: 'clamp',
    });

    const tabs = [t('Upcoming'), t('Past'), t('My Events')];

    const now = new Date();
    const toLocalDateKey = React.useCallback((date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }, []);
    const todayKey = toLocalDateKey(now);

    const formatToEventCardDate = React.useCallback((dateStr?: string) => {
        const date = dateStr ? new Date(dateStr) : new Date();
        if (Number.isNaN(date.getTime())) {
            return { day: '--', month: '---' };
        }
        return {
            day: date.getDate().toString().padStart(2, '0'),
            month: date.toLocaleDateString('en-US', { month: 'short' }),
        };
    }, []);

    const getImageSourceFromUrl = React.useCallback((value?: string) => {
        if (!value) return eventCommunityImg;
        if (value.startsWith('http://') || value.startsWith('https://')) {
            return { uri: value };
        }
        const portalBase =
            process.env.EXPO_PUBLIC_PORTAL_URL ||
            process.env.REACT_APP_PORTAL_URL ||
            '';
        const root = portalBase.replace(/\/api\/?$/, '');
        return root ? { uri: `${root}${value.startsWith('/') ? '' : '/'}${value}` } : eventCommunityImg;
    }, []);

    const getAbsoluteImageUrl = React.useCallback((value?: string) => {
        if (!value) return undefined;
        if (value.startsWith('http://') || value.startsWith('https://')) {
            return value;
        }
        const portalBase =
            process.env.EXPO_PUBLIC_PORTAL_URL ||
            process.env.REACT_APP_PORTAL_URL ||
            '';
        const root = portalBase.replace(/\/api\/?$/, '');
        return root ? `${root}${value.startsWith('/') ? '' : '/'}${value}` : undefined;
    }, []);

    const mappedEvents = React.useMemo<EventData[]>(() => {
        return events.map((event) => {
            const eventDate = new Date(event.startDate);
            const raw = event.startDate || '';
            const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
            const eventKey = isDateOnly ? raw : toLocalDateKey(eventDate);
            const isPast = isDateOnly
                ? eventKey < todayKey
                : !Number.isNaN(eventDate.getTime()) && eventDate < now;
            const dateParts = formatToEventCardDate(event.startDate);
            const looksLikeMatch = event.eventType === 'match';

            return {
                id: event.id,
                type: looksLikeMatch ? 'vs' : 'image',
                chapter: event.chapter || 'Chapter',
                league: event.league,
                status: isPast ? 'Booked' : 'Upcoming',
                statusType: isPast ? 'booked' : 'upcoming',
                image: getImageSourceFromUrl(event.image),
                day: dateParts.day,
                month: dateParts.month,
                title: event.title,
                time: !Number.isNaN(eventDate.getTime())
                    ? eventDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
                    : 'Time TBD',
                location: event.location || 'Location TBD',
                tickets: event.attendees ? `${event.attendees} attendees` : undefined,
                startDateISO: event.startDate,
                description: event.description,
                attendees: event.attendees,
                isAttending: Boolean(event.isAttending),
                maxSignups: event.maxSignups,
                team1Name: event.teamA,
                team1Logo: getAbsoluteImageUrl(event.teamALogo),
                team2Name: event.teamB,
                team2Logo: getAbsoluteImageUrl(event.teamBLogo),
            };
        });
    }, [events, formatToEventCardDate, getAbsoluteImageUrl, getImageSourceFromUrl, now, toLocalDateKey, todayKey]);

    const visibleEvents = React.useMemo(() => {
        const sortByNewest = (list: EventData[]) =>
            [...list].sort((a, b) => {
                const aTime = new Date(a.startDateISO || '').getTime();
                const bTime = new Date(b.startDateISO || '').getTime();
                const safeA = Number.isNaN(aTime) ? 0 : aTime;
                const safeB = Number.isNaN(bTime) ? 0 : bTime;
                return safeB - safeA;
            });

        if (activeTab === 0) {
            const filtered = mappedEvents.filter((event) => {
                const raw = event.startDateISO || '';
                const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
                if (isDateOnly) {
                    return raw >= todayKey;
                }
                const d = new Date(raw);
                return Number.isNaN(d.getTime()) || d >= now;
            });
            return sortByNewest(filtered);
        }
        if (activeTab === 1) {
            const filtered = mappedEvents.filter((event) => {
                const raw = event.startDateISO || '';
                const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
                if (isDateOnly) {
                    return raw < todayKey;
                }
                const d = new Date(raw);
                return !Number.isNaN(d.getTime()) && d < now;
            });
            return sortByNewest(filtered);
        }
        return sortByNewest(mappedEvents.filter((event) => event.isAttending));
    }, [activeTab, mappedEvents, now, todayKey]);
    const eventsToRender = React.useMemo(() => {
        // Keep feed populated on Upcoming when all fetched events are in the past.
        if (activeTab === 0 && visibleEvents.length === 0 && mappedEvents.length > 0) {
            return mappedEvents;
        }
        return visibleEvents;
    }, [activeTab, mappedEvents, visibleEvents]);

    // Search: filter across all events (title, chapter, location, league)
    const trimmedQuery = searchQuery.trim().toLowerCase();
    const searchResults = React.useMemo(() => {
        if (!trimmedQuery) return [];
        return mappedEvents.filter((event) => {
            return (
                (event.title || '').toLowerCase().includes(trimmedQuery) ||
                (event.chapter || '').toLowerCase().includes(trimmedQuery) ||
                (event.location || '').toLowerCase().includes(trimmedQuery) ||
                (event.league || '').toLowerCase().includes(trimmedQuery) ||
                (event.team1Name || '').toLowerCase().includes(trimmedQuery) ||
                (event.team2Name || '').toLowerCase().includes(trimmedQuery)
            );
        });
    }, [trimmedQuery, mappedEvents]);
    const emptyStateTitle =
        activeTab === 1 ? t('No past events') : activeTab === 2 ? t('No events yet') : t('No upcoming events');
    const tabCount = tabs.length;
    const tabPillWidth = tabContainerWidth > 8 ? (tabContainerWidth - 8) / tabCount : 0;

    React.useEffect(() => {
        if (!tabPillWidth) return;
        const visualIndex = isRTL ? tabCount - 1 - activeTab : activeTab;
        Animated.spring(tabIndicatorX, {
            toValue: visualIndex * tabPillWidth,
            tension: 120,
            friction: 14,
            useNativeDriver: true,
        }).start();
    }, [activeTab, isRTL, tabCount, tabPillWidth, tabIndicatorX]);

    React.useEffect(() => {
        const timer = setTimeout(() => {
            const nextIndex = (helloIndex + 1) % HELLO_WORDS.length;
            setHelloNextIndex(nextIndex);
            setHelloTransitioning(true);
            helloTransition.setValue(0);

            const animation = Animated.timing(helloTransition, {
                toValue: 1,
                duration: HELLO_TRANSITION_MS,
                easing: Easing.inOut(Easing.cubic),
                useNativeDriver: true,
            });

            animation.start(({ finished }) => {
                if (!finished) return;
                setHelloIndex(nextIndex);
                setHelloTransitioning(false);
                helloTransition.setValue(0);
            });
        }, HELLO_HOLD_MS);

        return () => clearTimeout(timer);
    }, [helloIndex, helloTransition]);

    const currentHelloTranslateY = helloTransition.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -HELLO_LINE_HEIGHT],
    });

    const nextHelloTranslateY = helloTransition.interpolate({
        inputRange: [0, 1],
        outputRange: [HELLO_LINE_HEIGHT, 0],
    });
    const isArabicWord = (word: string) => /[\u0600-\u06FF]/.test(word);
    const currentHelloFontFamily = isArabicWord(HELLO_WORDS[helloIndex])
        ? 'KOSans_600SemiBold'
        : 'InstrumentSans_600SemiBold';
    const nextHelloFontFamily = isArabicWord(HELLO_WORDS[helloNextIndex])
        ? 'KOSans_600SemiBold'
        : 'InstrumentSans_600SemiBold';
    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <ProgressiveBlurOverlay height={158} blurStrength="low" style={styles.topHeaderOverlay} />
            <View style={[styles.stickyHeaderRow, { top: insets.top + 16 }, isRTL && styles.rowReverse]}>
                {/* Greeting - slides out when search opens */}
                <Animated.View
                    style={[
                        styles.greetingTicker,
                        {
                            opacity: greetingOpacity,
                            transform: [{ translateX: greetingTranslateX }],
                            // Collapse width to 0 when search is open so search bar gets full width
                            flex: isSearchOpen ? 0 : 1,
                            overflow: 'hidden',
                        },
                    ]}
                    pointerEvents={isSearchOpen ? 'none' : 'auto'}
                >
                    <Animated.Text
                        style={[
                            styles.greeting,
                            styles.greetingSlideText,
                            { fontFamily: currentHelloFontFamily },
                            { transform: [{ translateY: currentHelloTranslateY }] },
                        ]}
                    >
                        {HELLO_WORDS[helloIndex]}
                    </Animated.Text>
                    <Animated.Text
                        style={[
                            styles.greeting,
                            styles.greetingSlideText,
                            { fontFamily: nextHelloFontFamily },
                            {
                                opacity: helloTransitioning ? 1 : 0,
                                transform: [{ translateY: nextHelloTranslateY }],
                            },
                        ]}
                    >
                        {HELLO_WORDS[helloNextIndex]}
                    </Animated.Text>
                </Animated.View>

                {/* Search bar - expands when search is open, takes full remaining width */}
                {isSearchOpen && (
                    <Animated.View
                        style={[
                            styles.searchBarContainer,
                            {
                                opacity: searchBarOpacity,
                                flex: 1,
                            },
                        ]}
                    >
                        {Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView ? (
                            <LiquidGlassView
                                style={styles.searchBarGlass}
                                effect="regular"
                                interactive
                                colorScheme="light"
                                tintColor="rgba(255,255,255,0.12)"
                            >
                                <View style={styles.searchBarInner}>
                                    {Platform.OS === 'ios' ? (
                                        <SymbolView name="magnifyingglass" size={17} type="monochrome" tintColor="#8E8E93" />
                                    ) : (
                                        <Ionicons name="search" size={17} color="#8E8E93" />
                                    )}
                                    <TextInput
                                        ref={searchInputRef}
                                        style={styles.searchBarInput}
                                        placeholder={t('Search events...')}
                                        placeholderTextColor="#8E8E93"
                                        value={searchQuery}
                                        onChangeText={setSearchQuery}
                                        returnKeyType="search"
                                        autoCorrect={false}
                                    />
                                </View>
                            </LiquidGlassView>
                        ) : (
                            <View style={[styles.searchBarGlass, styles.searchBarFallback]}>
                                <View style={styles.searchBarInner}>
                                    <Ionicons name="search" size={17} color="#8E8E93" />
                                    <TextInput
                                        ref={searchInputRef}
                                        style={styles.searchBarInput}
                                        placeholder={t('Search events...')}
                                        placeholderTextColor="#8E8E93"
                                        value={searchQuery}
                                        onChangeText={setSearchQuery}
                                        returnKeyType="search"
                                        autoCorrect={false}
                                    />
                                </View>
                            </View>
                        )}
                    </Animated.View>
                )}

                {/* Action group (Search + Bell) - only rendered when search is closed */}
                {!isSearchOpen && (
                    <View style={styles.headerActionShadowWrap}>
                        <HomeHeaderActionGroup
                            isRTL={isRTL}
                            onSearchPress={openSearch}
                            onBellPress={() => navigation.navigate('Notifications')}
                        />
                    </View>
                )}

                {/* Close button - appears when search is open */}
                {isSearchOpen && (
                    <Animated.View
                        style={[
                            styles.closeButtonWrap,
                            {
                                opacity: closeButtonOpacity,
                                transform: [{ scale: closeButtonScale }],
                            },
                        ]}
                    >
                        {Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView ? (
                            <TouchableOpacity onPress={closeSearch} activeOpacity={0.7}>
                                <LiquidGlassView
                                    style={styles.closeButton}
                                    effect="regular"
                                    interactive
                                    colorScheme="light"
                                    tintColor="rgba(255,255,255,0.12)"
                                >
                                    {Platform.OS === 'ios' ? (
                                        <SymbolView name="xmark" size={16} type="monochrome" tintColor="#1D2939" />
                                    ) : (
                                        <Ionicons name="close" size={18} color="#1D2939" />
                                    )}
                                </LiquidGlassView>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                onPress={closeSearch}
                                activeOpacity={0.7}
                                style={[styles.closeButton, styles.closeButtonFallback]}
                            >
                                <Ionicons name="close" size={18} color="#1D2939" />
                            </TouchableOpacity>
                        )}
                    </Animated.View>
                )}
            </View>

            {/* Scrollable Content */}
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingTop: insets.top + 80, paddingBottom: tabBarHeight + insets.bottom + 120 },
                ]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        tintColor={primaryColor}
                        colors={[primaryColor]}
                    />
                }
            >
                {/* ── Refresh Indicator ── */}
                {isRefreshing && (
                    <View style={styles.refreshIndicatorWrap}>
                        <ActivityIndicator size="large" color={primaryColor} />
                    </View>
                )}

                {/* ── Tabs + View Switcher ── */}
                <View style={[styles.tabsAndViewRow, isRTL && styles.rowReverse]}>
                    <View style={styles.tabsWrap}>
                        <View
                            style={[styles.tabContainer, styles.tabContainerBottomNavLike]}
                            onLayout={(event) => setTabContainerWidth(event.nativeEvent.layout.width)}
                        >
                            {tabPillWidth > 0 && (
                                <Animated.View
                                    pointerEvents="none"
                                    style={[
                                        styles.tabPill,
                                        styles.tabPillBottomNavLike,
                                        {
                                            width: tabPillWidth,
                                            transform: [{ translateX: tabIndicatorX }],
                                        },
                                    ]}
                                />
                            )}
                            {tabs.map((tab, i) => (
                                <TouchableOpacity
                                    key={`${tab}-${i}`}
                                    style={styles.tab}
                                    onPress={() => setActiveTab(i)}
                                    activeOpacity={0.7}
                                >
                                    <Text
                                        numberOfLines={1}
                                        adjustsFontSizeToFit
                                        minimumFontScale={0.85}
                                        style={[styles.tabText, activeTab === i && styles.tabTextActive, activeTab === i && { color: primaryColor }]}
                                    >
                                        {tab}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                    <View style={styles.switchGroupWrap}>
                        <HomeViewSwitchGroup
                            viewMode={viewMode}
                            onChange={setViewMode}
                            isRTL={isRTL}
                            primaryColor={primaryColor}
                            compact
                        />
                    </View>
                </View>

                {/* ── Search Results (shown when search is open and query is typed) ── */}
                {isSearchOpen && trimmedQuery.length > 0 ? (
                    <>
                        {/* Results header */}
                        <View style={styles.searchResultsHeader}>
                            <Text style={styles.searchResultsCount}>
                                {searchResults.length === 0
                                    ? t('No results')
                                    : searchResults.length === 1
                                    ? t('1 result')
                                    : `${searchResults.length} ${t('results')}`}
                            </Text>
                            {searchResults.length > 0 && (
                                <Text style={styles.searchResultsQuery} numberOfLines={1}>
                                    {t('for')} "{searchQuery.trim()}"
                                </Text>
                            )}
                        </View>

                        {searchResults.length === 0 ? (
                            /* Search empty state */
                            <View style={styles.searchEmptyState}>
                                <SvgXml xml={emptyStateSearchSvg} width={72} height={72} />
                                <Text style={styles.searchEmptyTitle}>{t('No events found')}</Text>
                                <Text style={styles.searchEmptySubtitle}>
                                    {t('Try a different keyword like a chapter name, location, or team')}
                                </Text>
                            </View>
                        ) : (
                            <View style={styles.eventList}>
                                {searchResults.map((event) => (
                                    <EventCard key={event.id} event={event} primaryColor={primaryColor} />
                                ))}
                            </View>
                        )}
                    </>
                ) : isSearchOpen && trimmedQuery.length === 0 ? (
                    /* Search open but no query yet — show subtle prompt */
                    <View style={styles.searchEmptyState}>
                        <SvgXml xml={emptyStateSearchSvg} width={72} height={72} />
                        <Text style={styles.searchEmptyTitle}>{t('Search events')}</Text>
                        <Text style={styles.searchEmptySubtitle}>
                            {t('Search by event name, chapter, location or team')}
                        </Text>
                    </View>
                ) : (
                    /* ── Normal view: List or Calendar ── */
                    viewMode === 'list' ? (
                        <>
                            {activeTab === 0 ? (
                                isLoadingEvents ? (
                                    <EventSkeletonList />
                                ) : eventsToRender.length === 0 ? (
                                    <UpcomingEmptyState title={emptyStateTitle} />
                                ) : (
                                    <View style={styles.eventList}>
                                        {eventsToRender.map((event) => (
                                            <EventCard key={event.id} event={event} primaryColor={primaryColor} />
                                        ))}
                                    </View>
                                )
                            ) : (
                                isLoadingEvents ? (
                                    <EventSkeletonList />
                                ) : eventsToRender.length === 0 ? (
                                    <UpcomingEmptyState title={emptyStateTitle} />
                                ) : (
                                    <View style={styles.eventList}>
                                        {eventsToRender.map((event) => (
                                            <EventCard key={event.id} event={event} primaryColor={primaryColor} />
                                        ))}
                                    </View>
                                )
                            )}
                        </>
                    ) : (
                        <CalendarView />
                    )
                )}
            </ScrollView>

        </View>
    );
}



/* ── Event Card Component ── */
function EventCard({ event, primaryColor }: { event: EventData; primaryColor: string }) {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { t, isRTL } = useLocalization();
    const matchTeams = React.useMemo(() => {
        const normalizedTitle = (event.title || '').replace(/\s+/g, ' ').trim();
        const parts = normalizedTitle.split(/\s+vs\.?\s+/i);
        if (parts.length >= 2) {
            return {
                teamA: parts[0].trim(),
                teamB: parts.slice(1).join(' vs ').trim(),
            };
        }
        return {
            teamA: event.team1Name || 'Team A',
            teamB: event.team2Name || 'Team B',
        };
    }, [event.team1Name, event.team2Name, event.title]);
    const isMatchCard = event.type === 'vs';
    const getAbsoluteImageUrl = React.useCallback((value?: string) => {
        if (!value) return undefined;
        if (value.startsWith('http://') || value.startsWith('https://')) {
            return value;
        }
        const portalBase =
            process.env.EXPO_PUBLIC_PORTAL_URL ||
            process.env.REACT_APP_PORTAL_URL ||
            '';
        const root = portalBase.replace(/\/api\/?$/, '');
        return root ? `${root}${value.startsWith('/') ? '' : '/'}${value}` : undefined;
    }, []);
    const team1Name = event.team1Name || matchTeams.teamA;
    const team2Name = event.team2Name || matchTeams.teamB;
    const initialTeam1Logo = getAbsoluteImageUrl(event.team1Logo);
    const initialTeam2Logo = getAbsoluteImageUrl(event.team2Logo);
    const [resolvedTeam1Logo, setResolvedTeam1Logo] = React.useState<string | undefined>(initialTeam1Logo);
    const [resolvedTeam2Logo, setResolvedTeam2Logo] = React.useState<string | undefined>(initialTeam2Logo);
    const [team1LogoFailed, setTeam1LogoFailed] = React.useState(false);
    const [team2LogoFailed, setTeam2LogoFailed] = React.useState(false);

    React.useEffect(() => {
        let isMounted = true;
        if (!isMatchCard) {
            setResolvedTeam1Logo(undefined);
            setResolvedTeam2Logo(undefined);
            return;
        }
        const resolve = async () => {
            const [next1, next2] = await Promise.all([
                initialTeam1Logo ? Promise.resolve(initialTeam1Logo) : fetchTeamLogoFromWebsite(team1Name),
                initialTeam2Logo ? Promise.resolve(initialTeam2Logo) : fetchTeamLogoFromWebsite(team2Name),
            ]);
            if (!isMounted) return;
            setResolvedTeam1Logo(next1);
            setResolvedTeam2Logo(next2);
        };
        void resolve();
        return () => {
            isMounted = false;
        };
    }, [initialTeam1Logo, initialTeam2Logo, isMatchCard, team1Name, team2Name]);

    React.useEffect(() => {
        setTeam1LogoFailed(false);
    }, [resolvedTeam1Logo]);

    React.useEffect(() => {
        setTeam2LogoFailed(false);
    }, [resolvedTeam2Logo]);

    const safeTeam1Logo = team1LogoFailed ? undefined : resolvedTeam1Logo;
    const safeTeam2Logo = team2LogoFailed ? undefined : resolvedTeam2Logo;

    const handlePress = () => {
        if (isMatchCard) {
            navigation.navigate('MatchDetail', {
                id: event.id,
                title: event.title,
                teamA: team1Name,
                teamB: team2Name,
                teamALogo: safeTeam1Logo,
                teamBLogo: safeTeam2Logo,
                chapter: event.chapter,
                league: event.league || event.chapter,
                description: event.description,
                startDateISO: event.startDateISO,
                date: event.startDateISO
                    ? new Date(event.startDateISO).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                    })
                    : undefined,
                time: event.time,
                location: event.location,
                image: event.image,
                attendees: event.attendees,
                maxSignups: event.maxSignups,
                isAttending: event.isAttending,
            });
            return;
        }

        const dateLabel = event.startDateISO
            ? new Date(event.startDateISO).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
            })
            : undefined;

        navigation.navigate('GeneralEventDetails', {
            id: event.id,
            title: event.title,
            description: event.description,
            dateLabel,
            time: event.time,
            location: event.location,
            image: event.image,
            chapter: event.chapter,
            attendees: event.attendees,
            isAttending: event.isAttending,
            maxSignups: event.maxSignups,
        });
    };

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.9}
            onPress={handlePress}
        >
            {/* Card Header (Image or VS area) */}
            {event.type === 'image' ? (
                <View style={styles.cardImageWrapper}>
                    <Image source={event.image} style={styles.cardImage} resizeMode="cover" />
                    <View style={styles.cardBadgeRow}>
                        <ChapterBadge chapter={t(event.chapter)} primaryColor={primaryColor} />
                        <StatusBadge status={t(event.status)} statusType={event.statusType} />
                    </View>
                </View>
            ) : (
                <View style={styles.cardVsWrapper}>
                    {event.vsGradient ? (
                        <LinearGradient
                            colors={['#DBFDE7', '#BED7FF']}
                            start={{ x: 0, y: 0.5 }}
                            end={{ x: 1, y: 0.5 }}
                            style={StyleSheet.absoluteFill}
                        />
                    ) : (
                        <LinearGradient
                            colors={['#DBFDE7', '#BED7FF']}
                            start={{ x: 0, y: 0.5 }}
                            end={{ x: 1, y: 0.5 }}
                            style={StyleSheet.absoluteFill}
                        />
                    )}
                    <View style={styles.cardBadgeRow}>
                        <ChapterBadge chapter={t(event.chapter)} primaryColor={primaryColor} />
                        <StatusBadge status={t(event.status)} statusType={event.statusType} />
                    </View>
                    <View style={[styles.vsRow, isRTL && styles.rowReverse]}>
                        <View style={styles.teamCol}>
                            {safeTeam1Logo ? (
                                <Image source={{ uri: safeTeam1Logo }} style={styles.teamLogo} onError={() => setTeam1LogoFailed(true)} />
                            ) : (
                                <View style={styles.teamPlaceholder}>
                                    <Ionicons name="square-outline" size={30} color="#859BAB" />
                                </View>
                            )}
                            <Text style={styles.teamName}>{team1Name ? t(team1Name) : ''}</Text>
                        </View>
                        <Text style={styles.vsText}>VS</Text>
                        <View style={styles.teamCol}>
                            {safeTeam2Logo ? (
                                <Image source={{ uri: safeTeam2Logo }} style={styles.teamLogo} onError={() => setTeam2LogoFailed(true)} />
                            ) : (
                                <View style={styles.teamPlaceholder}>
                                    <Ionicons name="square-outline" size={30} color="#859BAB" />
                                </View>
                            )}
                            <Text style={styles.teamName}>{team2Name ? t(team2Name) : ''}</Text>
                        </View>
                    </View>
                </View>
            )}

            {/* Card Body */}
            <View style={styles.cardBody}>
                <View style={[styles.cardInfoRow, isRTL && styles.rowReverse]}>
                    {/* Date Badge */}
                    <EventDateBadge day={event.day} month={t(event.month)} primaryColor={primaryColor} />
                    {/* Meta */}
                    <View style={styles.cardMeta}>
                        <Text style={styles.cardTitle} numberOfLines={2} ellipsizeMode="tail">
                            {t((event.title || '').replace(/\s+/g, ' ').trim())}
                        </Text>
                        <View style={[styles.metaRow, isRTL && styles.rowReverse]}>
                            <Ionicons name="time-outline" size={16} color="#859BAB" />
                            <Text style={styles.metaText} numberOfLines={1}>{event.time}</Text>
                        </View>
                    </View>
                </View>

                {/* Location */}
                <View style={[styles.locationRow, isRTL && styles.rowReverse]}>
                    <Ionicons name="location-outline" size={16} color="#859BAB" />
                    <Text style={styles.locationText} numberOfLines={1} ellipsizeMode="tail">
                        {t(event.location)}
                    </Text>
                </View>

                {/* Tickets (optional) */}
                {event.tickets && (
                    <View style={[styles.ticketsRow, isRTL && styles.rowReverse]}>
                        <Ionicons name="ticket-outline" size={16} color="#859BAB" />
                        <Text style={styles.locationText}>{t(event.tickets)}</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
}

/* ── Badge Components ── */
function ChapterBadge({ chapter, primaryColor }: { chapter: string; primaryColor: string }) {
    const { isRTL } = useLocalization();
    return (
        <View style={[styles.chapterBadge, isRTL && styles.rowReverse, { backgroundColor: primaryColor }]}>
            <SvgXml xml={tagIconSvg} width={10} height={10} />
            <Text style={styles.chapterText}>{chapter}</Text>
        </View>
    );
}

function StatusBadge({ status, statusType }: { status: string; statusType: string }) {
    const { isRTL } = useLocalization();
    const canUseLiquidGlassBadge = statusType === 'upcoming' && Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView;

    if (canUseLiquidGlassBadge) {
        return (
            <LiquidGlassView style={styles.statusBadgeGlass} effect="regular" interactive>
                <View style={[styles.statusBadge, isRTL && styles.rowReverse]}>
                    <Text style={styles.statusText}>{status}</Text>
                </View>
            </LiquidGlassView>
        );
    }

    return (
        <BlurView intensity={40} tint="light" style={styles.statusBadgeGlass}>
            <View style={[styles.statusBadge, isRTL && styles.rowReverse]}>
                {statusType === 'live' && <View style={styles.liveDot} />}
                <Text style={[
                    styles.statusText,
                    statusType === 'live' && styles.statusTextBold,
                ]}>{status}</Text>
            </View>
        </BlurView>
    );
}

function EventSkeletonList() {
    const pulse = React.useRef(new Animated.Value(0.45)).current;

    React.useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(pulse, {
                    toValue: 1,
                    duration: 650,
                    useNativeDriver: true,
                }),
                Animated.timing(pulse, {
                    toValue: 0.45,
                    duration: 650,
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();
        return () => animation.stop();
    }, [pulse]);

    return (
        <View style={styles.eventList}>
            {[0, 1, 2].map((index) => (
                <Animated.View key={index} style={[styles.skeletonCard, { opacity: pulse }]}>
                    <View style={styles.skeletonImage} />
                    <View style={styles.skeletonBody}>
                        <View style={styles.skeletonRow}>
                            <View style={styles.skeletonDateChip} />
                            <View style={styles.skeletonMeta}>
                                <View style={[styles.skeletonLine, { width: '82%', height: 14 }]} />
                                <View style={[styles.skeletonLine, { width: '58%', height: 12 }]} />
                            </View>
                        </View>
                        <View style={[styles.skeletonLine, { width: '66%', height: 12 }]} />
                    </View>
                </Animated.View>
            ))}
        </View>
    );
}

/* ── Styles ── */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    topHeaderOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 158,
        zIndex: 8,
    },
    scrollContent: {
        paddingHorizontal: 16,
        gap: 12,
    },
    stickyHeaderRow: {
        position: 'absolute',
        left: 16,
        right: 16,
        zIndex: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    /* ── Header ── */
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    greeting: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        lineHeight: 26,
    },
    greetingTicker: {
        height: HELLO_LINE_HEIGHT,
        overflow: 'hidden',
        justifyContent: 'center',
        flex: 1,
    },
    greetingSlideText: {
        position: 'absolute',
        left: 0,
        right: 0,
    },
    headerActionGroup: {
        width: 98,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        flexDirection: 'row',
        alignItems: 'center',
        overflow: 'hidden',
    },
    headerActionGlass: {
        borderRadius: 22,
        overflow: 'hidden',
    },
    headerActionShadowWrap: {
        borderRadius: 22,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    iconGroupContainer: {
        width: 98,
        height: 44,
        borderRadius: 22,
        overflow: 'hidden',
    },
    iconGroupContainerCompact: {
        width: 64,
        height: 36,
        borderRadius: 18,
    },
    iconGroupFallback: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    iconGroupContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconGroupButton: {
        flex: 1,
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconGroupDivider: {
        width: StyleSheet.hairlineWidth,
        height: 22,
        backgroundColor: 'rgba(255,255,255,0.45)',
    },
    headerActionButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerActionDivider: {
        width: StyleSheet.hairlineWidth,
        height: 22,
        backgroundColor: 'rgba(255,255,255,0.45)',
    },
    /* ── Search Results ── */
    searchResultsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 12,
        marginTop: 4,
    },
    searchResultsCount: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#22292F',
    },
    searchResultsQuery: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#668091',
        flex: 1,
    },
    searchEmptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 48,
        paddingHorizontal: 32,
        gap: 12,
    },
    searchEmptyTitle: {
        fontSize: 17,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#22292F',
        textAlign: 'center',
    },
    searchEmptySubtitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#668091',
        textAlign: 'center',
        lineHeight: 20,
    },
    /* ── Search Bar ── */
    searchBarContainer: {
        height: 44,
        marginRight: 8,
    },
    searchBarGlass: {
        flex: 1,
        height: 44,
        borderRadius: 22,
        overflow: 'hidden',
    },
    searchBarFallback: {
        backgroundColor: 'rgba(240, 240, 240, 0.85)',
    },
    searchBarInner: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        gap: 10,
    },
    searchBarInput: {
        flex: 1,
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#1D2939',
        height: '100%',
        paddingVertical: 0,
    },
    closeButtonWrap: {
        marginLeft: 0,
    },
    closeButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    closeButtonFallback: {
        backgroundColor: 'rgba(240, 240, 240, 0.85)',
    },
    refreshIndicatorWrap: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 16,
        paddingBottom: 8,
    },
    refreshIndicatorText: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#22292F',
    },
    tabsAndViewRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
        width: '100%',
    },
    tabsWrap: {
        flex: 1,
        minWidth: 0,
    },
    switchGroupWrap: {
        width: 64,
        flexShrink: 0,
        alignItems: 'flex-end',
    },

    /* ── Search ── */
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    searchBar: {
        flex: 1,
        height: 36,
        backgroundColor: '#FFFFFF',
        borderWidth: 0,
        borderColor: 'transparent',
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        gap: 10,
    },
    searchLiquidGlass: {
        flex: 1,
        borderRadius: 12,
        overflow: 'hidden',
    },
    searchBarLiquid: {
        backgroundColor: '#FFFFFF',
        borderColor: 'rgba(255,255,255,0.45)',
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#22292F',
        lineHeight: 18,
        padding: 0,
        paddingVertical: 0,
        textAlignVertical: 'center',
    },
    viewModeGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 36,
        borderRadius: 18,
        paddingHorizontal: 1,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        backgroundColor: '#F5F7FA',
    },
    viewModeButton: {
        height: 36,
        width: 30,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    viewModeButtonActive: {
        backgroundColor: 'transparent',
    },
    viewModeDivider: {
        width: 1,
        height: 18,
        backgroundColor: '#D5DDE2',
    },

    /* ── Tabs ── */
    tabContainer: {
        width: '100%',
        minWidth: 0,
        flexDirection: 'row',
        backgroundColor: '#ECEFF2',
        borderRadius: 8,
        padding: 4,
        position: 'relative',
        overflow: 'hidden',
    },
    tabContainerGlass: {
        backgroundColor: 'rgba(255,255,255,0.85)',
        borderWidth: 1,
        borderColor: 'rgba(213,221,226,0.8)',
        borderRadius: 12,
    },
    tabContainerBottomNavLike: {
        backgroundColor: 'rgba(255,255,255,0.85)',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 24,
        padding: 3,
    },
    tabPill: {
        position: 'absolute',
        left: 4,
        top: 4,
        bottom: 4,
        borderRadius: 8,
        backgroundColor: '#ECEFF2',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    tabPillGlass: {
        backgroundColor: 'rgba(255,255,255,0.96)',
        borderWidth: 1,
        borderColor: 'rgba(213,221,226,0.95)',
        shadowOpacity: 0,
        elevation: 0,
    },
    tabPillBottomNavLike: {
        borderRadius: 20,
        backgroundColor: '#ECEFF2',
        borderWidth: 1,
        borderColor: '#E6EBEF',
        shadowOpacity: 0,
        elevation: 0,
    },
    tab: {
        flex: 1,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    tabText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#516778',
    },
    tabTextGlass: {
        color: '#516778',
    },
    tabTextActive: {
        color: '#22292F',
    },
    tabTextActiveGlass: {
        color: '#22292F',
        fontFamily: 'InstrumentSans_600SemiBold',
    },

    /* ── Event Cards ── */
    eventList: {
        gap: 12,
    },
    upcomingEmptyCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 24,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    upcomingEmptyTitle: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#22292F',
        textAlign: 'center',
    },
    upcomingEmptySubtitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
        textAlign: 'center',
    },
    card: {
        backgroundColor: 'transparent',
        borderRadius: 12,
        borderWidth: 0,
        borderColor: 'transparent',
        overflow: 'hidden',
    },
    skeletonCard: {
        backgroundColor: '#ECEFF2',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        overflow: 'hidden',
    },
    skeletonImage: {
        height: 140,
        backgroundColor: '#DDE2E8',
    },
    skeletonBody: {
        padding: 12,
        gap: 10,
    },
    skeletonRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    skeletonDateChip: {
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: '#D0D8E2',
    },
    skeletonMeta: {
        flex: 1,
        gap: 8,
    },
    skeletonLine: {
        borderRadius: 6,
        backgroundColor: '#D0D8E2',
    },

    /* Card Image Header */
    cardImageWrapper: {
        aspectRatio: 1584 / 672,
        borderRadius: 12,
        overflow: 'hidden',
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    cardBadgeRow: {
        position: 'absolute',
        top: 10,
        left: 10,
        right: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    /* Card VS Header */
    cardVsWrapper: {
        aspectRatio: 1584 / 672,
        borderRadius: 12,
        overflow: 'hidden',
        paddingHorizontal: 10,
        paddingVertical: 20,
        borderWidth: 0,
        borderColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
    },
    vsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: 227,
        marginTop: 22,
    },
    teamCol: {
        alignItems: 'center',
        gap: 4,
    },
    teamLogo: {
        width: 52,
        height: 52,
    },
    teamPlaceholder: {
        width: 52,
        height: 52,
        alignItems: 'center',
        justifyContent: 'center',
    },
    teamName: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    vsText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },

    /* Card Body */
    cardBody: {
        padding: 12,
        gap: 12,
    },
    cardInfoRow: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
    },
    dateChip: {
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: '#BED7FF',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
    },
    dateDay: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        textAlign: 'center',
    },
    dateMonth: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#22292F',
        textAlign: 'center',
    },
    cardMeta: {
        flex: 1,
        gap: 4,
    },
    cardTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#859BAB',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    locationText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#859BAB',
    },
    ticketsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    /* ── Badges ── */
    chapterBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#CBD5E1',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 9999,
    },
    chapterDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#DBEAFF',
    },
    chapterText: {
        fontSize: 10,
        color: '#FFFFFF',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    statusBadgeGlass: {
        borderRadius: 9999,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.45)',
        backgroundColor: 'rgba(255,255,255,0.14)',
    },
    liveDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#E22023',
    },
    statusText: {
        fontSize: 12,
        color: '#22292F',
    },
    statusTextBold: {
        fontFamily: 'InstrumentSans_600SemiBold',
    },

    /* ── Empty State ── */
    emptyStateContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 40,
        paddingHorizontal: 20,
    },
    emptyStateIllustration: {
        width: 185,
        height: 150,
        marginBottom: 32,
        position: 'relative',
    },
    emptyStateCircle: {
        position: 'absolute',
        top: 0,
        left: 0,
    },
    emptyStateDocs: {
        position: 'absolute',
        top: 35.8,
        left: 46.6,
    },
    emptyStateSearch: {
        position: 'absolute',
        top: 50, // 35.8 + 14.2 approx
        left: 72, // 46.6 + 25.2 approx
    },
    emptyStateTextContainer: {
        alignItems: 'center',
        gap: 8,
    },
    emptyStateTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        textAlign: 'center',
    },
    emptyStateDescription: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#859BAB',
        textAlign: 'center',
        maxWidth: 303,
        lineHeight: 24,
    },
    simpleCard: {
        backgroundColor: '#F5F7FA',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#0066CC',
    },
    simpleCardContent: {
        gap: 8,
    },
    simpleCardTitle: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#000000',
    },
    simpleCardChapter: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#0066CC',
    },
    simpleCardMeta: {
        gap: 6,
    },
    simpleCardDate: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#668091',
    },
    simpleCardLocation: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#668091',
    },
    simpleCardAttendees: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#0066CC',
    },

});


/* ── Simple Event Card Component for API Events ── */
function SimpleEventCard({ event }: { event: any }) {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { t } = useLocalization();

    const formatDate = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
            });
        } catch {
            return dateStr;
        }
    };

    const handlePress = () => {
        // Navigate to MatchDetail for match type events
        if (event.eventType === 'match') {
            navigation.navigate('MatchDetail', {
                id: event.id,
                title: event.title,
                description: event.description,
                teamA: event.teamA || event.team1Name,
                teamB: event.teamB || event.team2Name,
                teamALogo: event.teamALogo || event.team1Logo,
                teamBLogo: event.teamBLogo || event.team2Logo,
                chapter: event.chapter,
                league: event.league || event.chapter,
                startDateISO: event.startDate,
                date: formatDate(event.startDate || ''),
                time: event.time,
                location: event.location,
                image: event.image,
                attendees: event.attendees,
                maxSignups: event.maxSignups || 500,
                isAttending: event.isAttending,
            });
            return;
        }

        navigation.navigate('GeneralEventDetails', {
            title: event.title || 'Event',
            description: event.description,
            dateLabel: formatDate(event.startDate || ''),
            time: event.time,
            location: event.location,
            attendees: event.attendees || 0,
            maxSignups: event.maxSignups || 100,
            isAttending: event.isAttending,
            id: event.id,
            image: event.image,
            chapter: event.chapter,
        });
    };

    return (
        <TouchableOpacity
            style={styles.simpleCard}
            activeOpacity={0.7}
            onPress={handlePress}
        >
            <View style={styles.simpleCardContent}>
                <Text style={styles.simpleCardTitle} numberOfLines={2}>{event.title}</Text>
                <Text style={styles.simpleCardChapter}>{event.chapter}</Text>
                <View style={styles.simpleCardMeta}>
                    <Text style={styles.simpleCardDate}>{formatDate(event.startDate)}</Text>
                    {event.location && <Text style={styles.simpleCardLocation}>📍 {event.location}</Text>}
                </View>
                <Text style={styles.simpleCardAttendees}>{event.attendees || 0} attendees</Text>
            </View>
        </TouchableOpacity>
    );
}

function UpcomingEmptyState({ title }: { title: string }) {
    const { t } = useLocalization();
    const { primaryColor } = useTheme();
    return (
        <View style={styles.emptyStateContainer}>
            <View style={styles.emptyStateIllustration}>
                {/* Circle Background */}
                <View style={styles.emptyStateCircle}>
                    <SvgXml xml={emptyStateCircleSvg} width={185} height={150} />
                </View>
                {/* Documents Layer */}
                <View style={styles.emptyStateDocs}>
                    <SvgXml xml={emptyStateDocsSvg} width={62} height={77} />
                </View>
                {/* Search Layer */}
                <View style={styles.emptyStateSearch}>
                    <SvgXml xml={replacePrimaryColor(emptyStateSearchSvg, primaryColor)} width={73} height={72} />
                </View>
            </View>

            <View style={styles.emptyStateTextContainer}>
                <Text style={styles.emptyStateTitle}>{title}</Text>
                <Text style={styles.emptyStateDescription}>
                    {t('There are currently no upcoming events. Stay tuned for updates from your contacts!')}
                </Text>
            </View>
        </View>
    );
}
