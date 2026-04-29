import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';
import { Chapter } from '../services/DataContext';
import apiService from '../services/api';

// Icons
const locationPinSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 5C10 8.5 6 11.5 6 11.5C6 11.5 2 8.5 2 5C2 3.93913 2.42143 2.92172 3.17157 2.17157C3.92172 1.42143 4.93913 1 6 1C7.06087 1 8.07828 1.42143 8.82843 2.17157C9.57857 2.92172 10 3.93913 10 5Z" stroke="#98A2B3" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z" stroke="#98A2B3" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const usersIconSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.5 10.5V9.5C8.5 8.96957 8.28929 8.46086 7.91421 8.08579C7.53914 7.71071 7.03043 7.5 6.5 7.5H3.5C2.96957 7.5 2.46957 7.71071 2.08579 8.08579C1.71071 8.46086 1.5 8.96957 1.5 9.5V10.5" stroke="white" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 5.5C6.10457 5.5 7 4.60457 7 3.5C7 2.39543 6.10457 1.5 5 1.5C3.89543 1.5 3 2.39543 3 3.5C3 4.60457 3.89543 5.5 5 5.5Z" stroke="white" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const heartSmallSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.42 2.31001C10.08 1.97001 9.62 1.78001 9.15 1.78001C8.68 1.78001 8.22 1.97001 7.88 2.31001L7.545 2.64501L7.21 2.31001C6.54 1.64001 5.43 1.64001 4.76 2.31001C4.09 2.98001 4.09 4.09001 4.76 4.76001L5.095 5.09501L7.545 7.54501L9.995 5.09501L10.33 4.76001C10.66 4.43001 10.85 3.97001 10.85 3.50001C10.85 3.03001 10.66 2.64001 10.42 2.31001Z" stroke="#344054" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const calendarSmallSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.5 2H2.5C1.94772 2 1.5 2.44772 1.5 3V10.5C1.5 11.0523 1.94772 11.5 2.5 11.5H9.5C10.0523 11.5 10.5 11.0523 10.5 10.5V3C10.5 2.44772 10.0523 2 9.5 2Z" stroke="#B54708" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 1V3" stroke="#B54708" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 1V3" stroke="#B54708" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.5 5H10.5" stroke="#B54708" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const trophySmallSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 1H8M4 1C3.44772 1 3 1.44772 3 2V4.5C3 6.15685 4.34315 7.5 6 7.5C7.65685 7.5 9 6.15685 9 4.5V2C9 1.44772 8.55228 1 8 1M4 1V3M8 1V3M6 7.5V11M4 11H8M1.5 3H3M10.5 3H9" stroke="#027A48" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const getHeartIconSvg = (filled: boolean, primaryColor: string) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="${filled ? primaryColor : 'none'}" xmlns="http://www.w3.org/2000/svg"><path d="M12.62 20.81C12.28 20.93 11.72 20.93 11.38 20.81C8.48 19.82 2 15.69 2 8.69001C2 5.60001 4.49 3.10001 7.56 3.10001C9.38 3.10001 10.99 3.98001 12 5.34001C13.01 3.98001 14.63 3.10001 16.44 3.10001C19.51 3.10001 22 5.60001 22 8.69001C22 15.69 15.52 19.82 12.62 20.81Z" stroke="${filled ? primaryColor : '#98A2B3'}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;


interface GridChapterCardProps {
    chapter: Chapter;
    onPress: () => void;
}

export default function GridChapterCard({ chapter, onPress }: GridChapterCardProps) {
    const { t } = useLocalization();
    const { primaryColor } = useTheme();
    const [isLiked, setIsLiked] = useState(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;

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
        setIsLiked(newLikedState);

        // Optimistic update
        const response = await apiService.likeChapter(chapter.id, newLikedState);

        if (!response.success) {
            setIsLiked(!newLikedState);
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

    const formatCount = (count: number | undefined) => {
        if (!count) return '0';
        if (count >= 1000) return (count / 1000).toFixed(1) + 'K';
        return count.toString();
    };

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.9}
            onPress={onPress}
        >
            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <Text style={styles.name} numberOfLines={1}>
                        {chapter.chapterName}
                    </Text>
                    <View style={styles.locationRow}>
                        <SvgXml xml={locationPinSvg} width={12} height={12} />
                        <Text style={styles.locationText} numberOfLines={1}>
                            {chapter.location || (chapter.city ? `${chapter.city}, ${chapter.country || ''}` : '') || 'Unknown Location'}
                        </Text>
                    </View>
                </View>
                <TouchableOpacity onPress={handleHeartPress} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                        <SvgXml xml={getHeartIconSvg(isLiked, primaryColor)} width={20} height={20} />
                    </Animated.View>
                </TouchableOpacity>
            </View>

            <View style={styles.badgesGrid}>
                {/* Members Badge */}
                <View style={[styles.badge, styles.badgeBlue, { backgroundColor: primaryColor }]}>
                    <SvgXml xml={usersIconSvg} width={12} height={12} />
                    <Text style={[styles.badgeText, styles.textWhite]}>
                        {formatCount(chapter.teamMemberCount || chapter.memberCount)}
                    </Text>
                </View>

                {/* Followers Badge */}
                <View style={[styles.badge, styles.badgeGray]}>
                    <SvgXml xml={heartSmallSvg} width={12} height={12} />
                    <Text style={[styles.badgeText, styles.textGray]}>
                        {formatCount(chapter.followerCount)}
                    </Text>
                </View>

                {/* Events Badge */}
                <View style={[styles.badge, styles.badgeYellow]}>
                    <SvgXml xml={calendarSmallSvg} width={12} height={12} />
                    <Text style={[styles.badgeText, styles.textOrange]}>
                        {formatCount(chapter.eventCount)}
                    </Text>
                </View>

                {/* Matches Badge */}
                <View style={[styles.badge, styles.badgeGreen]}>
                    <SvgXml xml={trophySmallSvg} width={12} height={12} />
                    <Text style={[styles.badgeText, styles.textGreen]}>
                        {formatCount(chapter.matchCount)}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: '#EAECF0',
        height: 156, // Fixed height from design approx
        justifyContent: 'space-between',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    titleContainer: {
        flex: 1,
        marginRight: 8,
    },
    name: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#101828',
        marginBottom: 4,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    locationText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#667085',
    },
    badgesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 16,
        gap: 4,
        // minWidth removed to hug content
        height: 24,
    },
    badgeText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    // Badge Variants
    badgeBlue: {
        backgroundColor: '#CBD5E1',
    },
    badgeGray: {
        backgroundColor: '#F2F4F7',
    },
    badgeYellow: {
        backgroundColor: '#FEF0C7',
    },
    badgeGreen: {
        backgroundColor: '#ECFDF3',
    },
    // Text Colors
    textWhite: {
        color: '#FFFFFF',
    },
    textGray: {
        color: '#344054',
    },
    textOrange: {
        color: '#B54708',
    },
    textGreen: {
        color: '#027A48',
    },
});
