import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Animated,
    Platform,
    Share,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';
import MaskedView from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { easeGradient } from 'react-native-easing-gradient';
import { GlassView } from 'expo-glass-effect';
import { Host, Button } from '@expo/ui/swift-ui';
import { frame, clipShape } from '@expo/ui/swift-ui/modifiers';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useLocalization } from '../localization/LocalizationContext';
import { useData } from '../services/DataContext';
import apiService from '../services/api';
import TicketBottomSheet from '../components/TicketBottomSheet';
import { replacePrimaryColor, useTheme } from '../theme/ThemeContext';
import { fetchTeamLogoFromWebsite } from '../utils/teamLogo';

/* ── SVG Icons ── */
const backArrowSvg = `<svg viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.75 8.75L0.75 4.75L4.75 0.75" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const calendarSvg = `<svg viewBox="0 0 16 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.75 0.75V3.95M11.15 0.75V3.95M0.75 7.15H15.15M4.75 10.35H4.76M7.95 10.35H7.96M11.15 10.35H11.16M4.75 13.55H4.76M7.95 13.55H7.96M11.15 13.55H11.16M2.35 2.35H13.55C14.43 2.35 15.15 3.07 15.15 3.95V15.15C15.15 16.03 14.43 16.75 13.55 16.75H2.35C1.47 16.75 0.75 16.03 0.75 15.15V3.95C0.75 3.07 1.47 2.35 2.35 2.35Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const mapPinSvg = `<svg viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.12 10.35H3.15C2.99 10.35 2.82 10.4 2.69 10.5C2.55 10.6 2.45 10.74 2.39 10.9L0.79 15.7C0.75 15.82 0.74 15.94 0.76 16.07C0.78 16.2 0.83 16.31 0.9 16.42C0.97 16.52 1.07 16.6 1.19 16.66C1.3 16.72 1.42 16.75 1.55 16.75H15.95C16.08 16.75 16.2 16.72 16.31 16.66C16.43 16.6 16.52 16.52 16.6 16.42C16.67 16.32 16.72 16.2 16.74 16.07C16.76 15.95 16.75 15.82 16.71 15.7L15.11 10.9C15.06 10.74 14.95 10.6 14.82 10.5C14.68 10.4 14.52 10.35 14.35 10.35H11.38M13.55 5.55C13.55 8.44 10.45 11.49 9.24 12.59C9.1 12.69 8.92 12.75 8.75 12.75C8.57 12.75 8.4 12.69 8.26 12.59C7.05 11.49 3.95 8.44 3.95 5.55C3.95 4.28 4.46 3.06 5.36 2.16C6.26 1.26 7.48 0.75 8.75 0.75C10.02 0.75 11.24 1.26 12.14 2.16C13.04 3.06 13.55 4.28 13.55 5.55ZM10.35 5.55C10.35 6.43 9.63 7.15 8.75 7.15C7.87 7.15 7.15 6.43 7.15 5.55C7.15 4.67 7.87 3.95 8.75 3.95C9.63 3.95 10.35 4.67 10.35 5.55Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ticketSvg = `<svg viewBox="0 0 18 17" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.75 4.88L11.21 0.83C11.31 0.78 11.41 0.76 11.52 0.75C11.63 0.75 11.73 0.76 11.83 0.8C11.93 0.83 12.02 0.89 12.1 0.96C12.18 1.03 12.24 1.12 12.29 1.22L13.95 4.88M3.95 6.48V4.88M3.95 9.68V10.48M3.95 13.68V15.28M2.35 4.88H15.15C16.03 4.88 16.75 5.59 16.75 6.48V13.68C16.75 14.56 16.03 15.28 15.15 15.28H2.35C1.47 15.28 0.75 14.56 0.75 13.68V6.48C0.75 5.59 1.47 4.88 2.35 4.88Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ticketCheckSvg = `<svg viewBox="0 0 15 11" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.32 5.32L6.65 6.65L9.32 3.98M0.65 3.32C1.18 3.32 1.69 3.53 2.06 3.9C2.44 4.28 2.65 4.79 2.65 5.32C2.65 5.85 2.44 6.36 2.06 6.73C1.69 7.11 1.18 7.32 0.65 7.32V8.65C0.65 9 0.79 9.34 1.04 9.59C1.29 9.84 1.63 9.98 1.98 9.98H12.65C13 9.98 13.34 9.84 13.59 9.59C13.84 9.34 13.98 9 13.98 8.65V7.32C13.45 7.32 12.94 7.11 12.57 6.73C12.19 6.36 11.98 5.85 11.98 5.32C11.98 4.79 12.19 4.28 12.57 3.9C12.94 3.53 13.45 3.32 13.98 3.32V1.98C13.98 1.63 13.84 1.29 13.59 1.04C13.34 0.79 13 0.65 12.65 0.65H1.98C1.63 0.65 1.29 0.79 1.04 1.04C0.79 1.29 0.65 1.63 0.65 1.98V3.32Z" stroke="white" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const externalLinkSvg = `<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 2H3C2.45 2 2 2.45 2 3V13C2 13.55 2.45 14 3 14H13C13.55 14 14 13.55 14 13V10M10 2H14V6M14 2L7 9" stroke="#668091" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;


const trophySvg = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.5 5H5C3.9 5 3 5.9 3 7C3 8.1 3.9 9 5 9H6.5M17.5 5H19C20.1 5 21 5.9 21 7C21 8.1 20.1 9 19 9H17.5M6.5 5H17.5M6.5 5C6.5 2 8.5 2 12 2C15.5 2 17.5 2 17.5 5M6.5 5V10C6.5 13 9 15 12 15C15 15 17.5 13 17.5 10V5M12 15V19M8 22H16M8 22V19H16V22M8 22H16" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── Tab labels ── */
const TABS = ['Overview', 'Slido'];

const isDateOnly = (value?: string) => Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));

const parseEventDate = (value?: string): Date | undefined => {
    if (!value) return undefined;
    if (isDateOnly(value)) {
        const [year, month, day] = value.split('-').map(Number);
        return new Date(year, month - 1, day);
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

const getTimezoneShort = (date: Date) => {
    try {
        const formatted = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).format(date);
        const parts = formatted.split(' ');
        return parts[parts.length - 1] || 'UTC';
    } catch {
        return 'UTC';
    }
};

const defaultMatchHeroImage = require('../../assets/onboarding_bg.png');

export default function MatchDetailScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>(); // Typed navigation
    const route = useRoute<any>(); // Get route params
    const [activeTab, setActiveTab] = useState(0);
    const [isTicketSheetVisible, setIsTicketSheetVisible] = useState(false);
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const { events, setEventAttendance } = useData();
    const canUseSwiftUiBackButton = Platform.OS === 'ios';
    const tabs = TABS.map((tab) => t(tab));

    // Get params
    const params = route.params || {};
    const eventId = params.id as string | undefined;
    const resolvedEventId = eventId || events.find((event) => event.title === params.title)?.id;
    const eventFromContext =
        events.find((event) => event.id === resolvedEventId) ||
        events.find((event) => event.title === params.title);

    const getAbsoluteImageUrl = React.useCallback((value?: string) => {
        if (!value) return undefined;
        if (value.startsWith('http://') || value.startsWith('https://')) return value;
        const portalBase = process.env.EXPO_PUBLIC_PORTAL_URL || process.env.REACT_APP_PORTAL_URL || '';
        const root = portalBase.replace(/\/api\/?$/, '');
        return root ? `${root}${value.startsWith('/') ? '' : '/'}${value}` : undefined;
    }, []);

    // Dynamic Data with fallbacks
    const title = params.title || eventFromContext?.title || t('Al Nassr vs Al Hilal - Derby Match');
    const teamA = params.teamA || eventFromContext?.teamA || t('Al Nassr');
    const teamB = params.teamB || eventFromContext?.teamB || t('Al-Hilal');
    const chapter = params.chapter || t('Riyadh Chapter');
    const [websiteDescription, setWebsiteDescription] = useState<string | undefined>(
        eventFromContext?.description || params.description,
    );
    const description =
        websiteDescription ||
        eventFromContext?.description ||
        params.description ||
        t('No match description available yet.');
    const startDateISO = params.startDateISO || eventFromContext?.startDate;
    const parsedStartDate = parseEventDate(startDateISO);
    const timezoneLabel = getTimezoneShort(parsedStartDate || new Date());
    const routeTime = params.time as string | undefined;
    const formattedTimeFromDate = parsedStartDate
        ? parsedStartDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
        : undefined;

    // Date formatting logic similar to Home
    const dateStr = parsedStartDate
        ? parsedStartDate.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        })
        : params.date || t('Thursday, July 17, 2025');
    const baseTime = routeTime || formattedTimeFromDate || 'Time TBD';
    const timeStr =
        /\b(?:GMT|UTC)\b/i.test(baseTime) || /all day/i.test(baseTime)
            ? baseTime
            : `${baseTime} (${timezoneLabel})`;
    const locationStr = params.location || t('Kingdom Arena, Riyadh');
    const toImageSource = React.useCallback((value?: unknown) => {
        if (!value) return undefined;
        if (typeof value === 'number') return value;
        if (typeof value === 'object') {
            const uri = (value as { uri?: string }).uri;
            if (uri && uri.trim().length > 0) return value;
            return undefined;
        }
        if (typeof value === 'string') {
            const absolute = getAbsoluteImageUrl(value);
            return absolute ? { uri: absolute } : undefined;
        }
        return undefined;
    }, [getAbsoluteImageUrl]);
    const initialCoverImage = React.useMemo(
        () => toImageSource(params.image) || toImageSource(eventFromContext?.image),
        [eventFromContext?.image, params.image, toImageSource],
    );
    const [coverImageSource, setCoverImageSource] = useState<any>(initialCoverImage);
    const [coverImageFailed, setCoverImageFailed] = useState(false);

    // Images
    // Logic to handle team logos if passed, else icons
    const teamALogo = getAbsoluteImageUrl(params.teamALogo || eventFromContext?.teamALogo);
    const teamBLogo = getAbsoluteImageUrl(params.teamBLogo || eventFromContext?.teamBLogo);
    const [resolvedTeamALogo, setResolvedTeamALogo] = useState<string | undefined>(teamALogo);
    const [resolvedTeamBLogo, setResolvedTeamBLogo] = useState<string | undefined>(teamBLogo);
    const [teamALogoFailed, setTeamALogoFailed] = useState(false);
    const [teamBLogoFailed, setTeamBLogoFailed] = useState(false);
    const league = params.league || eventFromContext?.league || chapter;
    const scrollY = useRef(new Animated.Value(0)).current;
    const compactHeaderProgress = useRef(new Animated.Value(0)).current;
    const compactHeaderVisible = useRef(false);
    const { colors, locations } = easeGradient({
        colorStops: {
            1: { color: 'transparent' },
            0.56: { color: '#000000' },
            0: { color: '#000000' },
        },
    });
    const blurOverlayOpacity = scrollY.interpolate({
        inputRange: [0, 32, 130],
        outputRange: [0, 0, 1],
        extrapolate: 'clamp',
    });
    const blurBaseOpacity = scrollY.interpolate({
        inputRange: [0, 32, 140],
        outputRange: [0, 0, 1],
        extrapolate: 'clamp',
    });
    const blurStrongOpacity = scrollY.interpolate({
        inputRange: [0, 80, 140],
        outputRange: [0, 0, 1],
        extrapolate: 'clamp',
    });
    const gradientOverlayOpacity = scrollY.interpolate({
        inputRange: [0, 32, 130],
        outputRange: [0, 0, 0.9],
        extrapolate: 'clamp',
    });
    const compactHeaderTranslateY = compactHeaderProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [-10, 0],
    });

    // Ticket availability data - synced with DataContext (same logic as GeneralEventDetails)
    const maxSignups = eventFromContext?.maxSignups ?? params.maxSignups ?? 100;
    const currentAttendees = eventFromContext?.attendees ?? params.attendees ?? 0;
    const hasBooked = eventFromContext?.isAttending ?? Boolean(params.isAttending) ?? false;
    const ticketCapacity = Math.max(100, maxSignups || 100);
    const ticketRatio = Math.max(0, Math.min(1, currentAttendees / ticketCapacity));

    useEffect(() => {
        let isMounted = true;

        const resolveMissingLogos = async () => {
            const [nextTeamALogo, nextTeamBLogo] = await Promise.all([
                teamALogo ? Promise.resolve(teamALogo) : fetchTeamLogoFromWebsite(teamA),
                teamBLogo ? Promise.resolve(teamBLogo) : fetchTeamLogoFromWebsite(teamB),
            ]);

            if (!isMounted) return;
            setResolvedTeamALogo(nextTeamALogo);
            setResolvedTeamBLogo(nextTeamBLogo);
        };

        void resolveMissingLogos();

        return () => {
            isMounted = false;
        };
    }, [teamA, teamALogo, teamB, teamBLogo]);

    useEffect(() => {
        setTeamALogoFailed(false);
    }, [resolvedTeamALogo]);

    useEffect(() => {
        setTeamBLogoFailed(false);
    }, [resolvedTeamBLogo]);

    const safeTeamALogo = teamALogoFailed ? undefined : resolvedTeamALogo;
    const safeTeamBLogo = teamBLogoFailed ? undefined : resolvedTeamBLogo;

    useEffect(() => {
        setCoverImageSource(initialCoverImage);
        setCoverImageFailed(false);
    }, [initialCoverImage]);

    useEffect(() => {
        if (!resolvedEventId) return;
        let isMounted = true;

        const loadLatestEventData = async () => {
            try {
                const response = await apiService.getEvents({ limit: 500 });
                if (!response.success || !Array.isArray(response.data)) return;
                const event = response.data.find((item: any) => String(item?.id) === resolvedEventId);
                if (!event) return;
                const candidate =
                    event?.image ||
                    event?.cover_image ||
                    event?.coverImage ||
                    event?.hero_image ||
                    event?.heroImage ||
                    event?.banner_image ||
                    event?.bannerImage ||
                    event?.match_details?.cover_image ||
                    event?.match_details?.coverImage ||
                    event?.match_details?.image;
                const source = toImageSource(candidate);
                const latestDescription =
                    (typeof event?.description === 'string' ? event.description : undefined) ||
                    (typeof event?.match_details?.description === 'string' ? event.match_details.description : undefined);
                if (!isMounted) return;
                if (source) {
                    setCoverImageSource(source);
                    setCoverImageFailed(false);
                }
                if (latestDescription) {
                    setWebsiteDescription(latestDescription);
                }
            } catch {
                // No-op: fallback image will still render.
            }
        };

        void loadLatestEventData();

        return () => {
            isMounted = false;
        };
    }, [resolvedEventId, toImageSource]);


    const handleBookTicket = () => {
        setIsTicketSheetVisible(true);
    };

    const handleCancelBooking = () => {
        if (resolvedEventId) {
            void setEventAttendance(resolvedEventId, false);
        }
    };

    const handleShareEvent = async () => {
        try {
            await Share.share({
                message: `${title}\n${dateStr} • ${timeStr}\n${locationStr}`,
                title,
            });
        } catch {
            // No-op
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            <Animated.ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}
                showsVerticalScrollIndicator={false}
                bounces={false}
                scrollEventThrottle={16}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    {
                        useNativeDriver: true,
                        listener: (event: any) => {
                            const nextVisible = event?.nativeEvent?.contentOffset?.y > 74;
                            if (nextVisible !== compactHeaderVisible.current) {
                                compactHeaderVisible.current = nextVisible;
                                Animated.spring(compactHeaderProgress, {
                                    toValue: nextVisible ? 1 : 0,
                                    damping: 20,
                                    stiffness: 180,
                                    mass: 0.9,
                                    useNativeDriver: true,
                                }).start();
                            }
                        },
                    },
                )}
            >
                {/* ── Hero Section ── */}
                <View style={styles.heroContainer}>
                    <View style={styles.heroImageClip}>
                        {coverImageSource && !coverImageFailed ? (
                            <Image
                                source={coverImageSource}
                                style={styles.heroCoverImage}
                                resizeMode="cover"
                                onError={() => setCoverImageFailed(true)}
                            />
                        ) : (
                            <Image source={defaultMatchHeroImage} style={styles.heroCoverImage} resizeMode="cover" />
                        )}
                    </View>
                    {/* Header row */}
                    <View style={[styles.headerOverlay, { paddingTop: insets.top + 10 }]}>
                    </View>
                </View>

                {/* ── Content below hero ── */}
                <View style={styles.contentContainer}>

                    {/* ── Floating Match Info Card ── */}
                    <GlassView
                        style={styles.matchCard}
                        glassEffectStyle="clear"
                    >
                        <View style={[styles.teamsRow, isRTL && styles.rowReverse]}>
                            {/* Team A */}
                            <View style={styles.teamCol}>
                                <View style={styles.teamLogoWrap}>
                                    {safeTeamALogo ? (
                                        <Image
                                            source={{ uri: safeTeamALogo }}
                                            style={styles.teamLogoImg}
                                            onError={() => setTeamALogoFailed(true)}
                                        />
                                    ) : (
                                        <Ionicons name="shield" size={28} color="#FFD700" />
                                    )}
                                </View>
                                <Text style={styles.teamName}>{teamA}</Text>
                            </View>

                            {/* Center: Trophy + VS + Chapter Badge */}
                            <View style={styles.vsCol}>
                                <SvgXml xml={trophySvg} width={24} height={24} />
                                <Text style={styles.vsText}>VS</Text>
                                <View style={[styles.chapterBadge, { backgroundColor: primaryColor }]}>
                                    <Text style={styles.chapterBadgeText}>{league}</Text>
                                </View>
                            </View>

                            {/* Team B */}
                            <View style={styles.teamCol}>
                                <View style={styles.teamLogoWrap}>
                                    {safeTeamBLogo ? (
                                        <Image
                                            source={{ uri: safeTeamBLogo }}
                                            style={styles.teamLogoImg}
                                            onError={() => setTeamBLogoFailed(true)}
                                        />
                                    ) : (
                                        <Ionicons name="shield" size={28} color="#0028EF" />
                                    )}
                                </View>
                                <Text style={styles.teamName}>{teamB}</Text>
                            </View>
                        </View>

                        {/* Divider */}
                        <View style={styles.divider} />

                        {/* Match status */}
                        <Text style={styles.matchStatusText}>
                            {t('Match has started until kick-off')}
                        </Text>
                    </GlassView>

                    {/* ── Tab Switcher ── */}
                    <View style={[styles.tabContainer, isRTL && styles.rowReverse]}>
                        {tabs.map((tab, i) => (
                            <TouchableOpacity
                                key={`${tab}-${i}`}
                                style={[styles.tab, activeTab === i && styles.tabActive]}
                                onPress={() => setActiveTab(i)}
                                activeOpacity={0.7}
                            >
                                <Text style={[
                                    styles.tabText,
                                    activeTab === i && styles.tabTextActive,
                                    activeTab === i && { color: primaryColor },
                                ]}>
                                    {tab}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {activeTab === 0 ? (
                        <>
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>{t('About Event')}</Text>
                                <Text style={styles.descriptionText}>{description}</Text>
                            </View>

                            {/* ── Date / Location Card ── */}
                            <LinearGradient
                                colors={['#FAF5FF', '#EFF6FF']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.infoCard}
                            >
                                <View style={[styles.infoRow, isRTL && styles.rowReverse]}>
                                    <View style={styles.iconBox}>
                                        <SvgXml xml={replacePrimaryColor(calendarSvg, primaryColor)} width={19} height={19} />
                                    </View>
                                    <View style={styles.infoMeta}>
                                        <Text style={styles.infoTitle}>{dateStr}</Text>
                                        <Text style={styles.infoSub}>{timeStr}</Text>
                                    </View>
                                </View>

                                <View style={[styles.infoRow, { marginTop: 12 }, isRTL && styles.rowReverse]}>
                                    <View style={styles.iconBox}>
                                        <SvgXml xml={replacePrimaryColor(mapPinSvg, primaryColor)} width={19} height={19} />
                                    </View>
                                    <View style={styles.infoMeta}>
                                        <Text style={styles.infoTitle}>{locationStr}</Text>
                                        <TouchableOpacity style={[styles.mapLinkRow, isRTL && styles.rowReverse]} activeOpacity={0.6}>
                                            <Text style={styles.mapLinkText}>{t('View on Map')}</Text>
                                            <SvgXml xml={externalLinkSvg} width={16} height={16} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </LinearGradient>

                            {/* ── Tickets Card ── */}
                            <LinearGradient
                                colors={['#FAF5FF', '#EFF6FF']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.infoCard}
                            >
                                <View style={[styles.ticketRow, isRTL && styles.rowReverse]}>
                                    <View style={styles.iconBox}>
                                        <SvgXml xml={replacePrimaryColor(ticketSvg, primaryColor)} width={19} height={17} />
                                    </View>
                                    <View style={styles.ticketMeta}>
                                        <Text style={styles.infoTitle}>{t('Tickets available')}</Text>
                                        <View style={styles.progressBg}>
                                            <View style={[styles.progressFill, { width: `${ticketRatio * 100}%`, backgroundColor: primaryColor }]} />
                                        </View>
                                    </View>
                                    <View style={[styles.ticketCountBadge, { backgroundColor: primaryColor }]}>
                                        <Text style={styles.ticketCountText}>{`${currentAttendees}/${ticketCapacity}`}</Text>
                                    </View>
                                </View>
                            </LinearGradient>

                            {!hasBooked ? (
                                <TouchableOpacity
                                    style={[styles.bookButton, isRTL && styles.rowReverse, { backgroundColor: primaryColor }]}
                                    activeOpacity={0.8}
                                    onPress={handleBookTicket}
                                >
                                    <SvgXml xml={ticketCheckSvg} width={14} height={11} />
                                    <Text style={styles.bookButtonText}>{t('Book Ticket')}</Text>
                                </TouchableOpacity>
                            ) : (
                                <View style={styles.bookedButtonsRow}>
                                    <TouchableOpacity
                                        style={styles.cancelButton}
                                        activeOpacity={0.8}
                                        onPress={handleCancelBooking}
                                    >
                                        <Text style={styles.cancelButtonText}>{t('Cancel Booking')}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.viewTicketButton, { backgroundColor: primaryColor }]}
                                        activeOpacity={0.8}
                                        onPress={() => setIsTicketSheetVisible(true)}
                                    >
                                        <Text style={styles.viewTicketButtonText}>{t('View Ticket')}</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </>
                    ) : (
                        <View style={styles.placeholderContainer}>
                            <Text style={styles.placeholderText}>{t('Slido content goes here')}</Text>
                        </View>
                    )}
                </View>
            </Animated.ScrollView>

            <Animated.View pointerEvents="none" style={[styles.stickyTopOverlay, { opacity: blurOverlayOpacity }]}>
                <MaskedView
                    style={StyleSheet.absoluteFillObject}
                    maskElement={
                        <LinearGradient
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            colors={colors as any}
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            locations={locations as any}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0, y: 1 }}
                            style={StyleSheet.absoluteFillObject}
                        />
                    }
                >
                    <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: blurBaseOpacity }]}>
                        <BlurView
                            intensity={18}
                            tint={Platform.OS === 'ios' ? 'systemChromeMaterialDark' : 'dark'}
                            style={StyleSheet.absoluteFillObject}
                        />
                    </Animated.View>
                    <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: blurStrongOpacity }]}>
                        <BlurView
                            intensity={54}
                            tint={Platform.OS === 'ios' ? 'systemChromeMaterialDark' : 'dark'}
                            style={StyleSheet.absoluteFillObject}
                        />
                    </Animated.View>
                </MaskedView>
                <Animated.View style={[styles.stickyGradientOverlay, { opacity: gradientOverlayOpacity }]}>
                    <LinearGradient
                        colors={['rgba(0,0,0,0.22)', 'rgba(0,0,0,0.08)', 'rgba(0,0,0,0)']}
                        locations={[0, 0.45, 1]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                        style={StyleSheet.absoluteFillObject}
                    />
                </Animated.View>
            </Animated.View>

            {canUseSwiftUiBackButton ? (
                <Host style={[styles.swiftUiBackHostFloating, isRTL && styles.swiftUiBackHostFloatingRTL, { top: insets.top + 5 }]}>
                    <Button
                        variant="glass"
                        systemImage={isRTL ? 'chevron.right' : 'chevron.left'}
                        modifiers={[frame({ width: 44, height: 44 }), clipShape('circle')]}
                        onPress={() => navigation.goBack()}
                    />
                </Host>
            ) : (
                <TouchableOpacity
                    style={[styles.backButtonFloating, isRTL && styles.backButtonFloatingRTL, { top: insets.top + 10 }]}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.7}
                >
                    <SvgXml xml={backArrowSvg} width={6} height={10} />
                </TouchableOpacity>
            )}
            <GlassView style={[styles.shareButtonFloating, { top: insets.top + 10 }]} glassEffectStyle="clear">
                <TouchableOpacity style={styles.shareButtonTouchable} onPress={handleShareEvent} activeOpacity={0.7}>
                    <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
                </TouchableOpacity>
            </GlassView>
            <Animated.View
                pointerEvents="none"
                style={[
                    styles.compactHeader,
                    {
                        top: insets.top + 5,
                        opacity: compactHeaderProgress,
                        transform: [{ translateY: compactHeaderTranslateY }],
                    },
                ]}
            >
                <Text numberOfLines={1} style={styles.compactHeaderTitle}>
                    {title}
                </Text>
            </Animated.View>

            {/* Ticket Bottom Sheet */}
            <TicketBottomSheet
                isVisible={isTicketSheetVisible}
                onClose={() => {
                    setIsTicketSheetVisible(false);
                    // If user didn't have a ticket before, booking is confirmed
                    if (!hasBooked && resolvedEventId) {
                        void setEventAttendance(resolvedEventId, true);
                    }
                }}
                eventTitle={title}
                eventDate={dateStr}
                eventTime={timeStr}
                eventLocation={locationStr}
            />
        </View>
    );
}

/* ── Styles ── */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    /* ── Hero ── */
    heroContainer: {
        height: 348,
        width: '100%',
        position: 'relative',
    },
    heroImageClip: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 24,
        overflow: 'hidden',
    },
    heroCoverImage: {
        ...StyleSheet.absoluteFillObject,
        width: '100%',
        height: '100%',
    },
    heroPlaceholderInner: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 20,
    },
    heroTeamsOverlay: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 20,
        alignItems: 'center',
    },
    stadiumField: {
        position: 'absolute',
        bottom: 60,
        left: 20,
        right: 20,
        height: 80,
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.25)',
        borderRadius: 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    fieldLine: {
        width: 40,
        height: '100%',
        borderRightWidth: 1.5,
        borderLeftWidth: 0,
        borderColor: 'rgba(255,255,255,0.25)',
    },
    fieldCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.25)',
    },
    heroVsOverlay: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        marginBottom: 10,
    },
    heroTeamBadge: {
        alignItems: 'center',
        gap: 6,
    },
    heroLogoBg: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(255,215,0,0.3)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    heroTeamLabel: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
        letterSpacing: 0.5,
    },
    heroVsText: {
        fontSize: 20,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#FFD700',
    },
    stickyTopOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 138,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        overflow: 'hidden',
        zIndex: 6,
    },
    stickyGradientOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    compactHeader: {
        position: 'absolute',
        left: 72,
        right: 16,
        height: 44,
        justifyContent: 'center',
        zIndex: 18,
    },
    compactHeaderTitle: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#FFFFFF',
    },
    headerOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
    },
    backButton: {
        width: 34,
        height: 34,
        borderRadius: 9999,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    backButtonRTL: {
        alignSelf: 'flex-end',
        transform: [{ rotate: '180deg' }],
    },
    swiftUiBackHost: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    swiftUiBackHostFloating: {
        position: 'absolute',
        left: 16,
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 20,
    },
    swiftUiBackHostFloatingRTL: {
        left: undefined,
        right: 16,
    },
    backButtonFloating: {
        position: 'absolute',
        left: 16,
        width: 34,
        height: 34,
        borderRadius: 9999,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 20,
    },
    backButtonFloatingRTL: {
        left: undefined,
        right: 16,
        transform: [{ rotate: '180deg' }],
    },
    shareButtonFloating: {
        position: 'absolute',
        right: 16,
        width: 34,
        height: 34,
        borderRadius: 9999,
        overflow: 'hidden',
        zIndex: 20,
    },
    shareButtonTouchable: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
        marginTop: 12,
        textAlign: 'center',
        alignSelf: 'center',
    },

    /* ── Content ── */
    contentContainer: {
        marginTop: -33,
        paddingHorizontal: 16,
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },

    /* ── Match Info Card ── */
    matchCard: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        overflow: 'hidden',
        paddingHorizontal: 16,
        paddingVertical: 10,
        gap: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    teamsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'flex-start',
        width: '100%',
    },
    teamCol: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    teamLogoWrap: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    teamLogoImg: {
        width: 44,
        height: 44,
        resizeMode: 'contain',
    },
    teamName: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        textAlign: 'center',
    },
    vsCol: {
        width: 92,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    vsText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    chapterBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#CBD5E1',
        borderRadius: 9999,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    chapterBadgeText: {
        fontSize: 10,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#FFFFFF',
    },
    divider: {
        height: 1,
        width: '100%',
        backgroundColor: 'rgba(102, 128, 145, 0.2)',
    },
    matchStatusText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#000000',
        textAlign: 'center',
        width: '100%',
    },

    /* ── Tabs ── */
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#ECEFF2',
        borderRadius: 8,
        padding: 4,
        marginBottom: 12,
    },
    tab: {
        flex: 1,
        height: 36,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabActive: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    tabText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#516778',
    },
    tabTextActive: {
        color: '#22292F',
    },

    section: {
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
        marginBottom: 8,
    },
    descriptionText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#000000',
        lineHeight: 22,
    },
    placeholderContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 24,
    },
    placeholderText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },

    /* ── Info Cards ── */
    infoCard: {
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ECEFF2',
        padding: 12,
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 6.4,
        backgroundColor: '#BED7FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    infoMeta: {
        flex: 1,
        gap: 4,
    },
    infoTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    infoSub: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    mapLinkRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    mapLinkText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },

    /* ── Tickets ── */
    ticketRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    ticketMeta: {
        flex: 1,
        gap: 8,
    },
    progressBg: {
        height: 6,
        backgroundColor: '#D5DDE2',
        borderRadius: 999,
        overflow: 'hidden',
    },
    progressFill: {
        width: '25%',
        height: '100%',
        backgroundColor: '#CBD5E1',
        borderRadius: 999,
    },
    ticketCountBadge: {
        backgroundColor: '#CBD5E1',
        borderRadius: 9999,
        paddingHorizontal: 8,
        paddingVertical: 3,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ticketCountText: {
        fontSize: 10,
        color: '#FFFFFF',
    },

    /* ── Book Button ── */
    bookButton: {
        height: 44,
        backgroundColor: '#CBD5E1',
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginTop: 36,
    },
    bookButtonText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#FFFFFF',
    },
    bookedButtonsRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 36,
    },
    cancelButton: {
        flex: 1,
        height: 44,
        borderRadius: 8,
        backgroundColor: '#E22023',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    viewTicketButton: {
        flex: 1,
        height: 44,
        borderRadius: 8,
        backgroundColor: '#CBD5E1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    viewTicketButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
    },

});
