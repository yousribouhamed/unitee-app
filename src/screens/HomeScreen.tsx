import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Image,
    ScrollView,
    TextInput,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import CalendarView from '../components/CalendarView';

const { width } = Dimensions.get('window');

/* ── Assets ── */
const eventCommunityImg = require('../assets/event-community-meetup.png');
const eventArtImg = require('../assets/event-art-festival.png');

/* ── SVG Icons (inline) ── */
const homeIconSvg = `<svg viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
<path fill-rule="evenodd" clip-rule="evenodd" d="M15 18H11.8C11.634 18 11.5 17.866 11.5 17.7V13.5C11.5 12.119 10.381 11 9 11C7.619 11 6.5 12.119 6.5 13.5V17.7C6.5 17.866 6.366 18 6.2 18H3C1 18 0 17 0 15V8.65C0 6.652 0.523 6.345 1.43 5.585L7.394 0.584C8.323 -0.195 9.678 -0.195 10.607 0.584L16.571 5.585C17.477 6.345 18 6.652 18 8.65V15C18 17 17 18 15 18Z" fill="#DBEAFF"/>
</svg>`;

const compassIconSvg = `<svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M10 0C4.477 0 0 4.477 0 10C0 15.523 4.477 20 10 20C15.523 20 20 15.523 20 10C20 4.477 15.523 0 10 0ZM14.926 6.381L12.992 11.214C12.676 12.003 12.052 12.63 11.265 12.948L6.386 14.923C5.567 15.255 4.75 14.444 5.074 13.623L7.004 8.725C7.323 7.915 7.966 7.275 8.777 6.96L13.63 5.071C14.447 4.752 15.252 5.565 14.926 6.381ZM11 10C11 10.552 10.552 11 10 11C9.448 11 9 10.552 9 10C9 9.448 9.448 9 10 9C10.552 9 11 9.448 11 10Z" fill="white"/>
</svg>`;

const chatIconSvg = `<svg viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M9 0C4.029 0 0 3.582 0 8C0 10.247 1.093 12.269 2.813 13.673C2.505 14.993 1.683 16.157 1.672 16.172C1.5 16.41 1.462 16.718 1.571 16.988C1.68 17.258 1.92 17.447 2.208 17.484C2.258 17.49 3.602 17.635 5.281 16.967C6.441 17.627 7.77 18 9 18C13.971 18 18 14.418 18 10C18 5.582 13.971 0 9 0ZM5.5 10C4.948 10 4.5 9.552 4.5 9C4.5 8.448 4.948 8 5.5 8C6.052 8 6.5 8.448 6.5 9C6.5 9.552 6.052 10 5.5 10ZM9 10C8.448 10 8 9.552 8 9C8 8.448 8.448 8 9 8C9.552 8 10 8.448 10 9C10 9.552 9.552 10 9 10ZM12.5 10C11.948 10 11.5 9.552 11.5 9C11.5 8.448 11.948 8 12.5 8C13.052 8 13.5 8.448 13.5 9C13.5 9.552 13.052 10 12.5 10Z" fill="white"/>
</svg>`;

const userIconSvg = `<svg viewBox="0 0 15 19" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M7.5 9C9.985 9 12 6.985 12 4.5C12 2.015 9.985 0 7.5 0C5.015 0 3 2.015 3 4.5C3 6.985 5.015 9 7.5 9ZM7.5 11C4.125 11 0 12.875 0 15.5V17C0 17.55 0.45 18 1 18H14C14.55 18 15 17.55 15 17V15.5C15 12.875 10.875 11 7.5 11Z" fill="white"/>
</svg>`;

