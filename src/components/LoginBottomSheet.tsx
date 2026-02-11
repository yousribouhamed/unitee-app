import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { height } = Dimensions.get('window');

interface LoginBottomSheetProps {
    isVisible: boolean;
    onClose: () => void;
    onLogin: () => void;
    onSignUp: () => void;
    onPhoneSignIn?: () => void;
}

export default function LoginBottomSheet({
    isVisible,
    onClose,
    onLogin,
    onSignUp,
    onPhoneSignIn,
}: LoginBottomSheetProps) {
    const translateY = useRef(new Animated.Value(height)).current;
    const backdropOpacity = useRef(new Animated.Value(0)).current;
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isRendered, setIsRendered] = useState(isVisible);
    const [loginError, setLoginError] = useState('');

    const DEMO_EMAIL = 'test@test.com';
    const DEMO_PASSWORD = '1234';

    useEffect(() => {
        if (isVisible) {
            setIsRendered(true);
            Animated.parallel([
                Animated.spring(translateY, {
                    toValue: 0,
                    useNativeDriver: true,
                }),
                Animated.timing(backdropOpacity, {
                    toValue: 1,
                    duration: 280,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(translateY, {
                    toValue: height,
                    duration: 240,
                    useNativeDriver: true,
                }),
                Animated.timing(backdropOpacity, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start(() => {
                setIsRendered(false);
            });
        }
    }, [isVisible]);

    if (!isRendered) return null;

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.overlay}
            pointerEvents="box-none"
        >
            {/* Backdrop */}
            <Animated.View
                style={[styles.backdrop, { opacity: backdropOpacity }]}
            >
                <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />
            </Animated.View>

            {/* Bottom Sheet */}
            <Animated.View
                style={[styles.sheet, { transform: [{ translateY }] }]}
            >
                {/* ── Header: "Sign In" + Close ── */}
                <View style={styles.header}>
                    <View style={{ width: 34 }} />
                    <Text style={styles.headerTitle}>Sign In</Text>
                    <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                        <Ionicons name="close" size={16} color="#000" />
                    </TouchableOpacity>
                </View>

                {/* ── Apple Sign-In ── */}
                <TouchableOpacity style={styles.appleBtn} activeOpacity={0.7}>
                    <Ionicons name="logo-apple" size={24} color="#000" />
                    <Text style={styles.appleBtnText}>Apple</Text>
                </TouchableOpacity>

                {/* ── Divider ── */}
                <View style={styles.dividerRow}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>or sign in with email</Text>
                    <View style={styles.dividerLine} />
                </View>

                {/* ── Email Input ── */}
                <View style={styles.fieldGroup}>
                    <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Email Address</Text>
                        <View style={styles.inputBox}>
                            <TextInput
                                style={styles.inputText}
                                placeholder="you@example.com"
                                placeholderTextColor="#859bab"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>
                    </View>

                    {/* ── Password Input ── */}
                    <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Password</Text>
                        <View style={styles.inputBox}>
                            <TextInput
                                style={styles.inputText}
                                placeholder="Enter your password"
                                placeholderTextColor="#859bab"
                                value={password}
                                onChangeText={setPassword}
                                autoComplete="off"
                                textContentType="none"
                                importantForAutofill="no"
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons
                                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={18}
                                    color="#859bab"
                                />
                            </TouchableOpacity>
                        </View>
                        {!!loginError && (
                            <Text style={styles.errorText}>{loginError}</Text>
                        )}
                        <TouchableOpacity style={styles.forgotRow}>
                            <Text style={styles.forgotText}>Forget Password?</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ── Login Button ── */}
                <TouchableOpacity
                    style={styles.loginBtn}
                    activeOpacity={0.85}
                    onPress={() => {
                        const normalizedEmail = email.trim().toLowerCase();
                        if (
                            normalizedEmail === DEMO_EMAIL &&
                            password === DEMO_PASSWORD
                        ) {
                            setLoginError('');
                            onLogin();
                        } else {
                            setLoginError(
                                `Use ${DEMO_EMAIL} / ${DEMO_PASSWORD} to sign in.`
                            );
                        }
                    }}
                >
                    <Text style={styles.loginBtnText}>Login</Text>
                </TouchableOpacity>

                {/* ── Phone Sign In Button ── */}
                {onPhoneSignIn && (
                    <TouchableOpacity
                        style={styles.phoneSignInBtn}
                        activeOpacity={0.85}
                        onPress={onPhoneSignIn}
                    >
                        <Ionicons name="call" size={18} color="#3F52FF" style={{ marginRight: 8 }} />
                        <Text style={styles.phoneSignInBtnText}>Sign in with mobile number</Text>
                    </TouchableOpacity>
                )}

                {/* ── Footer ── */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>Don't have any account? </Text>
                    <TouchableOpacity onPress={onSignUp}>
                        <Text style={styles.footerLink}>Sign Up here</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </KeyboardAvoidingView>
    );
}

/* ─── Figma-exact styles (node 36:1883) ─── */
const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        zIndex: 1000,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },

    /* Sheet */
    sheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        paddingTop: 16,
        paddingHorizontal: 16,
        paddingBottom: 37,
    },

    /* Header */
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000000',
        textAlign: 'center',
    },
    closeBtn: {
        width: 34,
        height: 34,
        borderRadius: 9999,
        backgroundColor: '#ECEFF2',
        alignItems: 'center',
        justifyContent: 'center',
    },

    /* Apple */
    appleBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ECEFF2',
        borderRadius: 8,
        height: 44,
        paddingHorizontal: 12,
        paddingVertical: 12,
        gap: 12,
        marginBottom: 8,
    },
    appleBtnText: {
        fontSize: 18,
        fontWeight: '500',
        color: '#000000',
    },

    /* Divider */
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#B0BFC9',
    },
    dividerText: {
        color: '#B0BFC9',
        fontSize: 16,
        fontWeight: '700',
    },

    /* Fields */
    fieldGroup: {
        gap: 24,
        marginBottom: 48,
    },
    field: {
        gap: 8,
    },
    fieldLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000000',
        lineHeight: 22,
    },
    inputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        borderRadius: 12,
        height: 44,
        paddingHorizontal: 8,
        gap: 8,
    },
    inputText: {
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
        color: '#000000',
    },

    /* Forget */
    forgotRow: {
        alignSelf: 'flex-end',
    },
    forgotText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#859BAB',
        lineHeight: 22,
    },
    errorText: {
        marginTop: 6,
        fontSize: 12,
        fontWeight: '600',
        color: '#F43F42',
        lineHeight: 18,
    },

    /* Login Button */
    loginBtn: {
        backgroundColor: '#3F52FF',
        height: 44,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    loginBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },

    /* Phone Sign In Button */
    phoneSignInBtn: {
        backgroundColor: '#F0F2FF',
        borderRadius: 8,
        height: 44,
        paddingVertical: 12,
        paddingHorizontal: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginBottom: 16,
    },
    phoneSignInBtnText: {
        color: '#3F52FF',
        fontSize: 14,
        fontWeight: '600',
    },

    /* Footer */
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerText: {
        color: '#516778',
        fontSize: 16,
    },
    footerLink: {
        color: '#000000',
        fontSize: 16,
        fontWeight: '700',
        textDecorationLine: 'underline',
    },
});
