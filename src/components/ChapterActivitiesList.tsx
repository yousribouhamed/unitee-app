import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    LayoutAnimation,
    Platform,
    UIManager,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Calendar-days icon (16x16) for events
const calendarDaysIconSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.6667 2.66667H3.33333C2.59695 2.66667 2 3.26362 2 4V13.3333C2 14.0697 2.59695 14.6667 3.33333 14.6667H12.6667C13.403 14.6667 14 14.0697 14 13.3333V4C14 3.26362 13.403 2.66667 12.6667 2.66667Z" stroke="#B45309" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.6667 1.33333V4" stroke="#B45309" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.33333 1.33333V4" stroke="#B45309" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 6.66667H14" stroke="#B45309" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Trophy icon (16x16) for matches
const trophySmallIconSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.66667 6C4.66667 6 3.33333 6 2 4.66667C2 4.66667 2 2 4 2" stroke="#15803D" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.3333 6C11.3333 6 12.6667 6 14 4.66667C14 4.66667 14 2 12 2" stroke="#15803D" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.33333 14H10.6667" stroke="#15803D" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11.3333V14" stroke="#15803D" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.3333 2H4.66667V7.33333C4.66667 8.21739 5.01786 9.06524 5.64298 9.69036C6.2681 10.3155 7.11595 10.6667 8 10.6667C8.88406 10.6667 9.7319 10.3155 10.357 9.69036C10.9821 9.06524 11.3333 8.21739 11.3333 7.33333V2Z" stroke="#15803D" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Chevron-down icon
const chevronDownSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

interface Activity {
    id?: string;
    title?: string;
    event_date?: string;
    start_date?: string;
    startDate?: string;
    location?: string;
    event_category?: string;
    chapter?: string;
    chapter_name?: string;
    description?: string;
    image?: any;
    time?: string;
    teamA?: string;
    teamB?: string;
    team1Name?: string;
    team2Name?: string;
    teamALogo?: string;
    teamBLogo?: string;
    team1Logo?: string;
    team2Logo?: string;
    league?: string;
    attendees?: number;
    maxSignups?: number;
    isAttending?: boolean;
}

interface ChapterActivitiesListProps {
    activities: Activity[];
    onActivityPress?: (activity: Activity) => void;
    showToggleButton?: boolean;
    initiallyExpanded?: boolean;
}

function formatActivityDate(activity: Activity): string {
    const raw = activity.event_date || activity.start_date || activity.startDate || '';
    if (!raw) return '';
    try {
        const d = new Date(raw);
        if (Number.isNaN(d.getTime())) return raw;
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
        return raw;
    }
}

function isMatch(activity: Activity): boolean {
    return String(activity.event_category || '').toLowerCase() === 'match';
}

export default function ChapterActivitiesList({
    activities,
    onActivityPress,
    showToggleButton = true,
    initiallyExpanded = false,
}: ChapterActivitiesListProps) {
    const [expanded, setExpanded] = useState(initiallyExpanded);
    const { t } = useLocalization();
    const { primaryColor } = useTheme();

    const toggleExpanded = useCallback(() => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpanded(prev => !prev);
    }, []);

    if (activities.length === 0) return null;

    const chevronUp = chevronDownSvg.replace('currentColor', primaryColor);
    const chevronDown = chevronDownSvg.replace('currentColor', primaryColor);

    const shouldShowList = showToggleButton ? expanded : true;

    return (
        <View style={actStyles.container}>
            {showToggleButton && (
                <TouchableOpacity
                    style={actStyles.toggleButton}
                    activeOpacity={0.7}
                    onPress={toggleExpanded}
                >
                    <Text style={[actStyles.toggleText, { color: primaryColor }]}>
                        {expanded
                            ? t('Hide Activities')
                            : `${t('Show')} ${activities.length} ${t('Activities')}`}
                    </Text>
                    <View style={[actStyles.chevronWrap, expanded && actStyles.chevronFlipped]}>
                        <SvgXml
                            xml={expanded ? chevronUp : chevronDown}
                            width={20}
                            height={20}
                        />
                    </View>
                </TouchableOpacity>
            )}

            {/* Activity cards */}
            {shouldShowList && (
                <View style={actStyles.listContainer}>
                    {activities.map((activity, index) => {
                        const match = isMatch(activity);
                        const dateStr = formatActivityDate(activity);

                        return (
                            <TouchableOpacity
                                key={activity.id || `activity-${index}`}
                                activeOpacity={0.7}
                                onPress={() => onActivityPress?.(activity)}
                            >
                                <LinearGradient
                                    colors={['#faf5ff', '#eff6ff']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={actStyles.card}
                                >
                                    <View style={actStyles.cardLeft}>
                                        {/* Icon container */}
                                        <View
                                            style={[
                                                actStyles.iconBox,
                                                { backgroundColor: match ? '#dbfde7' : '#fef9c2' },
                                            ]}
                                        >
                                            <SvgXml
                                                xml={match ? trophySmallIconSvg : calendarDaysIconSvg}
                                                width={16}
                                                height={16}
                                            />
                                        </View>
                                        {/* Title + date */}
                                        <View style={actStyles.textColumn}>
                                            <Text style={actStyles.cardTitle} numberOfLines={1}>
                                                {activity.title || t('Untitled')}
                                            </Text>
                                            {dateStr ? (
                                                <Text style={actStyles.cardDate}>{dateStr}</Text>
                                            ) : null}
                                        </View>
                                    </View>
                                    {/* Badge */}
                                    <View
                                        style={[
                                            actStyles.badge,
                                            match ? actStyles.badgeMatch : actStyles.badgeEvent,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                actStyles.badgeText,
                                                match ? actStyles.badgeTextMatch : actStyles.badgeTextEvent,
                                            ]}
                                        >
                                            {match ? t('Match') : t('Event')}
                                        </Text>
                                    </View>
                                </LinearGradient>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            )}
        </View>
    );
}

const actStyles = StyleSheet.create({
    container: {
        gap: 8,
    },
    toggleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 9,
        paddingHorizontal: 12,
        borderTopWidth: 1,
        borderTopColor: '#D5DDE2',
    },
    toggleText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        textAlign: 'center',
    },
    chevronWrap: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    chevronFlipped: {
        transform: [{ scaleY: -1 }],
    },
    listContainer: {
        gap: 8,
        paddingHorizontal: 12,
        paddingBottom: 12,
    },
    card: {
        height: 54.5,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 13,
        paddingVertical: 1,
    },
    cardLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
    },
    iconBox: {
        width: 32,
        height: 32,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textColumn: {
        flexDirection: 'column',
        gap: 2,
        flex: 1,
    },
    cardTitle: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#22292F',
    },
    cardDate: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#668091',
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 100,
        marginLeft: 8,
    },
    badgeEvent: {
        backgroundColor: '#FEF9C2',
    },
    badgeMatch: {
        backgroundColor: '#DBFDE7',
    },
    badgeText: {
        fontSize: 11,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    badgeTextEvent: {
        color: '#B45309',
    },
    badgeTextMatch: {
        color: '#15803D',
    },
});
