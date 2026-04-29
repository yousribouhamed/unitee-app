import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Host, Button } from '@expo/ui/swift-ui';
import { frame, clipShape } from '@expo/ui/swift-ui/modifiers';
import { Event, useData } from '../services/DataContext';
import { useTheme } from '../theme/ThemeContext';
import EventFeedCard, { FeedEventCardData } from './EventFeedCard';

type DayMark = 'match' | 'general';

const isDateOnly = (value?: string) => Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));

const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

function toLocalDateKey(date: Date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getEventDateKey(event: Event) {
    const raw = event.startDate;
    if (!raw) return null;
    if (isDateOnly(raw)) return raw;

    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return null;
    return toLocalDateKey(parsed);
}

function isMatchEvent(event: Event) {
    const category = String((event as any).eventType || '').toLowerCase();
    return category.includes('match');
}

function formatEventTime(dateValue?: string) {
    if (!dateValue) return 'Time TBD';
    if (isDateOnly(dateValue)) return 'All day';
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return 'Time TBD';
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatEventDate(dateValue?: string) {
    const date = dateValue ? new Date(dateValue) : new Date();
    if (Number.isNaN(date.getTime())) {
        return { day: '--', month: '---' };
    }
    return {
        day: date.getDate().toString().padStart(2, '0'),
        month: date.toLocaleDateString('en-US', { month: 'short' }),
    };
}

function getCardImageSource(value?: string) {
    if (!value) {
        return require('../assets/event-community-meetup.png');
    }
    if (value.startsWith('http://') || value.startsWith('https://')) {
        return { uri: value };
    }
    const portalBase = process.env.EXPO_PUBLIC_PORTAL_URL || process.env.REACT_APP_PORTAL_URL || '';
    const root = portalBase.replace(/\/api\/?$/, '');
    return root ? { uri: `${root}${value.startsWith('/') ? '' : '/'}${value}` } : require('../assets/event-community-meetup.png');
}

function getAbsoluteImageUrl(value?: string) {
    if (!value) return undefined;
    if (value.startsWith('http://') || value.startsWith('https://')) return value;
    const portalBase = process.env.EXPO_PUBLIC_PORTAL_URL || process.env.REACT_APP_PORTAL_URL || '';
    const root = portalBase.replace(/\/api\/?$/, '');
    return root ? `${root}${value.startsWith('/') ? '' : '/'}${value}` : undefined;
}

function splitMatchTeams(title?: string) {
    const normalized = (title || '').replace(/\s+/g, ' ').trim();
    const matchSplit = normalized.split(/\s+vs\.?\s+/i);
    if (matchSplit.length >= 2) {
        return {
            team1Name: matchSplit[0].trim(),
            team2Name: matchSplit.slice(1).join(' vs ').trim(),
        };
    }
    return { team1Name: 'Team A', team2Name: 'Team B' };
}

export default function CalendarView() {
    const { events, isLoadingEvents, fetchEvents } = useData();
    const { primaryColor, invertColor } = useTheme();

    const today = useMemo(() => new Date(), []);
    const [currentDate, setCurrentDate] = useState(
        new Date(today.getFullYear(), today.getMonth(), 1),
    );
    const [selectedDate, setSelectedDate] = useState(today.getDate());

    useEffect(() => {
        if (events.length === 0) {
            void fetchEvents();
        }
    }, [events.length, fetchEvents]);

    useEffect(() => {
        setSelectedDate((previous) => Math.min(previous, getDaysInMonth(currentDate)));
    }, [currentDate]);

    const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);

    const days: Array<number | null> = [];
    for (let i = 0; i < firstDay; i += 1) {
        days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i += 1) {
        days.push(i);
    }

    const markedDates = useMemo(() => {
        const marks: Record<number, DayMark> = {};
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth() + 1;

        events.forEach((event) => {
            const key = getEventDateKey(event);
            if (!key) return;

            const [keyYear, keyMonth, keyDay] = key.split('-').map(Number);
            if (keyYear !== year || keyMonth !== month) return;

            const eventDay = keyDay;
            if (!eventDay || eventDay < 1 || eventDay > daysInMonth) return;

            const mark: DayMark = isMatchEvent(event) ? 'match' : 'general';
            if (!marks[eventDay] || mark === 'match') {
                marks[eventDay] = mark;
            }
        });

        return marks;
    }, [currentDate, daysInMonth, events]);

    const selectedDateKey = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }, [currentDate, selectedDate]);

    const selectedDayEvents = useMemo(() => {
        return events
            .filter((event) => getEventDateKey(event) === selectedDateKey)
            .sort((a, b) => {
                const aTime = new Date(a.startDate || '').getTime();
                const bTime = new Date(b.startDate || '').getTime();
                const safeA = Number.isNaN(aTime) ? 0 : aTime;
                const safeB = Number.isNaN(bTime) ? 0 : bTime;
                return safeA - safeB;
            });
    }, [events, selectedDateKey]);

    const selectedDayFeedEvents = useMemo<FeedEventCardData[]>(() => {
        const now = new Date();
        return selectedDayEvents.map((event) => {
            const eventDate = new Date(event.startDate);
            const isPast = !Number.isNaN(eventDate.getTime()) && eventDate < now;
            const dateParts = formatEventDate(event.startDate);
            const isMatch = isMatchEvent(event);
            const teams = splitMatchTeams(event.title);

            return {
                id: event.id,
                type: isMatch ? 'vs' : 'image',
                chapter: event.chapter || 'Chapter',
                league: event.league,
                status: isPast ? 'Booked' : 'Upcoming',
                statusType: isPast ? 'booked' : 'upcoming',
                image: getCardImageSource(event.image),
                day: dateParts.day,
                month: dateParts.month,
                title: event.title || 'Untitled event',
                time: formatEventTime(event.startDate),
                location: event.location || 'Location TBD',
                startDateISO: event.startDate,
                description: event.description,
                attendees: event.attendees,
                isAttending: Boolean(event.isAttending),
                maxSignups: event.maxSignups,
                team1Name: event.teamA || teams.team1Name,
                team1Logo: getAbsoluteImageUrl(event.teamALogo),
                team2Name: event.teamB || teams.team2Name,
                team2Logo: getAbsoluteImageUrl(event.teamBLogo),
            };
        });
    }, [selectedDayEvents]);

    const selectedDateLabel = useMemo(() => {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDate);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }, [currentDate, selectedDate]);

    const handlePreviousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const getDayStyle = (day: number | null) => {
        if (day === null) return [styles.dayCell, styles.emptyDay];

        const mark = markedDates[day];
        const isSelected = day === selectedDate;

        if (mark === 'general') {
            return [styles.dayCell, styles.eventDayNoStroke, { backgroundColor: primaryColor }, isSelected && styles.selectedEventDay];
        }
        if (mark === 'match') {
            return [styles.dayCell, styles.eventDayNoStroke, { backgroundColor: invertColor }, isSelected && styles.selectedEventDay];
        }
        if (isSelected) {
            return [styles.dayCell, styles.selectedDay, { borderColor: primaryColor }];
        }
        return [styles.dayCell, styles.regularDay];
    };

    const getDayTextStyle = (day: number | null) => {
        if (day === null) return styles.emptyDayText;
        const mark = markedDates[day];
        if (mark === 'general' || mark === 'match') return styles.eventDayText;
        return [styles.regularDayText, { color: primaryColor }];
    };

    const isToday = (day: number | null) => {
        if (day === null) return false;
        return (
            day === today.getDate() &&
            currentDate.getMonth() === today.getMonth() &&
            currentDate.getFullYear() === today.getFullYear()
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.calendarCard}>
                <View style={styles.monthHeader}>
                    <Host style={styles.swiftNavHost}>
                        <Button
                            variant="glass"
                            systemImage="chevron.left"
                            modifiers={[frame({ width: 34, height: 34 }), clipShape('circle')]}
                            onPress={handlePreviousMonth}
                        />
                    </Host>

                    <Text style={styles.monthText}>{monthName}</Text>

                    <Host style={styles.swiftNavHost}>
                        <Button
                            variant="glass"
                            systemImage="chevron.right"
                            modifiers={[frame({ width: 34, height: 34 }), clipShape('circle')]}
                            onPress={handleNextMonth}
                        />
                    </Host>
                </View>

                <View style={styles.legend}>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: invertColor }]} />
                        <Text style={styles.legendText}>Match</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: primaryColor }]} />
                        <Text style={styles.legendText}>General Event</Text>
                    </View>
                </View>

                <View style={styles.calendarGrid}>
                    {days.map((day, index) => (
                        <View key={`${day ?? 'empty'}-${index}`} style={styles.dayCellWrapper}>
                            <TouchableOpacity
                                style={getDayStyle(day)}
                                onPress={() => day !== null && setSelectedDate(day)}
                                activeOpacity={day !== null ? 0.7 : 1}
                                disabled={day === null}
                            >
                                {day !== null && <Text style={getDayTextStyle(day)}>{day}</Text>}
                            </TouchableOpacity>

                            {isToday(day) && <View style={[styles.todayIndicator, { backgroundColor: primaryColor }]} />}
                        </View>
                    ))}
                </View>
            </View>

            <View style={styles.eventsSection}>
                <Text style={styles.eventsTitle}>Events on {selectedDateLabel}</Text>

                {isLoadingEvents && selectedDayEvents.length === 0 ? (
                    <Text style={styles.emptyEventsText}>Loading events...</Text>
                ) : selectedDayEvents.length === 0 ? (
                    <Text style={styles.emptyEventsText}>No events on this day</Text>
                ) : (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.horizontalCardsContent}
                    >
                        {selectedDayFeedEvents.map((event) => (
                            <View key={event.id} style={styles.horizontalCardItem}>
                                <EventFeedCard
                                    event={event}
                                    primaryColor={primaryColor}
                                />
                            </View>
                        ))}
                    </ScrollView>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    calendarCard: {
        backgroundColor: '#ECEFF2',
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
        gap: 16,
    },

    monthHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    navButton: {
        width: 34,
        height: 34,
        borderRadius: 9999,
        backgroundColor: '#B0BFC9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    swiftNavHost: {
        width: 34,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
    },
    monthText: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000000',
    },

    legend: {
        flexDirection: 'row',
        gap: 24,
        justifyContent: 'center',
    },
    legendItem: {
        flexDirection: 'row',
        gap: 4,
        alignItems: 'center',
    },
    legendDot: {
        width: 20,
        height: 11,
        borderRadius: 9999,
        backgroundColor: '#CBD5E1',
    },
    legendText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#000000',
    },

    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
    },
    dayCellWrapper: {
        width: '12.5%',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    dayCell: {
        width: 36,
        height: 36,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyDay: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
    },
    emptyDayText: {
        fontSize: 16,
        fontWeight: '500',
        color: 'transparent',
    },
    regularDay: {
        backgroundColor: '#FFFFFF',
    },
    selectedDay: {
        backgroundColor: '#FFFFFF',
    },
    selectedEventDay: {
        borderColor: '#FFFFFF',
    },
    eventDayNoStroke: {
        borderWidth: 0,
    },
    regularDayText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#22292F',
    },
    eventDayText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#FFFFFF',
    },

    todayIndicator: {
        position: 'absolute',
        bottom: -6,
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#CBD5E1',
    },

    eventsSection: {
        paddingHorizontal: 0,
        gap: 12,
    },
    eventsTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000000',
        marginBottom: 8,
    },
    emptyEventsText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#859BAB',
    },
    horizontalCardsContent: {
        paddingRight: 4,
    },
    horizontalCardItem: {
        width: 324,
        marginRight: 12,
    },
});
