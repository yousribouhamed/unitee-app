import React from 'react';
import { View, StyleSheet } from 'react-native';

interface PasswordStrengthMeterProps {
    password: string;
}

type StrengthLevel = 'weak' | 'medium' | 'strong';

export default function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
    const calculateStrength = (): { level: StrengthLevel; filledBars: number } => {
        // Check criteria
        const hasMinLength = password.length >= 8;
        const hasNumber = /\d/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasUpperCase = /[A-Z]/.test(password);

        // Count how many criteria are met
        const criteriaCount = [hasMinLength, hasNumber, hasLowerCase, hasUpperCase].filter(Boolean).length;

        if (criteriaCount <= 1) {
            return { level: 'weak', filledBars: 1 };
        } else if (criteriaCount <= 2) {
            return { level: 'medium', filledBars: 2 };
        } else {
            return { level: 'strong', filledBars: 3 };
        }
    };

    const getBarColor = (index: number, strength: StrengthLevel, filledBars: number): string => {
        if (index < filledBars) {
            if (strength === 'weak') {
                return '#EF4444'; // Red for weak
            } else if (strength === 'medium') {
                return '#F0B100'; // Orange/Yellow for medium
            } else {
                return '#10A949'; // Green for strong (success 600)
            }
        }
        return '#D5DDE2'; // Gray for unfilled
    };

    if (!password) {
        return null;
    }

    const { level, filledBars } = calculateStrength();

    return (
        <View style={styles.container}>
            {Array.from({ length: 3 }).map((_, index) => (
                <View
                    key={index}
                    style={[
                        styles.bar,
                        { backgroundColor: getBarColor(index, level, filledBars) },
                    ]}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        gap: 4,
        height: 4,
        borderRadius: 2,
    },
    bar: {
        flex: 1,
        height: 4,
        borderRadius: 2,
    },
});
