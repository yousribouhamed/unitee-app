import React from 'react';
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { SvgXml } from 'react-native-svg';
import EventDateBadge from './EventDateBadge';
import { RootStackParamList } from '../navigation';
import { useLocalization } from '../localization/LocalizationContext';
import { fetchTeamLogoFromWebsite } from '../utils/teamLogo';

let LiquidGlassView: any = null;
let isLiquidGlassSupported = false;
if (Platform.OS === 'ios') {
    try {
        const liquidGlass = require('@callstack/liquid-glass');
        LiquidGlassView = liquidGlass.LiquidGlassView;
        isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
    } catch {
        // Liquid Glass not available
    }
}

const tagIconSvg = `<svg viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.94 2.48C4.06 2.48 4.15 2.39 4.15 2.28C4.15 2.16 4.06 2.07 3.94 2.07C3.83 2.07 3.73 2.16 3.73 2.28C3.73 2.39 3.83 2.48 3.94 2.48Z" fill="#D8E6FF"/><path d="M0.4 2.48V5.06C0.4 5.28 0.49 5.49 0.64 5.64L3.44 8.44C3.61 8.61 3.84 8.72 4.09 8.73C4.33 8.75 4.58 8.67 4.77 8.52M5.06 0.4C5.28 0.4 5.49 0.49 5.64 0.64L8.44 3.44C8.53 3.53 8.61 3.64 8.66 3.77C8.71 3.89 8.74 4.02 8.74 4.15C8.74 4.28 8.71 4.41 8.66 4.53C8.61 4.66 8.53 4.77 8.44 4.86L6.53 6.77C6.43 6.87 6.32 6.94 6.2 6.99C6.08 7.04 5.95 7.07 5.82 7.07C5.68 7.07 5.55 7.04 5.43 6.99C5.31 6.94 5.2 6.87 5.11 6.77L2.31 3.98C2.15 3.82 2.07 3.61 2.07 3.39V0.82C2.07 0.71 2.11 0.6 2.19 0.52C2.27 0.44 2.37 0.4 2.48 0.4H5.06ZM4.15 2.28C4.15 2.39 4.06 2.48 3.94 2.48C3.83 2.48 3.73 2.39 3.73 2.28C3.73 2.16 3.83 2.07 3.94 2.07C4.06 2.07 4.15 2.16 4.15 2.28Z" stroke="#D8E6FF" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export interface FeedEventCardData {
    id: string;
    type: 'image' | 'vs';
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
    startDateISO?: string;
    description?: string;
    attendees?: number;
    isAttending?: boolean;
    maxSignups?: number;
    team1Name?: string;
    team1Logo?: string;
    team2Name?: string;
    team2Logo?: string;
}

export default function EventFeedCard({
    event,
    primaryColor,
}: {
    event: FeedEventCardData;
    primaryColor: string;
}) {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { t, isRTL } = useLocalization();

    const derivedTeams = React.useMemo(() => {
        const normalized = (event.title || '').replace(/\s+/g, ' ').trim();
        const parts = normalized.split(/\s+vs\.?\s+/i);
        if (parts.length >= 2) {
            return {
                team1: parts[0].trim(),
                team2: parts.slice(1).join(' vs ').trim(),
            };
        }
        return {
            team1: event.team1Name || 'Team A',
            team2: event.team2Name || 'Team B',
        };
    }, [event.team1Name, event.team2Name, event.title]);
    const getAbsoluteImageUrl = React.useCallback((value?: string) => {
        if (!value) return undefined;
        if (value.startsWith('http://') || value.startsWith('https://')) {
            return value;
        }
        const portalBase = process.env.EXPO_PUBLIC_PORTAL_URL || process.env.REACT_APP_PORTAL_URL || '';
        const root = portalBase.replace(/\/api\/?$/, '');
        return root ? `${root}${value.startsWith('/') ? '' : '/'}${value}` : undefined;
    }, []);
    const team1Name = event.team1Name || derivedTeams.team1;
    const team2Name = event.team2Name || derivedTeams.team2;
    const isMatchCard = event.type === 'vs';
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
        <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={handlePress}>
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
                    <LinearGradient
                        colors={['#DBFDE7', '#BED7FF']}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={StyleSheet.absoluteFill}
                    />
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

            <View style={styles.cardBody}>
                <View style={[styles.cardInfoRow, isRTL && styles.rowReverse]}>
                    <EventDateBadge day={event.day} month={t(event.month)} primaryColor={primaryColor} />
                    <View style={styles.cardMeta}>
                        <Text style={styles.cardTitle} numberOfLines={2} ellipsizeMode="tail">
                            {t((event.title || '').replace(/\s+/g, ' ').trim())}
                        </Text>
                        <View style={[styles.metaRow, isRTL && styles.rowReverse]}>
                            <Ionicons name="time-outline" size={16} color="#859BAB" />
                            <Text style={styles.metaText} numberOfLines={1}>
                                {event.time}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={[styles.locationRow, isRTL && styles.rowReverse]}>
                    <Ionicons name="location-outline" size={16} color="#859BAB" />
                    <Text style={styles.locationText} numberOfLines={1} ellipsizeMode="tail">
                        {t(event.location)}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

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
                <Text style={[styles.statusText, statusType === 'live' && styles.statusTextBold]}>{status}</Text>
            </View>
        </BlurView>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: 'transparent',
        borderRadius: 12,
        borderWidth: 0,
        borderColor: 'transparent',
        overflow: 'hidden',
    },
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
    cardBody: {
        padding: 12,
        gap: 12,
    },
    cardInfoRow: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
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
    chapterBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 9999,
    },
    rowReverse: {
        flexDirection: 'row-reverse',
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
});
