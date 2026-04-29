import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ViewStyle, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SvgXml } from 'react-native-svg';
import { Chapter } from '../services/DataContext';
import { apiService } from '../services/api';
import ActivitiesList from './ActivitiesList';
import { replacePrimaryColor, useTheme } from '../theme/ThemeContext';

/* ── SVG Icons ── */
const locationIconSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 5C10 8.5 6 11.5 6 11.5C6 11.5 2 8.5 2 5C2 2.79086 3.79086 1 6 1C8.20914 1 10 2.79086 10 5Z" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const getHeartIconSvg = (filled: boolean) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="${filled ? 'white' : 'none'}" xmlns="http://www.w3.org/2000/svg"><path d="M12.62 20.81C12.28 20.93 11.72 20.93 11.38 20.81C8.48 19.82 2 15.69 2 8.69001C2 5.60001 4.49 3.10001 7.56 3.10001C9.38 3.10001 10.99 3.98001 12 5.34001C13.01 3.98001 14.63 3.10001 16.44 3.10001C19.51 3.10001 22 5.60001 22 8.69001C22 15.69 15.52 19.82 12.62 20.81Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const userIconSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.5 10.5H3.5C2.39543 10.5 1.5 9.60457 1.5 8.5V3.5C1.5 2.39543 2.39543 1.5 3.5 1.5H8.5C9.60457 1.5 10.5 2.39543 10.5 3.5V8.5C10.5 9.60457 9.60457 10.5 8.5 10.5Z" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 6C6.82843 6 7.5 5.32843 7.5 4.5C7.5 3.67157 6.82843 3 6 3C5.17157 3 4.5 3.67157 4.5 4.5C4.5 5.32843 5.17157 6 6 6Z" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 9H3.5V8C3.5 7.44772 3.94772 7 4.5 7H7.5C8.05228 7 8.5 7.44772 8.5 8V9Z" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const userIconWhiteSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.5 10.5H3.5C2.39543 10.5 1.5 9.60457 1.5 8.5V3.5C1.5 2.39543 2.39543 1.5 3.5 1.5H8.5C9.60457 1.5 10.5 2.39543 10.5 3.5V8.5C10.5 9.60457 9.60457 10.5 8.5 10.5Z" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 6C6.82843 6 7.5 5.32843 7.5 4.5C7.5 3.67157 6.82843 3 6 3C5.17157 3 4.5 3.67157 4.5 4.5C4.5 5.32843 5.17157 6 6 6Z" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 9H3.5V8C3.5 7.44772 3.94772 7 4.5 7H7.5C8.05228 7 8.5 7.44772 8.5 8V9Z" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const starIconSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9.5L5.80806 9.63728L6 9.77149L6.19194 9.63728L6 9.5ZM6 9.5L2.46973 11.3541L2.24759 11.4708L2.29001 11.2235L2.96426 7.2918L0.108119 4.5082L-0.0716035 4.33299L0.176008 4.297L4.11051 3.7254L5.87006 0.160983L5.98081 -0.0633917L6.09156 0.160983L7.85111 3.7254L11.7856 4.297L12.0332 4.33299L11.8535 4.5082L8.99735 7.2918L9.67161 11.2235L9.71403 11.4708L9.49188 11.3541L6 9.5Z" stroke="#859BAB" stroke-width="1" stroke-linejoin="round"/></svg>`; // Approximated star

const calendarIconSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.5 2H2.5C1.94772 2 1.5 2.44772 1.5 3V9.5C1.5 10.0523 1.94772 10.5 2.5 10.5H9.5C10.0523 10.5 10.5 10.0523 10.5 9.5V3C10.5 2.44772 10.0523 2 9.5 2Z" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 1V3" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 1V3" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.5 5H10.5" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const leafIconSvg = `<svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_3455_4485)">
<path d="M5.09108 7.4633V8.29109C5.08916 8.46552 5.04245 8.63653 4.95545 8.78772C4.86844 8.93891 4.74405 9.06522 4.5942 9.15452C4.27609 9.39014 4.01731 9.6967 3.83844 10.0499C3.65957 10.403 3.56553 10.793 3.56379 11.1889M7.12747 7.4633V8.29109C7.12939 8.46552 7.17609 8.63653 7.2631 8.78772C7.35011 8.93891 7.4745 9.06522 7.62434 9.15452C7.94246 9.39014 8.20123 9.6967 8.3801 10.0499C8.55898 10.403 8.65302 10.793 8.65475 11.1889M9.16385 4.58186H9.9275C10.265 4.58186 10.5888 4.44777 10.8275 4.20909C11.0661 3.9704 11.2002 3.64667 11.2002 3.30912C11.2002 2.97157 11.0661 2.64784 10.8275 2.40916C10.5888 2.17047 10.265 2.03638 9.9275 2.03638H9.16385M9.16385 4.58186C9.16385 5.39199 8.84203 6.16893 8.26919 6.74177C7.69634 7.31462 6.9194 7.63644 6.10927 7.63644C5.29915 7.63644 4.52221 7.31462 3.94936 6.74177C3.37652 6.16893 3.0547 5.39199 3.0547 4.58186M9.16385 4.58186V1.52728C9.16385 1.39226 9.11021 1.26277 9.01474 1.1673C8.91927 1.07183 8.78978 1.01819 8.65475 1.01819H3.56379C3.42877 1.01819 3.29928 1.07183 3.20381 1.1673C3.10833 1.26277 3.0547 1.39226 3.0547 1.52728V4.58186M2.0365 11.2001H10.182M3.0547 4.58186H2.29105C1.9535 4.58186 1.62977 4.44777 1.39109 4.20909C1.1524 3.9704 1.01831 3.64667 1.01831 3.30912C1.01831 2.97157 1.1524 2.64784 1.39109 2.40916C1.62977 2.17047 1.9535 2.03638 2.29105 2.03638H3.0547" stroke="#10A949" stroke-width="1.22183" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<defs>
<clipPath id="clip0_3455_4485">
<rect width="12.2183" height="12.2183" fill="white"/>
</clipPath>
</defs>
</svg>`;

