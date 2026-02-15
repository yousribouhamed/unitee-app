
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    Platform,
    ImageBackground,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { SymbolView, SFSymbol } from 'expo-symbols';
import { Ionicons } from '@expo/vector-icons';

import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';

import { useLocalization } from '../localization/LocalizationContext';
import { RootStackParamList } from '../navigation';
import { useTheme } from '../theme/ThemeContext';
import { RouteProp } from '@react-navigation/native';
import ActivitiesList from '../components/ActivitiesList';

// Mock Data for Activities
const UPCOMING_ACTIVITIES = [
    { id: '1', title: 'Networking Night', date: 'Mar 5', type: 'Event' as const },
    { id: '2', title: 'Dubai Tech Summit 2026', date: 'Mar 15', type: 'Event' as const },
    { id: '3', title: 'Al Ahli vs Al Wasl', date: 'Feb 28', type: 'Match' as const },
];

// SVGs
const backArrowSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 18L9 12L15 6" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const shareIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 12V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V12M16 6L12 2M12 2L8 6M12 2V15" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const menuIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 13C12.5523 13 13 12.5523 13 12C13 11.4477 12.5523 11 12 11C11.4477 11 11 11.4477 11 12C11 12.5523 11.4477 13 12 13Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 13C19.5523 13 20 12.5523 20 12C20 11.4477 19.5523 11 19 11C18.4477 11 18 11.4477 18 12C18 12.5523 18.4477 13 19 13Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 13C5.55228 13 6 12.5523 6 12C6 11.4477 5.55228 11 5 11C4.44772 11 4 11.4477 4 12C4 12.5523 4.44772 13 5 13Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const usersIconSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.3333 14V12.6667C11.3333 11.9594 11.0524 11.2811 10.5523 10.781C10.0522 10.281 9.37391 10 8.66667 10H4.66667C3.95942 10 3.28115 10.281 2.78105 10.781C2.28095 11.2811 2 11.9594 2 12.6667V14M11.3333 4.66667C11.3333 6.50762 9.84095 8 8 8C6.15905 8 4.66667 6.50762 4.66667 4.66667C4.66667 2.82572 6.15905 1.33333 8 1.33333C9.84095 1.33333 11.3333 2.82572 11.3333 4.66667ZM14.6667 14V12.6667C14.6663 12.0761 14.4716 11.5034 14.1118 11.0336C13.752 10.5638 13.2464 10.222 12.6667 10.058M10.6667 2.086C11.2505 2.2514 11.7607 2.5977 12.1221 3.07338C12.4835 3.54906 12.677 4.1287 12.677 4.726C12.677 5.3233 12.4835 5.90294 12.1221 6.37862C11.7607 6.8543 11.2505 7.2006 10.6667 7.366" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const heartIconSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.8933 3.07333C13.5528 2.73268 13.1484 2.46243 12.7033 2.27806C12.2582 2.09368 11.7812 1.99878 11.2999 1.99878C10.8187 1.99878 10.3417 2.09368 9.8966 2.27806C9.45147 2.46243 9.04707 2.73268 8.70659 3.07333L8.00659 3.77333L7.30659 3.07333C6.61863 2.38537 5.68551 1.9989 4.71259 1.9989C3.73966 1.9989 2.80655 2.38537 2.11859 3.07333C1.43063 3.76129 1.04416 4.6944 1.04416 5.66733C1.04416 6.64026 1.43063 7.57337 2.11859 8.26133L2.81859 8.96133L8.00659 14.1493L13.1946 8.96133L13.8946 8.26133C14.2352 7.92085 14.5055 7.51645 14.7299 7.07133C14.9542 6.6262 15.0491 6.1492 15.0491 5.66733C15.0491 5.18546 14.9542 4.70846 14.7299 4.26333C14.5055 3.81821 14.2352 3.41381 13.8946 3.07333H13.8933Z" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const calendarIconSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.6667 2.66667H3.33333C2.59695 2.66667 2 3.26362 2 4V13.3333C2 14.0697 2.59695 14.6667 3.33333 14.6667H12.6667C13.403 14.6667 14 14.0697 14 13.3333V4C14 3.26362 13.403 2.66667 12.6667 2.66667Z" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.6667 1.33333V4" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.33333 1.33333V4" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 6.66667H14" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const trophyIconSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.33333 1.33333H10.6667M5.33333 1.33333C4.59695 1.33333 4 1.93029 4 2.66667V6C4 8.20914 5.79086 10 8 10C10.2091 10 12 8.20914 12 6V2.66667C12 1.93029 11.403 1.33333 10.6667 1.33333M5.33333 1.33333V4M10.6667 1.33333V4M8 10V14.6667M5.33333 14.6667H10.6667M2 4H4M14 4H12" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const locationPinSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.3333 6.66667C13.3333 11.3333 8 15.3333 8 15.3333C8 15.3333 2.66667 11.3333 2.66667 6.66667C2.66667 5.25218 3.22857 3.89562 4.22876 2.89543C5.22896 1.89524 6.58551 1.33333 8 1.33333C9.41449 1.33333 10.771 1.89524 11.7712 2.89543C12.7714 3.89562 13.3333 5.25218 13.3333 6.66667Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 8.66667C9.10457 8.66667 10 7.77124 10 6.66667C10 5.5621 9.10457 4.66667 8 4.66667C6.89543 4.66667 6 5.5621 6 6.66667C6 7.77124 6.89543 8.66667 8 8.66667Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const externalLinkSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 6.5V9.5C9 9.76522 8.89464 10.0196 8.70711 10.2071C8.51957 10.3946 8.26522 10.5 8 10.5H2.5C2.23478 10.5 1.98043 10.3946 1.79289 10.2071C1.60536 10.0196 1.5 9.76522 1.5 9.5V4C1.5 3.73478 1.60536 3.48043 1.79289 3.29289C1.98043 3.10536 2.23478 3 2.5 3H5.5M7.5 1.5H10.5M10.5 1.5V4.5M10.5 1.5L5 7" stroke="#668091" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const starIconSvg = `<svg width="16" height="16" viewBox="0 0 21 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.1768 0.944894C10.2206 0.856355 10.2883 0.781826 10.3723 0.729719C10.4562 0.677612 10.553 0.65 10.6518 0.65C10.7506 0.65 10.8474 0.677612 10.9313 0.729719C11.0153 0.781826 11.083 0.856355 11.1268 0.944894L13.4368 5.62389C13.589 5.93186 13.8136 6.1983 14.0914 6.40035C14.3692 6.60239 14.6919 6.73401 15.0318 6.78389L20.1978 7.53989C20.2957 7.55408 20.3876 7.59537 20.4633 7.65909C20.5389 7.72282 20.5952 7.80644 20.6258 7.9005C20.6564 7.99456 20.6601 8.0953 20.6364 8.19133C20.6127 8.28736 20.5626 8.37485 20.4918 8.44389L16.7558 12.0819C16.5094 12.322 16.3251 12.6184 16.2186 12.9455C16.1122 13.2727 16.0869 13.6208 16.1448 13.9599L17.0268 19.0999C17.0441 19.1977 17.0335 19.2985 16.9963 19.3906C16.9591 19.4827 16.8967 19.5625 16.8163 19.6209C16.736 19.6793 16.6408 19.7139 16.5417 19.7208C16.4426 19.7277 16.3435 19.7066 16.2558 19.6599L11.6378 17.2319C11.3335 17.0721 10.995 16.9886 10.6513 16.9886C10.3076 16.9886 9.96908 17.0721 9.6648 17.2319L5.0478 19.6599C4.96013 19.7063 4.8612 19.7272 4.76225 19.7201C4.6633 19.7131 4.56832 19.6785 4.48809 19.6201C4.40787 19.5618 4.34563 19.4821 4.30846 19.3901C4.27128 19.2982 4.26066 19.1976 4.2778 19.0999L5.1588 13.9609C5.217 13.6216 5.19178 13.2733 5.08534 12.9459C4.97889 12.6186 4.79441 12.322 4.5478 12.0819L0.8118 8.44489C0.740394 8.37593 0.689793 8.28829 0.665762 8.19197C0.641731 8.09565 0.645237 7.99451 0.675878 7.90008C0.70652 7.80566 0.763067 7.72174 0.839076 7.65788C0.915086 7.59402 1.0075 7.55279 1.1058 7.53889L6.2708 6.78389C6.61106 6.73439 6.93419 6.60295 7.21238 6.40088C7.49058 6.19881 7.7155 5.93216 7.8678 5.62389L10.1768 0.944894Z" fill="#FAC115"/></svg>`;

