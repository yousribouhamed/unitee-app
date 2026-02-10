import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PasswordRequirementsProps {
    password: string;
    isVisible?: boolean;
}

interface Requirement {
    label: string;
    met: boolean;
}

export default function PasswordRequirements({ password, isVisible = true }: PasswordRequirementsProps) {
    if (!isVisible) {
        return null;
    }

    const requirements: Requirement[] = [
        {
            label: 'At least 8 characters',
            met: password.length >= 8,
        },
        {
            label: 'At least 1 number',
            met: /\d/.test(password),
        },
        {
            label: 'At least 1 lowercase letter',
            met: /[a-z]/.test(password),
        },
        {
            label: 'At least 1 uppercase letter',
            met: /[A-Z]/.test(password),
        },
    ];

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Enter a password. Must contain:</Text>

            <View style={styles.requirementsList}>
                {requirements.map((req, index) => (
                    <View key={index} style={styles.requirementItem}>
                        <Ionicons
                            name={req.met ? 'checkmark' : 'close'}
                            size={16}
                            color={req.met ? '#10A949' : '#668091'}
                            style={styles.requirementIcon}
                        />
                        <Text style={[styles.requirementText, req.met && styles.requirementTextMet]}>
                            {req.label}
                        </Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 12,
        marginVertical: 16,
    },
    title: {
        fontSize: 14,
        fontWeight: '500',
        color: '#000000',
        lineHeight: 22,
    },
    requirementsList: {
        gap: 8,
    },
    requirementItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    requirementIcon: {
        width: 16,
        height: 16,
    },
    requirementText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#668091',
        letterSpacing: -0.25,
        lineHeight: 20,
    },
    requirementTextMet: {
        color: '#10A949',
    },
});
