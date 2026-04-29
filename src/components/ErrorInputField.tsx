import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TextInputProps,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface ErrorInputFieldProps extends TextInputProps {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    error?: string;
    isRequired?: boolean;
    showPasswordToggle?: boolean;
    isPasswordVisible?: boolean;
    onPasswordToggle?: () => void;
}

export default function ErrorInputField({
    label,
    value,
    onChangeText,
    error,
    isRequired = false,
    showPasswordToggle = false,
    isPasswordVisible = false,
    onPasswordToggle,
    secureTextEntry,
    ...restProps
}: ErrorInputFieldProps) {
    const [isFocused, setIsFocused] = useState(false);
    const { primaryColor } = useTheme();

    const hasError = !!error;

    return (
        <View style={styles.container}>
            {/* Label with required asterisk */}
            <View style={styles.labelRow}>
                <Text style={styles.label}>{label}</Text>
                {isRequired && <Text style={styles.asterisk}>*</Text>}
            </View>

            {/* Input Box */}
            <View
                style={[
                    styles.inputBox,
                    isFocused && !hasError && styles.inputBoxFocused,
                    isFocused && !hasError && { borderColor: primaryColor },
                    hasError && styles.inputBoxError,
                ]}
            >
                <TextInput
                    style={styles.inputText}
                    value={value}
                    onChangeText={onChangeText}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    secureTextEntry={secureTextEntry && !isPasswordVisible}
                    placeholderTextColor="#859BAB"
                    {...restProps}
                />

                {/* Password Toggle Icon */}
                {showPasswordToggle && (
                    <TouchableOpacity
                        onPress={onPasswordToggle}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons
                            name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                            size={16}
                            color="#859BAB"
                        />
                    </TouchableOpacity>
                )}
            </View>

            {/* Error Message */}
            {hasError && (
                <View style={styles.errorMessageContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 8,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    label: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        lineHeight: 22,
    },
    asterisk: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FF3B30',
    },
    inputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        height: 44,
        paddingHorizontal: 12,
        gap: 8,
    },
    inputBoxFocused: {
        borderColor: '#D5DDE2',
        backgroundColor: '#FFFFFF',
    },
    inputBoxError: {
        borderColor: '#F43F42',
        backgroundColor: '#F9FAFB',
    },
    inputText: {
        flex: 1,
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#000000',
        height: '100%',
    },
    errorMessageContainer: {
        backgroundColor: '#FFE1E1',
        borderRadius: 4,
        paddingHorizontal: 8,
        paddingVertical: 8,
    },
    errorText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#F43F42',
        lineHeight: 18,
    },
});
