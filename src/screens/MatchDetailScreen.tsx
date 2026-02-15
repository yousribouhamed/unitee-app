import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    Pressable,
    Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { useLocalization } from '../localization/LocalizationContext';
import { useData } from '../services/DataContext';
import TicketBottomSheet from '../components/TicketBottomSheet';

/* ── SVG Icons ── */
const backArrowSvg = `<svg viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.75 8.75L0.75 4.75L4.75 0.75" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const calendarSvg = `<svg viewBox="0 0 16 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.75 0.75V3.95M11.15 0.75V3.95M0.75 7.15H15.15M4.75 10.35H4.76M7.95 10.35H7.96M11.15 10.35H11.16M4.75 13.55H4.76M7.95 13.55H7.96M11.15 13.55H11.16M2.35 2.35H13.55C14.43 2.35 15.15 3.07 15.15 3.95V15.15C15.15 16.03 14.43 16.75 13.55 16.75H2.35C1.47 16.75 0.75 16.03 0.75 15.15V3.95C0.75 3.07 1.47 2.35 2.35 2.35Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const mapPinSvg = `<svg viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.12 10.35H3.15C2.99 10.35 2.82 10.4 2.69 10.5C2.55 10.6 2.45 10.74 2.39 10.9L0.79 15.7C0.75 15.82 0.74 15.94 0.76 16.07C0.78 16.2 0.83 16.31 0.9 16.42C0.97 16.52 1.07 16.6 1.19 16.66C1.3 16.72 1.42 16.75 1.55 16.75H15.95C16.08 16.75 16.2 16.72 16.31 16.66C16.43 16.6 16.52 16.52 16.6 16.42C16.67 16.32 16.72 16.2 16.74 16.07C16.76 15.95 16.75 15.82 16.71 15.7L15.11 10.9C15.06 10.74 14.95 10.6 14.82 10.5C14.68 10.4 14.52 10.35 14.35 10.35H11.38M13.55 5.55C13.55 8.44 10.45 11.49 9.24 12.59C9.1 12.69 8.92 12.75 8.75 12.75C8.57 12.75 8.4 12.69 8.26 12.59C7.05 11.49 3.95 8.44 3.95 5.55C3.95 4.28 4.46 3.06 5.36 2.16C6.26 1.26 7.48 0.75 8.75 0.75C10.02 0.75 11.24 1.26 12.14 2.16C13.04 3.06 13.55 4.28 13.55 5.55ZM10.35 5.55C10.35 6.43 9.63 7.15 8.75 7.15C7.87 7.15 7.15 6.43 7.15 5.55C7.15 4.67 7.87 3.95 8.75 3.95C9.63 3.95 10.35 4.67 10.35 5.55Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ticketSvg = `<svg viewBox="0 0 18 17" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.75 4.88L11.21 0.83C11.31 0.78 11.41 0.76 11.52 0.75C11.63 0.75 11.73 0.76 11.83 0.8C11.93 0.83 12.02 0.89 12.1 0.96C12.18 1.03 12.24 1.12 12.29 1.22L13.95 4.88M3.95 6.48V4.88M3.95 9.68V10.48M3.95 13.68V15.28M2.35 4.88H15.15C16.03 4.88 16.75 5.59 16.75 6.48V13.68C16.75 14.56 16.03 15.28 15.15 15.28H2.35C1.47 15.28 0.75 14.56 0.75 13.68V6.48C0.75 5.59 1.47 4.88 2.35 4.88Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ticketCheckSvg = `<svg viewBox="0 0 15 11" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.32 5.32L6.65 6.65L9.32 3.98M0.65 3.32C1.18 3.32 1.69 3.53 2.06 3.9C2.44 4.28 2.65 4.79 2.65 5.32C2.65 5.85 2.44 6.36 2.06 6.73C1.69 7.11 1.18 7.32 0.65 7.32V8.65C0.65 9 0.79 9.34 1.04 9.59C1.29 9.84 1.63 9.98 1.98 9.98H12.65C13 9.98 13.34 9.84 13.59 9.59C13.84 9.34 13.98 9 13.98 8.65V7.32C13.45 7.32 12.94 7.11 12.57 6.73C12.19 6.36 11.98 5.85 11.98 5.32C11.98 4.79 12.19 4.28 12.57 3.9C12.94 3.53 13.45 3.32 13.98 3.32V1.98C13.98 1.63 13.84 1.29 13.59 1.04C13.34 0.79 13 0.65 12.65 0.65H1.98C1.63 0.65 1.29 0.79 1.04 1.04C0.79 1.29 0.65 1.63 0.65 1.98V3.32Z" stroke="white" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const externalLinkSvg = `<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 2H3C2.45 2 2 2.45 2 3V13C2 13.55 2.45 14 3 14H13C13.55 14 14 13.55 14 13V10M10 2H14V6M14 2L7 9" stroke="#668091" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const tagIconSvg = `<svg viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.94 2.48C4.06 2.48 4.15 2.39 4.15 2.28C4.15 2.16 4.06 2.07 3.94 2.07C3.83 2.07 3.73 2.16 3.73 2.28C3.73 2.39 3.83 2.48 3.94 2.48Z" fill="#D8E6FF"/><path d="M0.4 2.48V5.06C0.4 5.28 0.49 5.49 0.64 5.64L3.44 8.44C3.61 8.61 3.84 8.72 4.09 8.73C4.33 8.75 4.58 8.67 4.77 8.52M5.06 0.4C5.28 0.4 5.49 0.49 5.64 0.64L8.44 3.44C8.53 3.53 8.61 3.64 8.66 3.77C8.71 3.89 8.74 4.02 8.74 4.15C8.74 4.28 8.71 4.41 8.66 4.53C8.61 4.66 8.53 4.77 8.44 4.86L6.53 6.77C6.43 6.87 6.32 6.94 6.2 6.99C6.08 7.04 5.95 7.07 5.82 7.07C5.68 7.07 5.55 7.04 5.43 6.99C5.31 6.94 5.2 6.87 5.11 6.77L2.31 3.98C2.15 3.82 2.07 3.61 2.07 3.39V0.82C2.07 0.71 2.11 0.6 2.19 0.52C2.27 0.44 2.37 0.4 2.48 0.4H5.06ZM4.15 2.28C4.15 2.39 4.06 2.48 3.94 2.48C3.83 2.48 3.73 2.39 3.73 2.28C3.73 2.16 3.83 2.07 3.94 2.07C4.06 2.07 4.15 2.16 4.15 2.28Z" stroke="#D8E6FF" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const trophySvg = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.5 5H5C3.9 5 3 5.9 3 7C3 8.1 3.9 9 5 9H6.5M17.5 5H19C20.1 5 21 5.9 21 7C21 8.1 20.1 9 19 9H17.5M6.5 5H17.5M6.5 5C6.5 2 8.5 2 12 2C15.5 2 17.5 2 17.5 5M6.5 5V10C6.5 13 9 15 12 15C15 15 17.5 13 17.5 10V5M12 15V19M8 22H16M8 22V19H16V22M8 22H16" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── Tab labels ── */
const TABS = ['Overview', 'Slido'];