const chevronDownSvg = `<svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5 5L9 1" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Fallback image
const defaultChapterImage = require('../../assets/onboarding_bg.png');

interface ChapterCardProps {
    chapter: Chapter;
    onPress?: () => void;
    style?: ViewStyle;
    activities?: Activity[]; // Optional activities for this chapter
}

interface Activity {
    id: string;
    title: string;
    date: string;
    type: 'Event' | 'Match';
}

const formatNumber = (num: number): string => {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
};

const formatActivitiesLabel = (count: number): string =>
    count === 1 ? 'Show 1 Activity' : `Show ${count} Activities`;

const Badge = ({ iconXml, text, active, primaryColor }: { iconXml: string; text: string; active?: boolean; primaryColor: string }) => (
    <View style={[styles.badge, active && styles.badgeActive, active && { backgroundColor: primaryColor, borderColor: primaryColor }]}>
        <SvgXml xml={iconXml} width={12} height={12} />
        <Text style={[styles.badgeText, active && styles.badgeTextActive]}>{text}</Text>
    </View>
);

export default function ChapterCard({ chapter, onPress, style, activities }: ChapterCardProps) {
    const { primaryColor } = useTheme();
    const [isExpanded, setIsExpanded] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const [followerCount, setFollowerCount] = useState(chapter.followerCount || 0);
    const [rotateAnimation] = useState(new Animated.Value(0));
    const scaleAnim = useRef(new Animated.Value(1)).current;

    // Sync follower count when chapter prop changes
    useEffect(() => {
        setFollowerCount(chapter.followerCount || 0);
    }, [chapter.followerCount]);

    // Check if user has liked this chapter on mount
    useEffect(() => {
        const checkLikeStatus = async () => {
            const response = await apiService.hasLikedChapter(chapter.id);
            if (response.success && response.data) {
                setIsLiked(response.data.liked);
            }
        };
        checkLikeStatus();
    }, [chapter.id]);

    const handleHeartPress = async () => {
        const newLikedState = !isLiked;

        // Optimistic UI update
        setIsLiked(newLikedState);
        setFollowerCount(prev => newLikedState ? prev + 1 : Math.max(0, prev - 1));

        // Call API to persist the like
        const response = await apiService.likeChapter(chapter.id, newLikedState);

        // Revert if API failed
        if (!response.success) {
            setIsLiked(!newLikedState);
            setFollowerCount(prev => newLikedState ? Math.max(0, prev - 1) : prev + 1);
        }

        // Scaling animation: 1.0 -> 0.6 -> 1.0
        Animated.sequence([
            Animated.timing(scaleAnim, {
                toValue: 0.6,
                duration: 150,
                easing: Easing.inOut(Easing.ease),
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 150,
                easing: Easing.inOut(Easing.ease),
                useNativeDriver: true,
            }),
        ]).start();
    };

    // Determine image source - prefer localImage, then remote image, then default
    const imageSource = chapter.localImage
        ? chapter.localImage
        : chapter.image
            ? { uri: chapter.image }
            : defaultChapterImage;

    // Real stats from backend
    // Members = team members added to chapter
    const memberCount = formatNumber(chapter.teamMemberCount || chapter.memberCount || 0);
    const eventCount = chapter.eventCount || 0;
    const matchCount = chapter.matchCount || 0;
    const displayFollowerCount = formatNumber(followerCount);

    // Location from city/country fields
    const locationText = chapter.location || (chapter.city && chapter.country
        ? `${chapter.city}, ${chapter.country}`
        : chapter.city || chapter.country || 'Location');

    const displayName = chapter.chapterName || '';

    // Activities count should come from linked events + matches from backend
    const chapterActivities = activities || [];
    const linkedActivitiesCount = Math.max(0, eventCount + matchCount, chapterActivities.length);

    const toggleExpand = () => {
        if (linkedActivitiesCount <= 0) return;

        const toValue = isExpanded ? 0 : 1;

        Animated.timing(rotateAnimation, {
            toValue,
            duration: 300,
            useNativeDriver: true,
        }).start();

        setIsExpanded(!isExpanded);
    };

    const spin = rotateAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
    });

    return (
        <View style={[styles.container, style]}>
            <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
                <View style={styles.content}>
                    {/* Hero Image Section */}
                    <View style={styles.heroContainer}>
                        <Image source={imageSource} style={styles.heroImage} resizeMode="cover" />
                        <LinearGradient
                            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']}
                            style={styles.gradient}
                            locations={[0.5, 0.85]}
                        >
                            <View style={styles.heroContent}>
                                <View style={styles.heroTextContainer}>
                                    <Text style={styles.chapterName}>{displayName}</Text>
                                    <View style={styles.locationRow}>
                                        <SvgXml xml={locationIconSvg} width={12} height={12} />
                                        <Text style={styles.locationText}>{locationText}</Text>
                                    </View>
                                </View>
                            </View>
                        </LinearGradient>

                        {/* Heart Icon (Top Right) */}
                        <TouchableOpacity
                            style={styles.heartButton}
                            activeOpacity={0.7}
                            onPress={handleHeartPress}
                        >
                            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                                <SvgXml xml={getHeartIconSvg(isLiked)} width={24} height={24} />
                            </Animated.View>
                        </TouchableOpacity>
                    </View>

                    {/* Badges Row */}
                    <View style={styles.badgesRow}>
                        <Badge iconXml={userIconWhiteSvg} text={`${memberCount} Members`} active primaryColor={primaryColor} />
                        <Badge iconXml={starIconSvg} text={`${displayFollowerCount} Followers`} primaryColor={primaryColor} />
                        <Badge iconXml={calendarIconSvg} text={`${eventCount} Events`} primaryColor={primaryColor} />
                        <Badge iconXml={leafIconSvg} text={`${matchCount} Matches`} primaryColor={primaryColor} />
                    </View>

                    {/* Description */}
                    <Text style={styles.description} numberOfLines={2}>
                        {chapter.description || "A growing network in the bustling metropolis"}
                    </Text>
                </View>
            </TouchableOpacity>

            {/* Footer Action */}
            <TouchableOpacity
                style={styles.footer}
                activeOpacity={linkedActivitiesCount > 0 ? 0.7 : 1}
                onPress={toggleExpand}
                disabled={linkedActivitiesCount <= 0}
            >
                <View style={styles.footerContent}>
                    <Text style={[styles.footerText, { color: primaryColor }]}>
                        {isExpanded
                            ? 'Hide Activities'
                            : linkedActivitiesCount > 0
                                ? formatActivitiesLabel(linkedActivitiesCount)
                                : 'No Activities yet'}
                    </Text>
                    {linkedActivitiesCount > 0 && (
                        <Animated.View style={{ transform: [{ rotate: spin }] }}>
                            <SvgXml xml={replacePrimaryColor(chevronDownSvg, primaryColor)} width={10} height={6} />
                        </Animated.View>
                    )}
                </View>
            </TouchableOpacity>

            {/* Activities List - Shows when expanded */}
            {isExpanded && chapterActivities.length > 0 && (
                <ActivitiesList
                    activities={chapterActivities}
                    initiallyExpanded={true}
                    showToggleButton={false}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#D5DDE2', // Gray 200
        overflow: 'hidden',
    },
    content: {
        padding: 12,
        gap: 12,
    },
    heroContainer: {
        height: 145,
        width: '100%',
        borderRadius: 8,
        overflow: 'hidden',
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    gradient: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        padding: 16,
    },
    heroContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    heroTextContainer: {
        gap: 4,
    },
    chapterName: {
        fontFamily: 'InstrumentSans_700Bold',
        fontSize: 14,
        color: '#FFFFFF',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    locationText: {
        fontFamily: 'InstrumentSans_400Regular',
        fontSize: 10,
        color: '#FFFFFF',
    },
    heartButton: {
        position: 'absolute',
        top: 16,
        right: 16,
    },
    badgesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4, // Design might imply slightly different padding for "pill" look
        borderRadius: 999, // Pill shape
        // Design shows "Badge with icon" component. Usually has background?
        // Figma code says "type='pill'". 
        // Visuals show white background? No, container is white.
        // It might be outlined or light gray bg.
        // Let's assume light gray background based on generic badge patterns or transparent with border?
        // Design code doesn't explicitly show badge styles in the snippet, just <badge>. 
        // But the badges usually have a border or background.
        // I will add a border '#E3E8EF' or similar.
        borderWidth: 1,
        borderColor: '#D5DDE2', // Match container border?
        gap: 6,
    },
    badgeActive: {
        backgroundColor: '#CBD5E1',
        borderColor: '#CBD5E1',
        borderWidth: 1, // Keep same sizing
    },
    badgeText: {
        fontFamily: 'InstrumentSans_500Medium',
        fontSize: 12,
        color: '#1D2939', // Gray 900
    },
    badgeTextActive: {
        color: '#FFFFFF',
    },
    description: {
        fontFamily: 'InstrumentSans_400Regular',
        fontSize: 14,
        color: '#859BAB', // Gray 500
        lineHeight: 20,
    },
    footer: {
        borderTopWidth: 1,
        borderTopColor: '#D5DDE2',
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF', // Ensure bg is white
    },
    footerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    footerText: {
        fontFamily: 'InstrumentSans_600SemiBold',
        fontSize: 14,
        color: '#22292F',
    },
});