const tagIconSvg = `<svg viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.94 2.48C4.06 2.48 4.15 2.39 4.15 2.28C4.15 2.16 4.06 2.07 3.94 2.07C3.83 2.07 3.73 2.16 3.73 2.28C3.73 2.39 3.83 2.48 3.94 2.48Z" fill="#D8E6FF"/><path d="M0.4 2.48V5.06C0.4 5.28 0.49 5.49 0.64 5.64L3.44 8.44C3.61 8.61 3.84 8.72 4.09 8.73C4.33 8.75 4.58 8.67 4.77 8.52M5.06 0.4C5.28 0.4 5.49 0.49 5.64 0.64L8.44 3.44C8.53 3.53 8.61 3.64 8.66 3.77C8.71 3.89 8.74 4.02 8.74 4.15C8.74 4.28 8.71 4.41 8.66 4.53C8.61 4.66 8.53 4.77 8.44 4.86L6.53 6.77C6.43 6.87 6.32 6.94 6.2 6.99C6.08 7.04 5.95 7.07 5.82 7.07C5.68 7.07 5.55 7.04 5.43 6.99C5.31 6.94 5.2 6.87 5.11 6.77L2.31 3.98C2.15 3.82 2.07 3.61 2.07 3.39V0.82C2.07 0.71 2.11 0.6 2.19 0.52C2.27 0.44 2.37 0.4 2.48 0.4H5.06ZM4.15 2.28C4.15 2.39 4.06 2.48 3.94 2.48C3.83 2.48 3.73 2.39 3.73 2.28C3.73 2.16 3.83 2.07 3.94 2.07C4.06 2.07 4.15 2.16 4.15 2.28Z" stroke="#D8E6FF" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── Types ── */
type EventCardType = 'image' | 'vs';

interface EventData {
    id: string;
    type: EventCardType;
    chapter: string;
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

const TABS = ['Upcoming', 'Past Events', 'My Events'];

export default function HomeScreen() {
    const insets = useSafeAreaInsets();
    const [activeTab, setActiveTab] = useState(0);
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            {/* Scrollable Content */}
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingTop: insets.top + 16, paddingBottom: 110 + insets.bottom },
                ]}
                showsVerticalScrollIndicator={false}
            >
                {/* ── Header Row ── */}
                <View style={styles.headerRow}>
                    <Text style={styles.greeting}>Hello 👋</Text>
                    <View style={styles.bellCircle}>
                        <Ionicons name="notifications-outline" size={20} color="#3F52FF" />
                    </View>
                </View>

                {/* ── Search Row ── */}
                <View style={styles.searchRow}>
                    <View style={styles.searchBar}>
                        <Ionicons name="search" size={20} color="#859BAB" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search Events .."
                            placeholderTextColor="#859BAB"
                        />
                        <Ionicons name="options-outline" size={16} color="#859BAB" />
                    </View>
                    <View style={styles.buttonGroup}>
                        <TouchableOpacity
                            style={[
                                styles.btnGroupLeft,
                                viewMode === 'list' && styles.btnGroupActive,
                            ]}
                            onPress={() => setViewMode('list')}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name="list"
                                size={24}
                                color={viewMode === 'list' ? '#3F52FF' : '#22292F'}
                            />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.btnGroupRight,
                                viewMode === 'calendar' && styles.btnGroupActive,
                                viewMode !== 'calendar' && styles.btnGroupInactive,
                            ]}
                            onPress={() => setViewMode('calendar')}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name="calendar-outline"
                                size={24}
                                color={viewMode === 'calendar' ? '#3F52FF' : '#22292F'}
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ── Conditional View: List or Calendar ── */}
                {viewMode === 'list' ? (
                    <>
                        {/* ── Tab Switcher ── */}
                        <View style={styles.tabContainer}>
                            {TABS.map((tab, i) => (
                                <TouchableOpacity
                                    key={tab}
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

                        {/* ── Event Cards ── */}
                        <View style={styles.eventList}>
                            {EVENTS.map((event) => (
                                <EventCard key={event.id} event={event} />
                            ))}
                        </View>
                    </>
                ) : (
                    <>
                        {/* ── Calendar View ── */}
                        <CalendarView />
                    </>
                )}
            </ScrollView>

            {/* ── Bottom Navigation Bar ── */}
            <View style={[styles.navBarOuter, { bottom: 31 + (insets.bottom > 0 ? insets.bottom - 20 : 0) }]}>
                <View style={styles.navBar}>
                    <TouchableOpacity style={[styles.navBtn, styles.navBtnActive]}>
                        <SvgXml xml={homeIconSvg} width={18} height={18} />
                        <Text style={styles.navBtnTextActive}>Home</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.navBtn}>
                        <SvgXml xml={compassIconSvg} width={20} height={20} />
                        <Text style={styles.navBtnText}>Explore</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.navBtn}>
                        <SvgXml xml={chatIconSvg} width={18} height={18} />
                        <Text style={styles.navBtnText}>Chat</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.navBtn}>
                        <SvgXml xml={userIconSvg} width={15} height={19} />
                        <Text style={styles.navBtnText}>Profile</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

/* ── Event Card Component ── */
function EventCard({ event }: { event: EventData }) {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    const handlePress = () => {
        if (event.id === '2') {
            navigation.navigate('MatchDetail');
        }
    };

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.9}
            onPress={handlePress}
            disabled={event.id !== '2'} // Only enable for the demo match for now
        >
            {/* Card Header (Image or VS area) */}
            {event.type === 'image' ? (
                <View style={styles.cardImageWrapper}>
                    <Image source={event.image} style={styles.cardImage} resizeMode="cover" />
                    <View style={styles.cardBadgeRow}>
                        <ChapterBadge chapter={event.chapter} />
                        <StatusBadge status={event.status} statusType={event.statusType} />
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
                        <ChapterBadge chapter={event.chapter} />
                        <StatusBadge status={event.status} statusType={event.statusType} />
                    </View>
                    <View style={styles.vsRow}>
                        <View style={styles.teamCol}>
                            {event.team1Logo ? (
                                <Image source={{ uri: event.team1Logo }} style={styles.teamLogo} />
                            ) : (
                                <View style={styles.teamPlaceholder}>
                                    <Ionicons name="square-outline" size={30} color="#859BAB" />
                                </View>
                            )}
                            <Text style={styles.teamName}>{event.team1Name}</Text>
                        </View>
                        <Text style={styles.vsText}>VS</Text>
                        <View style={styles.teamCol}>
                            {event.team2Logo ? (
                                <Image source={{ uri: event.team2Logo }} style={styles.teamLogo} />
                            ) : (
                                <View style={styles.teamPlaceholder}>
                                    <Ionicons name="square-outline" size={30} color="#859BAB" />
                                </View>
                            )}
                            <Text style={styles.teamName}>{event.team2Name}</Text>
                        </View>
                    </View>
                </View>
            )}

            {/* Card Body */}
            <View style={styles.cardBody}>
                <View style={styles.cardInfoRow}>
                    {/* Date Chip */}
                    <View style={styles.dateChip}>
                        <Text style={styles.dateDay}>{event.day}</Text>
                        <Text style={styles.dateMonth}>{event.month}</Text>
                    </View>
                    {/* Meta */}
                    <View style={styles.cardMeta}>
                        <Text style={styles.cardTitle}>{event.title}</Text>
                        <View style={styles.metaRow}>
                            <Ionicons name="time-outline" size={16} color="#859BAB" />
                            <Text style={styles.metaText}>{event.time}</Text>
                        </View>
                    </View>
                </View>

                {/* Location */}
                <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={16} color="#859BAB" />
                    <Text style={styles.locationText}>{event.location}</Text>
                </View>

                {/* Tickets (optional) */}
                {event.tickets && (
                    <View style={styles.ticketsRow}>
                        <Ionicons name="ticket-outline" size={16} color="#859BAB" />
                        <Text style={styles.locationText}>{event.tickets}</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
}

/* ── Badge Components ── */
function ChapterBadge({ chapter }: { chapter: string }) {
    return (
        <View style={styles.chapterBadge}>
            <SvgXml xml={tagIconSvg} width={10} height={10} />
            <Text style={styles.chapterText}>{chapter}</Text>
        </View>
    );
}

function StatusBadge({ status, statusType }: { status: string; statusType: string }) {
    return (
        <View style={styles.statusBadge}>
            {statusType === 'live' && <View style={styles.liveDot} />}
            <Text style={[
                styles.statusText,
                statusType === 'live' && styles.statusTextBold,
            ]}>{status}</Text>
        </View>
    );
}

/* ── Styles ── */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        paddingHorizontal: 16,
        gap: 12,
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
        fontWeight: '600',
        color: '#000000',
        lineHeight: 26,
    },
    bellCircle: {
        width: 44,
        height: 44,
        borderRadius: 9999,
        backgroundColor: '#DBEAFF',
        alignItems: 'center',
        justifyContent: 'center',
    },

    /* ── Search ── */
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    searchBar: {
        flex: 1,
        height: 36,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        gap: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: '#22292F',
        lineHeight: 22,
        padding: 0,
    },
    buttonGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 1,
    },
    btnGroupLeft: {
        height: 36,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderTopLeftRadius: 8,
        borderBottomLeftRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: -1,
    },
    btnGroupRight: {
        height: 36,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderTopRightRadius: 8,
        borderBottomRightRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnGroupActive: {
        backgroundColor: '#FFFFFF',
        borderColor: '#3F52FF',
        zIndex: 1,
    },
    btnGroupInactive: {
        backgroundColor: '#ECEFF2',
    },

    /* ── Tabs ── */
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#ECEFF2',
        borderRadius: 8,
        padding: 4,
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
        fontWeight: '500',
        color: '#516778',
    },
    tabTextActive: {
        color: '#3F52FF',
    },

    /* ── Event Cards ── */
    eventList: {
        gap: 12,
    },
    card: {
        backgroundColor: '#ECEFF2',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        overflow: 'hidden',
    },

    /* Card Image Header */
    cardImageWrapper: {
        aspectRatio: 1584 / 672,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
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
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        overflow: 'hidden',
        padding: 10,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    vsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: 227,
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
        fontWeight: '600',
        color: '#000000',
    },
    vsText: {
        fontSize: 14,
        fontWeight: '600',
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
        fontWeight: '600',
        color: '#000000',
        textAlign: 'center',
    },
    dateMonth: {
        fontSize: 14,
        fontWeight: '600',
        color: '#3F52FF',
        textAlign: 'center',
    },
    cardMeta: {
        flex: 1,
        gap: 4,
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000000',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#859BAB',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    locationText: {
        fontSize: 12,
        fontWeight: '500',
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
        backgroundColor: '#3F52FF',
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
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 9999,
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
        fontWeight: '600',
    },

    /* ── Bottom Nav ── */
    navBarOuter: {
        position: 'absolute',
        left: (width - 374) / 2,
        width: 374,
    },
    navBar: {
        height: 60,
        borderRadius: 9999,
        backgroundColor: 'rgba(0,0,0,0.4)',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 8,
    },
    navBtn: {
        width: 83,
        height: '100%',
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    navBtnActive: {
        backgroundColor: '#3F52FF',
    },
    navBtnText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    navBtnTextActive: {
        fontSize: 10,
        fontWeight: '600',
        color: '#DBEAFF',
    },
});