// Placeholder event ID for static match
const STATIC_MATCH_EVENT_ID = 'static-match-al-nassr-vs-al-hilal';

export default function MatchDetailScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const [activeTab, setActiveTab] = useState(0);
    const [isTicketSheetVisible, setIsTicketSheetVisible] = useState(false);
    const { t, isRTL } = useLocalization();
    const { events, setEventAttendance } = useData();
    const tabs = TABS.map((tab) => t(tab));
    
    // Get event from context or use defaults
    const eventFromContext = events.find(e => e.id === STATIC_MATCH_EVENT_ID);
    
    // Ticket availability data - from context if available, otherwise static defaults
    const maxSignups = eventFromContext?.maxSignups ?? 500;
    const currentAttendees = eventFromContext?.attendees ?? 125;
    const hasBooked = eventFromContext?.isAttending ?? false;
    const ticketsAvailable = Math.max(0, maxSignups - currentAttendees);
    const ticketRatio = Math.max(0, Math.min(1, currentAttendees / maxSignups));

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                {/* ── Hero Section ── */}
                <View style={styles.heroContainer}>
                    {/* Placeholder for stadium background */}
                    <LinearGradient
                        colors={['#4A6FA5', '#7B9ACC', '#A8C4E0']}
                        style={styles.heroImage}
                    >
                        {/* Stadium placeholder content */}
                        <View style={styles.heroPlaceholderInner}>
                            <View style={styles.stadiumField}>
                                <View style={styles.fieldLine} />
                                <View style={styles.fieldCircle} />
                                <View style={styles.fieldLine} />
                            </View>
                            {/* VS Overlay in hero */}
                            <View style={styles.heroVsOverlay}>
                                <View style={styles.heroTeamBadge}>
                                    <View style={styles.heroLogoBg}>
                                        <Ionicons name="shield" size={32} color="#FFD700" />
                                    </View>
                                    <Text style={styles.heroTeamLabel}>{t('AL-NASSR')}</Text>
                                </View>
                                <Text style={styles.heroVsText}>VS</Text>
                                <View style={styles.heroTeamBadge}>
                                    <View style={[styles.heroLogoBg, { backgroundColor: 'rgba(0,40,239,0.3)' }]}>
                                        <Ionicons name="shield" size={32} color="#0028EF" />
                                    </View>
                                    <Text style={styles.heroTeamLabel}>{t('AL-HILAL')}</Text>
                                </View>
                            </View>
                        </View>
                    </LinearGradient>

                    {/* Top gradient overlay */}
                    <LinearGradient
                        colors={['rgba(0,0,0,0.7)', 'transparent']}
                        style={styles.heroTopGradient}
                    />

                    {/* Header row */}
                    <View style={[styles.headerOverlay, { paddingTop: insets.top + 10 }]}>
                        <TouchableOpacity
                            style={[styles.backButton, isRTL && styles.backButtonRTL]}
                            onPress={() => navigation.goBack()}
                            activeOpacity={0.7}
                        >
                            <SvgXml xml={backArrowSvg} width={6} height={10} />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle} numberOfLines={1}>
                            {t('Al Nassr vs Al Hilal - Derby Match')}
                        </Text>
                    </View>
                </View>

                {/* ── Content below hero ── */}
                <View style={styles.contentContainer}>

                    {/* ── Floating Match Info Card ── */}
                    <Pressable
                        accessibilityRole="button"
                        style={({ pressed }) => [
                            styles.matchCardPressable,
                            pressed && styles.matchCardPressablePressed,
                        ]}
                    >
                        {({ pressed }) => (
                            <BlurView
                                intensity={Platform.OS === 'ios' ? (pressed ? 85 : 60) : 35}
                                tint="light"
                                style={styles.matchCardGlass}
                            >
                                <LinearGradient
                                    colors={
                                        pressed
                                            ? ['rgba(255,255,255,0.4)', 'rgba(255,255,255,0.06)']
                                            : ['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.04)']
                                    }
                                    start={{ x: 0.1, y: 0 }}
                                    end={{ x: 0.9, y: 1 }}
                                    pointerEvents="none"
                                    style={styles.matchCardGlassHighlight}
                                />

                                <View style={styles.matchCardContent}>
                                    <View style={[styles.teamsRow, isRTL && styles.rowReverse]}>
                                        {/* Al Nassr */}
                                        <View style={styles.teamCol}>
                                            <View style={[styles.teamLogoCircle, { backgroundColor: '#FFF8D6' }]}>
                                                <Ionicons name="shield" size={28} color="#FFD700" />
                                            </View>
                                            <Text style={styles.teamName}>{t('Al Nassr')}</Text>
                                        </View>

                                        {/* Center: Trophy + VS + Badge */}
                                        <View style={styles.vsCol}>
                                            <SvgXml xml={trophySvg} width={24} height={24} />
                                            <Text style={styles.vsText}>VS</Text>
                                            <View style={styles.chapterBadge}>
                                                <SvgXml xml={tagIconSvg} width={10} height={10} />
                                                <Text style={styles.chapterBadgeText}>{t('Riyadh Chapter')}</Text>
                                            </View>
                                        </View>

                                        {/* Al-Hilal */}
                                        <View style={styles.teamCol}>
                                            <View style={[styles.teamLogoCircle, { backgroundColor: '#D6E4FF' }]}>
                                                <Ionicons name="shield" size={28} color="#0028EF" />
                                            </View>
                                            <Text style={styles.teamName}>{t('Al-Hilal')}</Text>
                                        </View>
                                    </View>

                                    {/* Divider */}
                                    <View style={styles.divider} />

                                    {/* Match status */}
                                    <Text style={styles.matchStatusText}>
                                        {t('Match has started until kick-off')}
                                    </Text>
                                </View>
                            </BlurView>
                        )}
                    </Pressable>

                    {/* ── Tab Switcher ── */}
                    <View style={[styles.tabContainer, isRTL && styles.rowReverse]}>
                        {tabs.map((tab, i) => (
                            <TouchableOpacity
                                key={`${tab}-${i}`}
                                style={[styles.tab, activeTab === i && styles.tabActive]}
                                onPress={() => setActiveTab(i)}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>
                                    {tab}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* ── Date / Location Card ── */}
                    <LinearGradient
                        colors={['#FAF5FF', '#EFF6FF']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.infoCard}
                    >
                        {/* Date Row */}
                        <View style={[styles.infoRow, isRTL && styles.rowReverse]}>
                            <View style={styles.iconBox}>
                                <SvgXml xml={calendarSvg} width={19} height={19} />
                            </View>
                            <View style={styles.infoMeta}>
                                <Text style={styles.infoTitle}>{t('Thursday, July 17, 2025')}</Text>
                                <Text style={styles.infoSub}>7:00 PM (+1 GMT)</Text>
                            </View>
                        </View>

                        {/* Location Row */}
                        <View style={[styles.infoRow, { marginTop: 12 }, isRTL && styles.rowReverse]}>
                            <View style={styles.iconBox}>
                                <SvgXml xml={mapPinSvg} width={19} height={19} />
                            </View>
                            <View style={styles.infoMeta}>
                                <Text style={styles.infoTitle}>{t('Kingdom Arena, Riyadh')}</Text>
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
                                <SvgXml xml={ticketSvg} width={19} height={17} />
                            </View>
                            <View style={styles.ticketMeta}>
                                <Text style={styles.infoTitle}>{t('Tickets available')}</Text>
                                <View style={styles.progressBg}>
                                    <View style={[styles.progressFill, { width: `${ticketRatio * 100}%` }]} />
                                </View>
                            </View>
                            <View style={styles.ticketCountBadge}>
                                <Text style={styles.ticketCountText}>{`${ticketsAvailable}/${maxSignups}`}</Text>
                            </View>
                        </View>
                    </LinearGradient>

                    {/* ── Book/Cancel/View Ticket Button ── */}
                    {!hasBooked ? (
                        <TouchableOpacity 
                            style={[styles.bookButton, isRTL && styles.rowReverse]} 
                            activeOpacity={0.8}
                            onPress={() => setIsTicketSheetVisible(true)}
                        >
                            <SvgXml xml={ticketCheckSvg} width={14} height={11} />
                            <Text style={styles.bookButtonText}>{t('Book Ticket')}</Text>
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.bookedButtonsRow}>
                            <TouchableOpacity
                                style={styles.cancelButton}
                                activeOpacity={0.8}
                                onPress={() => setEventAttendance(STATIC_MATCH_EVENT_ID, false)}
                            >
                                <Text style={styles.cancelButtonText}>{t('Cancel Booking')}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.viewTicketButton}
                                activeOpacity={0.8}
                                onPress={() => setIsTicketSheetVisible(true)}
                            >
                                <Text style={styles.viewTicketButtonText}>{t('View Ticket')}</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Ticket Bottom Sheet */}
            <TicketBottomSheet
                isVisible={isTicketSheetVisible}
                onClose={() => {
                    setIsTicketSheetVisible(false);
                    // If user didn't have a ticket before, booking is confirmed
                    if (!hasBooked) {
                        void setEventAttendance(STATIC_MATCH_EVENT_ID, true);
                    }
                }}
                eventTitle={t('Al Nassr vs Al Hilal - Derby Match')}
                eventDate={t('Thursday, July 17, 2025')}
                eventTime="7:00 PM (+1 GMT)"
                eventLocation={t('Kingdom Arena, Riyadh')}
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
    },
    heroImage: {
        width: '100%',
        height: '100%',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        overflow: 'hidden',
    },
    heroPlaceholderInner: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 20,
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
    heroTopGradient: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 158,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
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
    matchCardPressable: {
        marginBottom: 12,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 3,
    },
    matchCardPressablePressed: {
        transform: [{ scale: 0.985 }],
    },
    matchCardGlass: {
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.55)',
        backgroundColor: 'rgba(255,255,255,0.14)',
        overflow: 'hidden',
    },
    matchCardGlassHighlight: {
        ...StyleSheet.absoluteFillObject,
    },
    matchCardContent: {
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 12,
    },
    teamsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    teamCol: {
        alignItems: 'center',
        gap: 4,
        width: 80,
    },
    teamLogoCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    teamName: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    vsCol: {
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
        backgroundColor: '#3F52FF',
        borderRadius: 9999,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    chapterDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#DBEAFF',
    },
    chapterBadgeText: {
        fontSize: 10,
        color: '#FFFFFF',
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(102,128,145,0.2)',
        marginBottom: 12,
    },
    matchStatusText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#000000',
        textAlign: 'center',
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
        color: '#3F52FF',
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
        backgroundColor: '#3F52FF',
        borderRadius: 999,
    },
    ticketCountBadge: {
        backgroundColor: '#3F52FF',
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
        backgroundColor: '#3F52FF',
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
        backgroundColor: '#3F52FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    viewTicketButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
    },

});
