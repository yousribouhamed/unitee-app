import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface CalendarEvent {
    date: number;
    hasEvent: boolean;
    eventType: 'match' | 'general' | 'none';
}

export default function CalendarView() {
    const [currentDate, setCurrentDate] = useState(new Date(2025, 6, 1)); // July 2025
    const [selectedDate, setSelectedDate] = useState(4); // 4th is selected
    const [todayDate] = useState(23); // 23rd is today
    const [markedDates, setMarkedDates] = useState<{
        [key: number]: 'match' | 'general';
    }>({
        4: 'match',
        11: 'match',
        15: 'match',
        23: 'match',
        28: 'general',
    });

    const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const days = [];
    for (let i = 0; i < firstDay; i++) {
        days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
        days.push(i);
    }

    const handlePreviousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    };

    const getDayStyle = (day: number | null) => {
        if (day === null) return [styles.dayCell, styles.emptyDay];
        if (day === selectedDate) {
            if (markedDates[day] === 'match') {
                return [styles.dayCell, styles.selectedMatchDay];
            }
            return [styles.dayCell, styles.selectedDay];
        }
        if (markedDates[day] === 'match') {
            return [styles.dayCell, styles.matchDay];
        }
        if (markedDates[day] === 'general') {
            return [styles.dayCell, styles.generalEventDay];
        }
        return [styles.dayCell, styles.regularDay];
    };

    const getDayTextStyle = (day: number | null) => {
        if (day === null) return styles.emptyDayText;
        if (day === selectedDate) {
            return styles.selectedDayText;
        }
        if (markedDates[day] === 'match') {
            if (day === 7 || day === 8 || day === 9 || day === 26 || day === 29 || day === 30) {
                return styles.darkDayText;
            }
            return styles.regularDayText;
        }
        if (markedDates[day] === 'general') {
            return styles.regularDayText;
        }
        return styles.regularDayText;
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Calendar Card */}
            <View style={styles.calendarCard}>
                {/* Month Navigation */}
                <View style={styles.monthHeader}>
                    <TouchableOpacity
                        style={styles.navButton}
                        onPress={handlePreviousMonth}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={16} color="#B0BFC9" />
                    </TouchableOpacity>

                    <Text style={styles.monthText}>{monthName}</Text>

                    <TouchableOpacity
                        style={styles.navButton}
                        onPress={handleNextMonth}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-forward" size={16} color="#B0BFC9" />
                    </TouchableOpacity>
                </View>

                {/* Legend */}
                <View style={styles.legend}>
                    <View style={styles.legendItem}>
                        <View style={styles.legendDot} />
                        <Text style={styles.legendText}>Match</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, styles.legendDotGeneral]} />
                        <Text style={styles.legendText}>General Event</Text>
                    </View>
                </View>

                {/* Calendar Grid */}
                <View style={styles.calendarGrid}>
                    {days.map((day, index) => (
                        <View key={index} style={styles.dayCellWrapper}>
                            <TouchableOpacity
                                style={getDayStyle(day)}
                                onPress={() => day !== null && setSelectedDate(day)}
                                activeOpacity={day !== null ? 0.7 : 1}
                                disabled={day === null}
                            >
                                {day !== null && (
                                    <Text style={getDayTextStyle(day)}>{day}</Text>
                                )}
                            </TouchableOpacity>

                            {/* Today indicator dot */}
                            {day === todayDate && (
                                <View style={styles.todayIndicator} />
                            )}
                        </View>
                    ))}
                </View>
            </View>

            {/* Events List */}
            <View style={styles.eventsSection}>
                <Text style={styles.eventsTitle}>Events on {monthName.split(' ')[0]} {selectedDate}, 2025</Text>

                {/* Sample Event Cards */}
                <View style={styles.eventCard}>
                    <View style={styles.dateBox}>
                        <Text style={styles.dateNumber}>{selectedDate}</Text>
                        <Text style={styles.dateMonth}>{monthName.split(' ')[0]}</Text>
                    </View>
                    <View style={styles.eventDetails}>
                        <Text style={styles.eventTitle}>Al Nassr vs Al Hilal - Derby Match</Text>
                        <View style={styles.eventMeta}>
                            <Ionicons name="time" size={16} color="#859BAB" />
                            <Text style={styles.eventTime}>8:30 PM (+1 GMT)</Text>
                        </View>
                        <View style={styles.eventMeta}>
                            <Ionicons name="location" size={16} color="#859BAB" />
                            <Text style={styles.eventLocation}>Kingdom Arena, Riyadh</Text>
                        </View>
                        <View style={styles.eventMeta}>
                            <Ionicons name="ticket" size={16} color="#859BAB" />
                            <Text style={styles.eventTickets}>15/500 Tickets available</Text>
                        </View>
                    </View>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    /* ── Calendar Card ── */
    calendarCard: {
        backgroundColor: '#ECEFF2',
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
        gap: 16,
    },

    /* ── Month Header ── */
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
    monthText: {
        fontSize: 24,
        fontWeight: '600',
        color: '#000000',
    },

    /* ── Legend ── */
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
        backgroundColor: '#3F52FF',
    },
    legendDotGeneral: {
        backgroundColor: '#131953',
    },
    legendText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#000000',
    },

    /* ── Calendar Grid ── */
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 14.6,
        justifyContent: 'space-between',
    },
    dayCellWrapper: {
        width: '14%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    dayCell: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyDay: {
        backgroundColor: 'transparent',
    },
    emptyDayText: {
        fontSize: 16,
        fontWeight: '500',
        color: 'transparent',
    },
    regularDay: {
        backgroundColor: '#BED7FF',
    },
    selectedDay: {
        backgroundColor: '#3F52FF',
    },
    selectedMatchDay: {
        backgroundColor: '#3F52FF',
    },
    matchDay: {
        backgroundColor: '#131953',
    },
    generalEventDay: {
        backgroundColor: '#BED7FF',
    },
    regularDayText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#6E93FF',
    },
    selectedDayText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#FFFFFF',
    },
    darkDayText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#DBEAFF',
    },

    /* ── Today Indicator ── */
    todayIndicator: {
        position: 'absolute',
        bottom: -8,
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#3F52FF',
    },

    /* ── Events Section ── */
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

    /* ── Event Card ── */
    eventCard: {
        flexDirection: 'row',
        gap: 12,
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        padding: 12,
        marginBottom: 12,
    },
    dateBox: {
        backgroundColor: '#BED7FF',
        borderRadius: 8,
        padding: 8,
        width: 50,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    dateNumber: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000000',
    },
    dateMonth: {
        fontSize: 14,
        fontWeight: '600',
        color: '#3F52FF',
    },

    eventDetails: {
        flex: 1,
        gap: 4,
    },
    eventTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000000',
        marginBottom: 4,
    },
    eventMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    eventTime: {
        fontSize: 14,
        fontWeight: '500',
        color: '#859BAB',
    },
    eventLocation: {
        fontSize: 12,
        fontWeight: '500',
        color: '#859BAB',
    },
    eventTickets: {
        fontSize: 12,
        fontWeight: '500',
        color: '#859BAB',
    },
});
