import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalization } from '../localization/LocalizationContext';

interface EventDateBadgeProps {
    day: string;
    month: string;
    primaryColor: string;
}

export default function EventDateBadge({ day, month, primaryColor }: EventDateBadgeProps) {
    const { t } = useLocalization();

    return (
        <View style={[styles.container, { borderColor: primaryColor }]}>
            <View style={[styles.header, { backgroundColor: primaryColor }]}>
                <Text style={styles.monthText}>{t(month).toUpperCase()}</Text>
            </View>
            <View style={styles.body}>
                <Text style={[styles.dayText, { color: primaryColor }]}>{day}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: 38,
        height: 42,
        borderRadius: 8,
        borderWidth: 1,
        overflow: 'hidden',
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    header: {
        width: '100%',
        height: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    monthText: {
        fontSize: 10, // Approx 8px in Figma (scaled slightly for readabilty if needed, or stick to 8)
        // Figma said 8px, usually 10px is min legible on mobile. Let's try 9 or 10.
        // Figma: text-[8px] font-['SF_Pro_Text:Bold']
        fontSize: 9,
        fontFamily: 'InstrumentSans_700Bold',
        color: 'rgba(255,255,255,0.9)',
        textTransform: 'uppercase',
        lineHeight: 12,
    },
    body: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 2, // Fine tune alignment
    },
    dayText: {
        // Figma: text-[16px] font-['SF_Pro_Text:Medium']
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold', // Using SemiBold for better visibility
        lineHeight: 24,
    },
});
