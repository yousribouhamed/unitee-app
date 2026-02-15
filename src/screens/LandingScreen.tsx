import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Host, ContextMenu, Button as SwiftUIButton } from '@expo/ui/swift-ui';
import { useLocalization } from '../localization/LocalizationContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../theme/ThemeContext';

import LoginBottomSheet from '../components/LoginBottomSheet';
import RemoteImage from '../components/RemoteImage';


const { width, height } = Dimensions.get('window');

type NavigationProp = StackNavigationProp<RootStackParamList, 'Landing'>;

// ... (existing helper functions if any)

export default function LandingScreen() {
    const navigation = useNavigation<NavigationProp>();
    const [isLoginVisible, setIsLoginVisible] = React.useState(false);
    const [showLanguageMenu, setShowLanguageMenu] = React.useState(false);
    const insets = useSafeAreaInsets();
    const { language, setLanguage, t, isRTL } = useLocalization();
    const { primaryColor, getStartedLogoUrl } = useTheme();
    
    // Track image error state
    const [imageError, setImageError] = React.useState(false);

    // Reset error state when URL changes
    React.useEffect(() => {
        setImageError(false);
    }, [getStartedLogoUrl]);

    const canUseSwiftUiContextMenu = Platform.OS === 'ios';
    const languageLabel = language === 'ar' ? t('العربية') : t('English');
    const REMEMBER_ME_KEY = '@unite/remember_me';

    React.useEffect(() => {
        let isMounted = true;

        const restoreRememberedSession = async () => {
            try {
                const remembered = await AsyncStorage.getItem(REMEMBER_ME_KEY);
                if (isMounted && remembered === 'true') {
                    navigation.replace('Home');
                }
            } catch {
                // Ignore storage failures and keep default flow.
            }
        };

        void restoreRememberedSession();

        return () => {
            isMounted = false;
        };
    }, [navigation]);

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Background Image */}
            <Image
                source={require('../../assets/onboarding_bg.png')}
                style={styles.backgroundImage}
                resizeMode="cover"
            />

            {/* Gradient Overlay */}
            <LinearGradient
                colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)']}
                style={styles.gradientOverlay}
            />

            {/* Language Context Menu (Top Right) */}
            <View style={[styles.languageButtonContainer, { top: insets.top + 10 }]}>
                {canUseSwiftUiContextMenu ? (
                    <Host>
                        <ContextMenu activationMethod="singlePress">
                            <ContextMenu.Items>
                                <SwiftUIButton
                                    onPress={() => setLanguage('en')}
                                    systemImage={language === 'en' ? 'checkmark' : undefined}
                                >
                                    {t('English')}
                                </SwiftUIButton>
                                <SwiftUIButton
                                    onPress={() => setLanguage('ar')}
                                    systemImage={language === 'ar' ? 'checkmark' : undefined}
                                >
                                    {t('العربية')}
                                </SwiftUIButton>
                            </ContextMenu.Items>
                            <ContextMenu.Trigger>
                                <View style={styles.glassContainer}>
                                    <BlurView intensity={60} tint="light" style={styles.blurView}>
                                        <View style={styles.glassBorder}>
                                            <View style={[styles.languageButton, isRTL && styles.rowReverse]}>
                                                <Ionicons
                                                    name="globe-outline"
                                                    size={18}
                                                    color="#fff"
                                                    style={isRTL ? styles.iconMarginLeft : styles.iconMarginRight}
                                                />
                                                <Text style={styles.languageText}>{languageLabel}</Text>
                                                <Ionicons
                                                    name="chevron-down"
                                                    size={14}
                                                    color="#fff"
                                                    style={isRTL ? styles.iconMarginRight : styles.iconMarginLeft}
                                                />
                                            </View>
                                        </View>
                                    </BlurView>
                                </View>
                            </ContextMenu.Trigger>
                        </ContextMenu>
                    </Host>
                ) : (
                    <>
                        <View style={[styles.glassContainer, { zIndex: 20 }]}>
                            <BlurView intensity={60} tint="light" style={styles.blurView}>
                                <View style={styles.glassBorder}>
                                    <TouchableOpacity
                                        style={[styles.languageButton, isRTL && styles.rowReverse]}
                                        onPress={() => setShowLanguageMenu((prev) => !prev)}
                                        activeOpacity={0.8}
                                    >
                                        <Ionicons
                                            name="globe-outline"
                                            size={18}
                                            color="#fff"
                                            style={isRTL ? styles.iconMarginLeft : styles.iconMarginRight}
                                        />
                                        <Text style={styles.languageText}>{languageLabel}</Text>
                                        <Ionicons
                                            name={showLanguageMenu ? 'chevron-up' : 'chevron-down'}
                                            size={14}
                                            color="#fff"
                                            style={isRTL ? styles.iconMarginRight : styles.iconMarginLeft}
                                        />
                                    </TouchableOpacity>
                                </View>
                            </BlurView>
                        </View>

                        {showLanguageMenu && (
                            <View style={[styles.glassContainer, styles.dropdownContainer]}>
                                <BlurView intensity={50} tint="light" style={styles.blurView}>
                                    <View style={[styles.glassBorder, styles.dropdownGlass]}>
                                        <View style={styles.dropdownContent}>
                                            {[
                                                { label: t('English'), value: 'en' },
                                                { label: t('العربية'), value: 'ar' },
                                            ].map((item, index, list) => (
                                                <TouchableOpacity
                                                    key={item.value}
                                                    style={[
                                                        styles.dropdownItem,
                                                        index !== list.length - 1 && styles.dropdownItemBorder,
                                                    ]}
                                                    onPress={() => {
                                                        setLanguage(item.value as 'en' | 'ar');
                                                        setShowLanguageMenu(false);
                                                    }}
                                                    activeOpacity={0.8}
                                                >
                                                    <Text
                                                        style={[
                                                            styles.dropdownText,
                                                            language === item.value && styles.activeDropdownText,
                                                        ]}
                                                    >
                                                        {item.label}
                                                    </Text>
                                                    {language === item.value && (
                                                        <Ionicons name="checkmark" size={14} color="#4e6aff" />
                                                    )}
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    </View>
                                </BlurView>
                            </View>
                        )}
                    </>
                )}
            </View>

            <View style={styles.contentContainer}>


                {/* Dynamic Logo from Portal - No Fallback */}
                {getStartedLogoUrl && !imageError && (
                    <RemoteImage
                        uri={getStartedLogoUrl}
                        style={styles.logo}
                        resizeMode="contain"
                        onError={(e) => {
                            console.error('[LandingScreen] Logo load error:', e);
                            setImageError(true);
                        }}
                        onLoad={() => {
                            console.log('[LandingScreen] Logo loaded successfully');
                        }}
                        fallback={null}
                    />
                )}

                {/* Buttons & Footer */}
                <View style={styles.bottomSection}>
                    {/* Primary Button */}
                    <TouchableOpacity
                        style={[styles.primaryButton, { backgroundColor: primaryColor }]}
                        onPress={() => navigation.navigate('GetStarted')}
                    >
                        <Text style={styles.primaryButtonText}>{t('Get Started')}</Text>
                    </TouchableOpacity>

                    {/* Secondary Button */}
                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={() => setIsLoginVisible(true)}
                    >
                        <Text style={styles.secondaryButtonText}>{t('Already have an account')}</Text>
                    </TouchableOpacity>

                    {/* Footer Text */}
                    <Text style={styles.footerText}>
                        {t('By Signing up, you agree to our')} <Text style={styles.boldText}>{t('Terms')}</Text> {t('and')} <Text style={styles.boldText}>{t('Privacy Policy')}</Text>
                    </Text>
                </View>
            </View>

            {/* Login Bottom Sheet */}
            <LoginBottomSheet
                isVisible={isLoginVisible}
                onClose={() => setIsLoginVisible(false)}
                onLogin={async (rememberMe) => {
                    try {
                        if (rememberMe) {
                            await AsyncStorage.setItem(REMEMBER_ME_KEY, 'true');
                        } else {
                            await AsyncStorage.removeItem(REMEMBER_ME_KEY);
                        }
                    } catch {
                        // Ignore storage errors and continue login flow.
                    }
                    setIsLoginVisible(false);
                    navigation.replace('Home');
                }}
                onSignUp={() => {
                    // Navigate to Sign Up (Placeholder for now, maybe same as Login for demo)
                    setIsLoginVisible(false);
                    navigation.navigate('Login');
                }}
                onPhoneSignIn={() => {
                    setIsLoginVisible(false);
                    navigation.navigate('PhoneSignIn');
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    backgroundImage: {
        ...StyleSheet.absoluteFillObject,
        width: width,
        height: height,
    },
    gradientOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        paddingVertical: 60,
        alignItems: 'center',
    },
    languageButtonContainer: {
        position: 'absolute',
        right: 20,
        zIndex: 100, // High zIndex for dropdown
        alignItems: 'flex-end', // Align dropdown to right
    },
    glassContainer: {
        borderRadius: 18,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 10,
        elevation: 8,
    },
    blurView: {
        borderRadius: 18,
    },
    dropdownContainer: {
        marginTop: 8,
        borderRadius: 16,
        overflow: 'hidden',
        minWidth: 120,
    },
    glassBorder: {
        padding: 1,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.35)',
        backgroundColor: 'rgba(255,255,255,0.12)',
    },
    dropdownGlass: {
        backgroundColor: 'rgba(10,12,20,0.45)',
        borderColor: 'rgba(255,255,255,0.2)',
    },
    languageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12, // Reduced slightly
        paddingVertical: 8,
        backgroundColor: 'transparent',
        borderRadius: 17,
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    iconMarginRight: {
        marginRight: 6,
        opacity: 0.8,
    },
    iconMarginLeft: {
        marginLeft: 6,
        opacity: 0.8,
    },
    languageText: {
        color: '#fff',
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    dropdownContent: {
        backgroundColor: 'transparent',
        borderRadius: 15,
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    dropdownItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    dropdownText: {
        color: '#ccc',
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
    },
    activeDropdownText: {
        color: '#fff',
        fontFamily: 'InstrumentSans_700Bold',
    },



    logo: {
        width: 194,
        height: 50,
        marginBottom: 34,
        resizeMode: 'contain',
    },

    bottomSection: {
        width: '100%',
        paddingHorizontal: 20,
        alignItems: 'center',
        gap: 12,
    },
    primaryButton: {
        backgroundColor: '#4e6aff', // Primary Blue
        width: '100%',
        height: 44,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    secondaryButton: {
        width: '100%',
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
    },
    footerText: {
        color: '#ccc',
        fontSize: 12,
        textAlign: 'center',
        marginTop: 10,
    },
    boldText: {
        fontFamily: 'InstrumentSans_700Bold',
        color: '#fff',
    },
});