type ChapterDetailRouteProp = RouteProp<RootStackParamList, 'ChapterDetail'>;

const defaultChapterImage = require('../../assets/onboarding_bg.png');

// Glass Icon Button Component
interface GlassIconButtonProps {
    onPress?: () => void;
    iosSymbol: SFSymbol;
    androidIcon: keyof typeof Ionicons.glyphMap;
    size?: number;
    style?: any;
}

const GlassIconButton = ({ onPress, iosSymbol, androidIcon, size = 24, style }: GlassIconButtonProps) => (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={style}>
        <BlurView
            intensity={20}
            tint="systemUltraThinMaterialLight"
            style={styles.circleButton}
        >
            {Platform.OS === 'ios' ? (
                <SymbolView
                    name={iosSymbol}
                    size={size}
                    type="monochrome"
                    tintColor="#FFFFFF"
                    style={{ width: size, height: size }}
                />
            ) : (
                <Ionicons name={androidIcon} size={size} color="#FFFFFF" />
            )}
        </BlurView>
    </TouchableOpacity>
);

export default function ChapterDetailScreen() {
    const route = useRoute<ChapterDetailRouteProp>();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const insets = useSafeAreaInsets();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();

    const {
        id,
        chapterName,
        image,
        localImage,
        memberCount = 1300,
        followerCount = 1300,
        eventCount = 12,
        matchCount = 5,
        description = "The Dubai Chapter is our flagship community hub, bringing together over 1,250 passionate members from across the emirate. We host regular meetups, tech talks, networking events, an..."
    } = route.params;

    const imageSource = localImage || (image ? { uri: image } : defaultChapterImage);

    // Formatted counts
    const formattedMembers = memberCount >= 1000 ? (memberCount / 1000).toFixed(1) + 'K' : memberCount;
    const formattedFollowers = followerCount >= 1000 ? (followerCount / 1000).toFixed(1) + 'K' : followerCount;

    // State for tabs
    const [activeTab, setActiveTab] = useState<'About' | 'Events' | 'Members'>('About');

    return (
        <View style={styles.container}>
            <ScrollView>
                {/* Header Section (Hero) */}
                <View style={styles.headerContainer}>
                    <ImageBackground source={imageSource} style={styles.headerImage} resizeMode="cover">
                        <LinearGradient
                            colors={['rgba(0,0,0,0.3)', 'transparent', 'rgba(0,0,0,0.8)']}
                            style={styles.headerGradient}
                        >
                            <View style={[styles.navBar, { paddingTop: insets.top }]}>
                                <GlassIconButton
                                    onPress={() => navigation.goBack()}
                                    iosSymbol="chevron.left"
                                    androidIcon="chevron-back"
                                    size={20}
                                />
                                <View style={styles.navBarRight}>
                                    <GlassIconButton
                                        iosSymbol="square.and.arrow.up"
                                        androidIcon="share-outline"
                                        size={18}
                                    />
                                    <GlassIconButton
                                        iosSymbol="ellipsis"
                                        androidIcon="ellipsis-horizontal"
                                        size={18}
                                    />
                                </View>
                            </View>

                            <View style={styles.heroContent}>
                                <Text style={styles.chapterName}>{chapterName}</Text>
                                <View style={styles.locationContainer}>
                                    <View style={styles.flagIcon} />
                                    {/* Placeholder for flag icon, standard SVG needed or font icon */}
                                    <Text style={styles.locationText}>Dubai, UAE</Text>
                                </View>

                                <View style={styles.actionButtons}>
                                    <TouchableOpacity style={[styles.primaryButton, { backgroundColor: primaryColor }]}>
                                        <SvgXml xml={starIconSvg} width={16} height={16} />
                                        <Text style={styles.primaryButtonText}>{t('Preferred')}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.secondaryButton}>
                                        <Text style={[styles.secondaryButtonText, { color: primaryColor }]}>{t('Chat')}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </LinearGradient>
                    </ImageBackground>
                </View>

                {/* Content Body */}
                <View style={styles.bodyContainer}>

                    {/* Stats Row */}
                    <View style={styles.statsRow}>
                        <View style={styles.statCard}>
                            <View style={styles.statValueRow}>
                                <SvgXml xml={usersIconSvg} width={16} height={16} />
                                <Text style={styles.statValue}>{formattedMembers}</Text>
                            </View>
                            <Text style={styles.statLabel}>{t('Members')}</Text>
                        </View>
                        <View style={styles.statCard}>
                            <View style={styles.statValueRow}>
                                <SvgXml xml={heartIconSvg} width={16} height={16} />
                                <Text style={styles.statValue}>{formattedFollowers}</Text>
                            </View>
                            <Text style={styles.statLabel}>{t('Followers')}</Text>
                        </View>
                        <View style={styles.statCard}>
                            <View style={styles.statValueRow}>
                                <SvgXml xml={calendarIconSvg} width={16} height={16} />
                                <Text style={styles.statValue}>{eventCount}</Text>
                            </View>
                            <Text style={styles.statLabel}>{t('Events')}</Text>
                        </View>
                        <View style={styles.statCard}>
                            <View style={styles.statValueRow}>
                                <SvgXml xml={trophyIconSvg} width={16} height={16} />
                                <Text style={styles.statValue}>{matchCount}</Text>
                            </View>
                            <Text style={styles.statLabel}>{t('Matches')}</Text>
                        </View>
                    </View>

                    {/* Tab List */}
                    <View style={styles.tabList}>
                        {(['About', 'Events', 'Members'] as const).map((tab) => (
                            <TouchableOpacity
                                key={tab}
                                style={[styles.tabItem, activeTab === tab && styles.tabItemActive]}
                                onPress={() => setActiveTab(tab)}
                            >
                                <Text
                                    style={[
                                        styles.tabText,
                                        activeTab === tab && styles.tabTextActive,
                                        activeTab === tab && { color: primaryColor },
                                    ]}
                                >
                                    {t(tab)}
                                </Text>
                                {activeTab === tab && (
                                    <View style={[styles.activeIndicator, { backgroundColor: primaryColor }]} />
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Content Based on Active Tab */}
                    {activeTab === 'About' && (
                        <>
                            {/* About Section */}
                            <View style={styles.section}>
                                <Text style={styles.sectionLabel}>{t('About Chapter')}</Text>
                                <Text style={styles.descriptionText}>
                                    {description}
                                    <Text style={[styles.readMoreText, { color: primaryColor }]}> {t('Read More')}</Text>
                                </Text>
                            </View>

                            {/* Location Card */}
                            <View style={styles.section}>
                                <Text style={styles.sectionLabel}>{t('Chapter Venue Location')}</Text>
                                <View style={styles.locationCard}>
                                    <View style={styles.locationIconContainer}>
                                        <SvgXml xml={locationPinSvg} width={20} height={20} />
                                    </View>
                                    <View style={styles.locationInfo}>
                                        <Text style={styles.venueName}>Kingdom Arena, Riyadh</Text>
                                        <TouchableOpacity style={styles.viewMapButton}>
                                            <Text style={styles.viewMapText}>{t('View on Map')}</Text>
                                            <SvgXml xml={externalLinkSvg} width={16} height={16} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </>
                    )}

                    {activeTab === 'Events' && (
                        /* Upcoming Activities */
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionLabel}>{t('Upcoming Activities')}</Text>
                                <TouchableOpacity>
                                    <Text style={[styles.seeAllText, { color: primaryColor }]}>{t('See All')}</Text>
                                </TouchableOpacity>
                            </View>

                            <ActivitiesList
                                activities={UPCOMING_ACTIVITIES}
                                showToggleButton={false}
                                initiallyExpanded={true}
                                containerStyle={{ paddingHorizontal: 0 }}
                            />
                        </View>
                    )}

                    {activeTab === 'Members' && (
                        <View style={styles.section}>
                            <Text style={styles.sectionLabel}>{t('Members')}</Text>
                            <View style={{ padding: 20, alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ color: '#667085', fontFamily: 'InstrumentSans_400Regular' }}>
                                    {t('Members list coming soon...')}
                                </Text>
                            </View>
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        paddingBottom: 40,
    },
    headerContainer: {
        height: 280, // Reduced from 380
        width: '100%',
    },
    headerImage: {
        width: '100%',
        height: '100%',
        justifyContent: 'space-between',
    },
    headerGradient: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    navBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    navBarRight: {
        flexDirection: 'row',
        gap: 8,
    },
    circleButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        // backgroundColor: 'rgba(255, 255, 255, 0.2)', // Removed for blur effect
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden', // Ensure blur respects border radius
    },
    heroContent: {
        gap: 12,
    },
    chapterName: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#FFFFFF',
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    flagIcon: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: 'red', // temporary
    },
    locationText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#FFFFFF',
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 4,
    },
    primaryButton: {
        paddingHorizontal: 12,
        height: 32,
        borderRadius: 999,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    primaryButtonText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },
    secondaryButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    secondaryButtonText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    bodyContainer: {
        marginTop: -20, // Overlap effect if needed, or simply following
        paddingHorizontal: 16,
        paddingTop: 16,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        gap: 24,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 8,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#ECEFF2',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        gap: 4,
    },
    statValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statValue: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#22292F',
    },
    statCardHeart: {
        // specific styling if different
    },
    statLabel: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    tabList: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#F2F4F7',
        gap: 24,
    },
    tabItem: {
        paddingBottom: 12,
        position: 'relative',
    },
    tabItemActive: {
        // active state styling
    },
    tabText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    tabTextActive: {
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    activeIndicator: {
        position: 'absolute',
        bottom: 0,
        height: 2,
        width: '100%',
        borderTopLeftRadius: 2,
        borderTopRightRadius: 2,
    },
    section: {
        gap: 12,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sectionLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    descriptionText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#1D2939',
        lineHeight: 22,
    },
    readMoreText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
    },
    locationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#ECEFF2',
        borderRadius: 12,
        gap: 12,
    },
    locationIconContainer: {
        width: 40,
        height: 40,
        backgroundColor: '#BED7FF', // Light blue
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    locationInfo: {
        flex: 1,
    },
    venueName: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939',
        marginBottom: 4,
    },
    viewMapButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    viewMapText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    seeAllText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
    },
});
