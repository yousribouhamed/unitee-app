import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

export default function LoginScreen() {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { t } = useLocalization();
    const { primaryColor } = useTheme();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSignIn = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
        });
    };

    return (
        <View style={styles.container}>
            <StatusBar style="auto" />
            <View style={styles.formWrap}>
                <Text style={styles.title}>{t('Welcome Back!')}</Text>
                <Text style={styles.subtitle}>{t('Sign in to continue')}</Text>

                <TextInput
                    style={styles.input}
                    placeholder={t('Email')}
                    placeholderTextColor="#8BA0B3"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />
                <TextInput
                    style={styles.input}
                    placeholder={t('Password')}
                    placeholderTextColor="#8BA0B3"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <TouchableOpacity
                    style={[styles.signInButton, { backgroundColor: primaryColor }]}
                    onPress={handleSignIn}
                    activeOpacity={0.8}
                >
                    <Text style={styles.signInButtonText}>{t('Sign In')}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    formWrap: {
        gap: 14,
    },
    title: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_700Bold',
        lineHeight: 30,
        color: '#111827',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        lineHeight: 24,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 10,
    },
    input: {
        height: 56,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 14,
        paddingHorizontal: 16,
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#111827',
        backgroundColor: '#FFFFFF',
    },
    signInButton: {
        height: 56,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
    },
    signInButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontFamily: 'InstrumentSans_700Bold',
    },
});
