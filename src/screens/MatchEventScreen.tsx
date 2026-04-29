import React, { useState, useRef, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Animated,
    Dimensions,
    Platform,
    ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../navigation';
import { useTheme, withAlpha } from '../theme/ThemeContext';
import { useLocalization } from '../localization/LocalizationContext';
import { useData } from '../services/DataContext';
import TicketBottomSheet from '../components/TicketBottomSheet';

const { width } = Dimensions.get('window');

/* ── SVG Icons ── */
const backIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 18L9 12L15 6" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const calendarIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15.8333 3.33333H4.16667C3.24619 3.33333 2.5 4.07952 2.5 5V16.6667C2.5 17.5871 3.24619 18.3333 4.16667 18.3333H15.8333C16.7538 18.3333 17.5 17.5871 17.5 16.6667V5C17.5 4.07952 16.7538 3.33333 15.8333 3.33333Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.3333 1.66667V5" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.66667 1.66667V5" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 8.33333H17.5" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const mapPinIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 8.33333C17.5 14.1667 10 19.1667 10 19.1667C10 19.1667 2.5 14.1667 2.5 8.33333C2.5 6.34421 3.29018 4.43655 4.6967 3.03003C6.10322 1.62351 8.01088 0.833332 10 0.833332C11.9891 0.833332 13.8968 1.62351 15.3033 3.03003C16.7098 4.43655 17.5 6.34421 17.5 8.33333Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 10.8333C11.3807 10.8333 12.5 9.71405 12.5 8.33333C12.5 6.95262 11.3807 5.83333 10 5.83333C8.61929 5.83333 7.5 6.95262 7.5 8.33333C7.5 9.71405 8.61929 10.8333 10 10.8333Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const externalLinkSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 8.66667V12.6667C12 13.0203 11.8595 13.3594 11.6095 13.6095C11.3594 13.8595 11.0203 14 10.6667 14H3.33333C2.97971 14 2.64057 13.8595 2.39052 13.6095C2.14048 13.3594 2 13.0203 2 12.6667V5.33333C2 4.97971 2.14048 4.64057 2.39052 4.39052C2.64057 4.14048 2.97971 4 3.33333 4H7.33333" stroke="#668091" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 2H14V6" stroke="#668091" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.66667 9.33333L14 2" stroke="#668091" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ticketCheckSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.5 10C12.5 8.61929 13.6193 7.5 15 7.5V5C15 4.33696 14.7366 3.70107 14.2678 3.23223C13.7989 2.76339 13.163 2.5 12.5 2.5H4.16667C3.50362 2.5 2.86774 2.76339 2.3989 3.23223C1.93006 3.70107 1.66667 4.33696 1.66667 5V15C1.66667 15.663 1.93006 16.2989 2.3989 16.7678C2.86774 17.2366 3.50362 17.5 4.16667 17.5H12.5C13.163 17.5 13.7989 17.2366 14.2678 16.7678C14.7366 16.2989 15 15.663 15 15V12.5C13.6193 12.5 12.5 11.3807 12.5 10Z" stroke="white" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.25 2.5V17.5" stroke="white" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3.33 3.33"/><path d="M5 12.5L7.5 15L11.6667 10" stroke="white" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const trophySvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9H4.5C3.67157 9 3 8.32843 3 7.5V5.5C3 4.67157 3.67157 4 4.5 4H6M6 9V4M6 9V13.5C6 14.8807 7.11929 16 8.5 16H15.5C16.8807 16 18 14.8807 18 13.5V9M6 4H18M6 4H4.5M18 9H19.5C20.3284 9 21 8.32843 21 7.5V5.5C21 4.67157 20.3284 4 19.5 4H18M18 9V4M18 4H19.5M9 20H15M10 16V20M14 16V20" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const tagIconSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 5.5L6 1.5L10.5 6L6 10.5L1.5 6L2 5.5Z" stroke="white" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4.5" cy="4.5" r="1" stroke="white" stroke-width="0.8"/></svg>`;

const withPrimary = (xml: string, primaryColor: string) => xml.replace(/#3F52FF/gi, primaryColor);

// Placeholder for the match image
const matchImage = require('../../assets/onboarding_bg.png');

export default function MatchEventScreen() {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const route = useRoute<any>();
    const insets = useSafeAreaInsets();
    const { primaryColor } = useTheme();
    const { t } = useLocalization();
    const { events, setEventAttendance } = useData();
    const [activeTab, setActiveTab] = useState<'Overview' | 'Slido'>('Overview');
    const [isTicketSheetVisible, setIsTicketSheetVisible] = useState(false);
    
    const params = route.params || {};
    const eventId = params.id as string | undefined;
    const title = params.title || 'Al Nassr vs Al Hilal - Derby Match';
    const teamA = params.teamA || 'Al Nassr';
    const teamB = params.teamB || 'Al-Hilal';
    const chapter = params.chapter || 'Riyadh Chapter';
    const date = params.date || 'Thursday, July 17, 2025';
    const time = params.time || '7:00 PM (+1 GMT)';
    const location = params.location || 'Kingdom Arena, Riyadh';
    const matchImageUrl = params.image || matchImage;
    
    // Get event data from context for real-time updates
    const eventFromContext = events.find(e => e.id === eventId);
    const league = params.league || eventFromContext?.league || chapter;
    
    // Calculate ticket availability from context (with fallbacks from params)
    const maxSignups = eventFromContext?.maxSignups ?? params.maxSignups ?? 500;
    const currentAttendees = eventFromContext?.attendees ?? params.attendees ?? 125;
    const hasBooked = eventFromContext?.isAttending ?? Boolean(params.isAttending) ?? false;
    const ticketsAvailable = Math.max(0, maxSignups - currentAttendees);
    const ticketsTotal = maxSignups;
    const ticketRatio = Math.max(0, Math.min(1, currentAttendees / maxSignups));
    
    const scrollY = useRef(new Animated.Value(0)).current;
    
    const handleBookPress = useCallback(() => {
        if (!hasBooked) {
            setIsTicketSheetVisible(true);
        }
    }, [hasBooked]);
    
    const handleTicketSheetClose = useCallback(() => {
        setIsTicketSheetVisible(false);
        // If user didn't have a ticket before, booking is confirmed when sheet closes
        if (!hasBooked && eventId) {
            void setEventAttendance(eventId, true);
        }
    }, [hasBooked, eventId, setEventAttendance]);
    
    const handleCancelBooking = useCallback(() => {
        if (eventId) {
            void setEventAttendance(eventId, false);
        }
    }, [eventId, setEventAttendance]);

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Header Image with Gradient */}
            <View style={styles.headerImageContainer}>
                <Image source={matchImageUrl} style={styles.headerImage} resizeMode="cover" />
                <View style={styles.gradientOverlay} />
            </View>

            {/* Back Button */}
            <TouchableOpacity
                style={[styles.backButton, { top: insets.top + 10 }]}
                onPress={() => navigation.goBack()}
                activeOpacity={0.8}
            >
                <SvgXml xml={backIconSvg} width={24} height={24} />
            </TouchableOpacity>

            <Animated.ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
            >
                <View style={styles.content}>
                    {/* Match Card */}
                    <View style={styles.matchCard}>
                        <View style={styles.teamsContainer}>
                            {/* Team A */}
                            <View style={styles.teamColumn}>
                                <View style={styles.teamLogo}>
                                    <Image
                                        source={{ uri: 'https://ui-avatars.com/api/?name=Al+Nassr&background=081C4E&color=FEDC00' }}
                                        style={styles.teamLogoImage}
                                    />
                                </View>
                                <Text style={styles.teamName}>{teamA}</Text>
                            </View>

                            {/* VS Badge */}
                            <View style={styles.vsContainer}>
                                <SvgXml xml={trophySvg} width={24} height={24} />
                                <Text style={styles.vsText}>VS</Text>
                                <View style={[styles.chapterBadge, { backgroundColor: primaryColor }]}>
                                    <SvgXml xml={tagIconSvg} width={10} height={10} />
                                    <Text style={styles.chapterBadgeText}>{league}</Text>
                                </View>
                            </View>

                            {/* Team B */}
                            <View style={styles.teamColumn}>
                                <View style={styles.teamLogo}>
                                    <Image
                                        source={{ uri: 'https://ui-avatars.com/api/?name=Al+Hilal&background=0028EF&color=FFFFFF' }}
                                        style={styles.teamLogoImage}
                                    />
                                </View>
                                <Text style={styles.teamName}>{teamB}</Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <Text style={styles.matchStatus}>Match has started until kick-off</Text>
                    </View>

                    {/* Tabs */}
                    <View style={styles.tabsContainer}>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'Overview' && styles.activeTab]}
                            onPress={() => setActiveTab('Overview')}
                        >
                            <Text style={[styles.tabText, activeTab === 'Overview' && { color: primaryColor }]}>
                                {t('Overview')}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'Slido' && styles.activeTab]}
                            onPress={() => setActiveTab('Slido')}
                        >
                            <Text style={[styles.tabText, activeTab === 'Slido' && { color: primaryColor }]}>
                                {t('Slido')}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {activeTab === 'Overview' ? (
                        <>
                            {/* Date & Time Card */}
                            <View style={styles.infoCard}>
                                <View style={[styles.iconBox, { backgroundColor: withAlpha(primaryColor, 0.2) }]}>
                                    <SvgXml xml={withPrimary(calendarIconSvg, primaryColor)} width={20} height={20} />
                                </View>
                                <View style={styles.infoTextContainer}>
                                    <Text style={styles.infoTitle}>{date}</Text>
                                    <Text style={styles.infoSubtitle}>{time}</Text>
                                </View>
                            </View>

                            {/* Location Card */}
                            <View style={styles.infoCard}>
                                <View style={[styles.iconBox, { backgroundColor: withAlpha(primaryColor, 0.2) }]}>
                                    <SvgXml xml={withPrimary(mapPinIconSvg, primaryColor)} width={20} height={20} />
                                </View>
                                <View style={styles.infoTextContainer}>
                                    <Text style={styles.infoTitle}>{location}</Text>
                                    <TouchableOpacity style={styles.viewMapButton} activeOpacity={0.7}>
                                        <Text style={styles.viewMapText}>{t('View on Map')}</Text>
                                        <SvgXml xml={externalLinkSvg} width={16} height={16} />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* Tickets Card */}
                            <View style={styles.ticketCard}>
                                <View style={styles.ticketHeader}>
                                    <View style={[styles.iconBox, { backgroundColor: withAlpha(primaryColor, 0.2) }]}>
                                        <SvgXml xml={withPrimary(calendarIconSvg, primaryColor)} width={20} height={20} />
                                    </View>
                                    <View style={styles.ticketInfo}>
                                        <Text style={styles.ticketTitle}>{t('Tickets available')}</Text>
                                        <View style={styles.progressBarContainer}>
                                            <View
                                                style={[
                                                    styles.progressBarFill,
                                                    { width: `${ticketRatio * 100}%`, backgroundColor: primaryColor },
                                                ]}
                                            />
                                        </View>
                                    </View>
                                    <View style={[styles.ticketBadge, { backgroundColor: primaryColor }]}>
                                        <Text style={styles.ticketBadgeText}>{`${ticketsAvailable}/${ticketsTotal}`}</Text>
                                    </View>
                                </View>
                            </View>
                        </>
                    ) : (
                        <View style={styles.placeholderContainer}>
                            <Text style={styles.placeholderText}>Slido content goes here</Text>
                        </View>
                    )}
                </View>
            </Animated.ScrollView>

            {/* Bottom Button */}
            <View style={[styles.bottomContainer, { paddingBottom: insets.bottom + 16 }]}>
                {!hasBooked ? (
                    <TouchableOpacity
                        style={[styles.bookButton, { backgroundColor: primaryColor }]}
                        activeOpacity={0.8}
                        onPress={handleBookPress}
                    >
                        <SvgXml xml={ticketCheckSvg} width={20} height={20} />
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
            </View>

            {/* Ticket Bottom Sheet */}
            <TicketBottomSheet
                isVisible={isTicketSheetVisible}
                onClose={handleTicketSheetClose}
                eventTitle={title}
                eventDate={date}
                eventTime={time}
                eventLocation={location}
            />
        </View>
    );
}

const alertCircleIconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="8" x2="12" y2="12" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    headerImageContainer: {
        width: '100%',
        height: 348,
        position: 'absolute',
        top: 0,
    },
    headerImage: {
        width: '100%',
        height: '100%',
    },
    gradientOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    backButton: {
        position: 'absolute',
        left: 16,
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    scrollContent: {
        paddingTop: 280,
    },
    content: {
        paddingHorizontal: 16,
        gap: 12,
    },
    matchCard: {
        backgroundColor: 'rgba(236, 239, 242, 0.3)',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        padding: 16,
        gap: 12,
    },
    teamsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    teamColumn: {
        alignItems: 'center',
        gap: 8,
    },
    teamLogo: {
        width: 44,
        height: 44,
        borderRadius: 8,
        overflow: 'hidden',
    },
    teamLogoImage: {
        width: '100%',
        height: '100%',
    },
    teamName: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    vsContainer: {
        alignItems: 'center',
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
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 999,
    },
    chapterBadgeText: {
        fontSize: 10,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#FFFFFF',
    },
    divider: {
        height: 0,
        borderTopWidth: 1,
        borderTopColor: 'transparent',
    },
    matchStatus: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#000000',
        textAlign: 'center',
    },
    tabsContainer: {
        flexDirection: 'row',
        backgroundColor: '#ECEFF2',
        borderRadius: 8,
        padding: 4,
        gap: 4,
    },
    tab: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 6,
    },
    activeTab: {
        backgroundColor: '#FFFFFF',
        shadowColor: 'rgba(0, 0, 0, 0.05)',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 2,
        elevation: 2,
    },
    tabText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#516778',
    },
    infoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#FAFAFA',
        borderWidth: 1,
        borderColor: '#ECEFF2',
        borderRadius: 12,
        padding: 12,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoTextContainer: {
        flex: 1,
    },
    infoTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        marginBottom: 2,
    },
    infoSubtitle: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    viewMapButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    viewMapText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    ticketCard: {
        backgroundColor: '#FAFAFA',
        borderWidth: 1,
        borderColor: '#ECEFF2',
        borderRadius: 12,
        padding: 12,
    },
    ticketHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    ticketInfo: {
        flex: 1,
    },
    ticketTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        marginBottom: 8,
    },
    progressBarContainer: {
        height: 6,
        backgroundColor: '#D5DDE2',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 3,
    },
    ticketBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    ticketBadgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    placeholderContainer: {
        padding: 20,
        alignItems: 'center',
    },
    placeholderText: {
        color: '#668091',
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
    },
    bottomContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#ECEFF2',
    },
    bookButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        height: 48,
        borderRadius: 12,
    },
    bookButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    bookedButtonsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#E22023',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    viewTicketButton: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    viewTicketButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
});
