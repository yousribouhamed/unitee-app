import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import LoginBottomSheet from '../components/LoginBottomSheet';

const { width, height } = Dimensions.get('window');

type NavigationProp = StackNavigationProp<RootStackParamList, 'Landing'>;

// ... (existing helper functions if any)

export default function LandingScreen() {
    const navigation = useNavigation<NavigationProp>();
    const [isLoginVisible, setIsLoginVisible] = React.useState(false);
    const [language, setLanguage] = React.useState('English');
    const [showLanguageMenu, setShowLanguageMenu] = React.useState(false); // State for dropdown visibility
    const insets = useSafeAreaInsets();

    const languages = [
        { label: 'English', value: 'English' },
        { label: 'العربية', value: 'Arabic' },
    ];

    const handleLanguageSelect = (lang: string) => {
        setLanguage(lang);
        setShowLanguageMenu(false);
    };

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

            {/* Language Button & Dropdown (Top Right) */}
            <View style={[styles.languageButtonContainer, { top: insets.top + 10 }]}>
                {/* Main Button */}
                <View style={[styles.glassContainer, { zIndex: 20 }]}>
                    <BlurView intensity={20} tint="light" style={styles.blurView}>
                        <LinearGradient
                            colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0.1)']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.glassBorder}
                        >
                            <TouchableOpacity
                                style={styles.languageButton}
                                onPress={() => setShowLanguageMenu(!showLanguageMenu)}
                            >
                                <Ionicons name="globe-outline" size={18} color="#fff" style={{ marginRight: 6 }} />
                                <Text style={styles.languageText}>{language}</Text>
                                <Ionicons
                                    name={showLanguageMenu ? "chevron-up" : "chevron-down"}
                                    size={14}
                                    color="#fff"
                                    style={{ marginLeft: 6, opacity: 0.8 }}
                                />
                            </TouchableOpacity>
                        </LinearGradient>
                    </BlurView>
                </View>

                {/* Dropdown Menu */}
                {showLanguageMenu && (
                    <View style={[styles.glassContainer, styles.dropdownContainer]}>
                        <BlurView intensity={30} tint="dark" style={styles.blurView}>
                            <LinearGradient
                                colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.glassBorder}
                            >
                                <View style={styles.dropdownContent}>
                                    {languages.map((item, index) => (
                                        <TouchableOpacity
                                            key={item.value}
                                            style={[
                                                styles.dropdownItem,
                                                index !== languages.length - 1 && styles.dropdownItemBorder
                                            ]}
                                            onPress={() => handleLanguageSelect(item.label)}
                                        >
                                            <Text style={[
                                                styles.dropdownText,
                                                language === item.label && styles.activeDropdownText
                                            ]}>
                                                {item.label}
                                            </Text>
                                            {language === item.label && (
                                                <Ionicons name="checkmark" size={14} color="#4e6aff" />
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </LinearGradient>
                        </BlurView>
                    </View>
                )}
            </View>

            <View style={styles.contentContainer}>
                {/* 3D Glass Logo */}
                <View style={styles.logoContainer}>
                    <Image
                        source={require('../../assets/onboarding_logo_3d.png')}
                        style={styles.logoImage}
                        resizeMode="contain"
                    />
                </View>

                {/* Card Stack Placeholder (Simulated) */}
                <View style={styles.cardStackContainer}>
                    {/* Card 1 (Back/Left) */}
                    <View style={[styles.card, styles.cardLeft]}>
                        <LinearGradient
                            colors={['#1a1a1a', '#000']}
                            style={styles.cardGradient}
                        />
                    </View>
                    {/* Card 2 (Back/Right) */}
                    <View style={[styles.card, styles.cardRight]}>
                        <LinearGradient
                            colors={['#1a1a1a', '#000']}
                            style={styles.cardGradient}
                        />
                    </View>
                    {/* Card 3 (Front/Center) */}
                    <View style={[styles.card, styles.cardCenter]}>
                        <LinearGradient
                            colors={['#1a1a1a', '#000']}
                            style={styles.cardGradient}
                        />
                        <View style={styles.cardContent}>
                            <Text style={styles.cardTitle}>YOU{"\n"}ARE{"\n"}ON{"\n"}THE{"\n"}GUEST{"\n"}LIST*</Text>
                        </View>
                    </View>
                </View>

                {/* Buttons & Footer */}
                <View style={styles.bottomSection}>
                    {/* Primary Button */}
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => navigation.navigate('GetStarted')}
                    >
                        <Text style={styles.primaryButtonText}>Get Started</Text>
                    </TouchableOpacity>

                    {/* Secondary Button */}
                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={() => setIsLoginVisible(true)}
                    >
                        <Text style={styles.secondaryButtonText}>Already have an account</Text>
                    </TouchableOpacity>

                    {/* Footer Text */}
                    <Text style={styles.footerText}>
                        By Signing up, you agree to our <Text style={styles.boldText}>Terms</Text> and <Text style={styles.boldText}>Privacy Policy</Text>
                    </Text>
                </View>
            </View>

            {/* Login Bottom Sheet */}
            <LoginBottomSheet
                isVisible={isLoginVisible}
                onClose={() => setIsLoginVisible(false)}
                onLogin={() => {
                    setIsLoginVisible(false);
                    navigation.navigate('Login');
                }}
                onSignUp={() => {
                    // Navigate to Sign Up (Placeholder for now, maybe same as Login for demo)
                    setIsLoginVisible(false);
                    navigation.navigate('Login');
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
        justifyContent: 'space-between',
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
        borderRadius: 20,
        overflow: 'hidden',
    },
    dropdownContainer: {
        marginTop: 8,
        borderRadius: 16,
        overflow: 'hidden',
        minWidth: 120,
    },
    blurView: {
        borderRadius: 20,
    },
    glassBorder: {
        padding: 1,
        borderRadius: 20,
    },
    languageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12, // Reduced slightly
        paddingVertical: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 19,
    },
    languageText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    dropdownContent: {
        backgroundColor: 'rgba(0,0,0,0.3)', // Darker background for menu
        borderRadius: 19,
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
        fontWeight: '500',
    },
    activeDropdownText: {
        color: '#fff',
        fontWeight: '700',
    },
    logoContainer: {
        marginTop: 40,
        alignItems: 'center',
    },
    logoImage: {
        width: 120,
        height: 120,
    },
    cardStackContainer: {
        width: width,
        height: 300,
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 20,
    },
    card: {
        width: 220,
        height: 160,
        borderRadius: 20,
        position: 'absolute',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        overflow: 'hidden',
    },
    cardGradient: {
        ...StyleSheet.absoluteFillObject,
    },
    cardLeft: {
        transform: [{ translateX: -60 }, { rotate: '-10deg' }, { scale: 0.9 }],
        zIndex: 1,
        backgroundColor: '#222',
    },
    cardRight: {
        transform: [{ translateX: 60 }, { rotate: '10deg' }, { scale: 0.9 }],
        zIndex: 1,
        backgroundColor: '#222',
    },
    cardCenter: {
        zIndex: 2,
        transform: [{ translateY: 20 }, { scale: 1.1 }],
        backgroundColor: '#000',
    },
    cardContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardTitle: {
        color: '#FFD700', // Gold-ish yellow
        fontSize: 24,
        fontWeight: '900',
        textAlign: 'center',
        lineHeight: 22,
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
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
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
        fontWeight: '500',
    },
    footerText: {
        color: '#ccc',
        fontSize: 12,
        textAlign: 'center',
        marginTop: 10,
    },
    boldText: {
        fontWeight: '700',
        color: '#fff',
    },
});
