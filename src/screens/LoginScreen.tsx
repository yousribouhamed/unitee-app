import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalization } from '../localization/LocalizationContext';

export default function LoginScreen() {
    const { t } = useLocalization();
    return (
        <View style={styles.container}>
            <StatusBar style="auto" />
            <Text style={styles.title}>{t('Welcome Back!')}</Text>
            <Text style={styles.subtitle}>{t('Login functionality coming soon...')}</Text>

            <TouchableOpacity style={styles.button}>
                <Text style={styles.buttonText}>{t('Sign In')}</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_700Bold',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 30,
    },
    button: {
        backgroundColor: '#3F52FF',
        height: 44,
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
});
