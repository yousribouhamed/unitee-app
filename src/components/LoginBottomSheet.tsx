import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Animated,
    Dimensions,
    PanResponder,
    BackHandler,
    Platform,
    Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalization } from '../localization/LocalizationContext';
import ForgotPasswordBottomSheet from './ForgotPasswordBottomSheet';
import { useTheme } from '../theme/ThemeContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface LoginBottomSheetProps {
    isVisible: boolean;
    onClose: () => void;
    onLogin: (rememberMe: boolean) => void;
    onSignUp: () => void;
    onPhoneSignIn?: () => void;
}

// Custom hook to create animation values that work with Fast Refresh
function useBottomSheetAnimation(visible: boolean, onClose: () => void) {
    const [animationValues, setAnimationValues] = useState(() => ({
        translateY: new Animated.Value(SCREEN_HEIGHT),
        opacity: new Animated.Value(0),
    }));

    const panResponder = useMemo(() => {
        return PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 0,
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dy > 0) {
                    animationValues.translateY.setValue(gestureState.dy);
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 100) {
                    Animated.timing(animationValues.translateY, {
                        toValue: SCREEN_HEIGHT,
                        duration: 350,
                        easing: (t) => 1 - Math.pow(1 - t, 3),
                        useNativeDriver: true,
                    }).start(() => onClose());
                } else {
                    Animated.timing(animationValues.translateY, {
                        toValue: 0,
                        duration: 250,
                        easing: (t) => 1 - Math.pow(1 - t, 3),
                        useNativeDriver: true,
                    }).start();
                }
            },
        });
    }, [animationValues.translateY, onClose]);

    useEffect(() => {
        const translateY = new Animated.Value(visible ? 0 : SCREEN_HEIGHT);
        const opacity = new Animated.Value(visible ? 1 : 0);
        setAnimationValues({ translateY, opacity });

        let animation: Animated.CompositeAnimation | null = null;

        if (visible) {
            translateY.setValue(SCREEN_HEIGHT);
            opacity.setValue(0);

            animation = Animated.parallel([
                Animated.timing(translateY, {
                    toValue: 0,
                    duration: 350,
                    easing: (t) => 1 - Math.pow(1 - t, 3),
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 300,
                    easing: (x) => x * x * x,
                    useNativeDriver: true,
                }),
            ]);
            animation.start();
        } else {
            animation = Animated.parallel([
                Animated.timing(translateY, {
                    toValue: SCREEN_HEIGHT,
                    duration: 400,
                    easing: (t) => 1 - Math.pow(1 - t, 4),
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]);
            animation.start();
        }

        return () => {
            if (animation) {
                animation.stop();
            }
        };
    }, [visible]);

    return { ...animationValues, panResponder };
}

export default function LoginBottomSheet({ isVisible, onClose, onLogin, onSignUp, onPhoneSignIn }: LoginBottomSheetProps) {
    const { t, isRTL, language } = useLocalization();
    const { primaryColor } = useTheme();
    const { translateY, opacity, panResponder } = useBottomSheetAnimation(isVisible, onClose);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [loginError, setLoginError] = useState('');
    const [showForgotPassword, setShowForgotPassword] = useState(false);

    const DEMO_EMAIL = 'test@test.com';
    const DEMO_PASSWORD = '1234';

    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            if (isVisible) {
                onClose();
                return true;
            }
            return false;
        });
        return () => backHandler.remove();
    }, [isVisible, onClose]);

    return (
        <Modal visible={isVisible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
            <View style={styles.overlay} pointerEvents="box-none">
                <TouchableOpacity style={[styles.backdrop, { opacity }]} activeOpacity={1} onPress={onClose} />

                <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]} {...panResponder.panHandlers}>
                    <View style={styles.dragHandleContainer}>
                        <View style={styles.dragHandle} />
                    </View>

                    <View style={styles.header}>
                        <View style={{ width: 34 }} />
                        <Text style={styles.headerTitle}>{t('Sign In')}</Text>
                        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                            <Ionicons name="close" size={16} color="#000" />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.appleBtn} activeOpacity={0.7}>
                        <View style={styles.appleIconWrap}>
                            <Ionicons name="logo-apple" size={22} color="#000" />
                        </View>
                        <Text style={styles.appleBtnText}>{t('Apple')}</Text>
                    </TouchableOpacity>

                    <View style={styles.dividerRow}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>{t('or sign in with email')}</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    <View style={styles.fieldGroup}>
                        <View style={styles.field}>
                            <Text style={styles.fieldLabel}>{t('Email Address')}</Text>
                            <View style={styles.inputBox}>
                                <TextInput style={styles.inputText} placeholder={t('you@example.com')} placeholderTextColor="#859bab" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
                            </View>
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.fieldLabel}>{t('Password')}</Text>
                            <View style={styles.inputBox}>
                                <TextInput style={styles.inputText} placeholder={t('Enter your password')} placeholderTextColor="#859bab" value={password} onChangeText={setPassword} autoComplete="off" textContentType="none" importantForAutofill="no" secureTextEntry={!showPassword} />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                                    <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color="#859bab" />
                                </TouchableOpacity>
                            </View>
                            {!!loginError && <Text style={styles.errorText}>{loginError}</Text>}
                            <TouchableOpacity style={styles.forgotRow} onPress={() => setShowForgotPassword(true)}>
                                <Text style={styles.forgotText}>{t('Forget Password?')}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.rememberRow} onPress={() => setRememberMe((prev) => !prev)} activeOpacity={0.8}>
                                <Ionicons name={rememberMe ? 'checkbox' : 'square-outline'} size={18} color={rememberMe ? primaryColor : '#859BAB'} />
                                <Text style={styles.rememberText}>{t('Remember me')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity style={[styles.loginBtn, { backgroundColor: primaryColor }]} activeOpacity={0.85} onPress={() => {
                        const normalizedEmail = email.trim().toLowerCase();
                        if (normalizedEmail === DEMO_EMAIL && password === DEMO_PASSWORD) {
                            setLoginError('');
                            onLogin(rememberMe);
                        } else {
                            setLoginError(language === 'ar' ? `استخدم ${DEMO_EMAIL} / ${DEMO_PASSWORD} لتسجيل الدخول.` : `Use ${DEMO_EMAIL} / ${DEMO_PASSWORD} to sign in.`);
                        }
                    }}>
                        <Text style={styles.loginBtnText}>{t('Login')}</Text>
                    </TouchableOpacity>

                    {onPhoneSignIn && (
                        <TouchableOpacity style={styles.phoneSignInBtn} activeOpacity={0.85} onPress={onPhoneSignIn}>
                            <Ionicons name="call" size={18} color={primaryColor} style={styles.iconMarginRight} />
                            <Text style={[styles.phoneSignInBtnText, { color: primaryColor }]}>{t('Sign in with mobile number')}</Text>
                        </TouchableOpacity>
                    )}

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>{t("Don't have any account? ")}</Text>
                        <TouchableOpacity onPress={onSignUp}>
                            <Text style={styles.footerLink}>{t('Sign Up here')}</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                {/* Forgot Password Bottom Sheet */}
                <ForgotPasswordBottomSheet
                    isVisible={showForgotPassword}
                    onClose={() => setShowForgotPassword(false)}
                />
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'transparent' },
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: Platform.OS === 'ios' ? 34 : 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 16,
    },
    dragHandleContainer: { alignItems: 'center', paddingVertical: 8 },
    dragHandle: { width: 36, height: 6, backgroundColor: '#C8CFD8', borderRadius: 16 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
    headerTitle: { fontSize: 18, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000', textAlign: 'center' },
    closeBtn: { width: 34, height: 34, borderRadius: 9999, backgroundColor: '#ECEFF2', alignItems: 'center', justifyContent: 'center' },
    appleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ECEFF2', borderRadius: 8, height: 48, paddingHorizontal: 12, gap: 10, marginBottom: 8 },
    appleIconWrap: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
    appleBtnText: { fontSize: 18, lineHeight: 24, fontFamily: 'InstrumentSans_500Medium', color: '#000000' },
    dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
    dividerLine: { flex: 1, height: 1, backgroundColor: '#B0BFC9' },
    dividerText: { color: '#B0BFC9', fontSize: 16, fontFamily: 'InstrumentSans_700Bold' },
    fieldGroup: { gap: 24, marginBottom: 48 },
    field: { gap: 8 },
    fieldLabel: { fontSize: 14, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000', lineHeight: 22 },
    inputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#D5DDE2', borderRadius: 12, height: 44, paddingHorizontal: 8, gap: 8 },
    inputText: { flex: 1, fontSize: 16, fontFamily: 'InstrumentSans_700Bold', color: '#000000' },
    forgotRow: { alignSelf: 'flex-end' },
    forgotText: { fontSize: 14, fontFamily: 'InstrumentSans_600SemiBold', color: '#859BAB', lineHeight: 22 },
    rememberRow: { marginTop: 8, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 8 },
    rememberText: { fontSize: 14, fontFamily: 'InstrumentSans_500Medium', color: '#516778' },
    errorText: { marginTop: 6, fontSize: 12, fontFamily: 'InstrumentSans_600SemiBold', color: '#F43F42', lineHeight: 18 },
    loginBtn: { backgroundColor: '#CBD5E1', height: 44, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    loginBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: 'InstrumentSans_600SemiBold' },
    phoneSignInBtn: { backgroundColor: '#F0F2FF', borderRadius: 8, height: 44, paddingVertical: 12, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', marginBottom: 16 },
    phoneSignInBtnText: { color: '#22292F', fontSize: 14, fontFamily: 'InstrumentSans_600SemiBold' },
    iconMarginRight: { marginRight: 8 },
    footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
    footerText: { color: '#516778', fontSize: 16 },
    footerLink: { color: '#000000', fontSize: 16, fontFamily: 'InstrumentSans_700Bold', textDecorationLine: 'underline' },
});
