import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    Image,
    ImageBackground,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    Animated,
    ImageSourcePropType,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useLocalization } from '../localization/LocalizationContext';
import GuestListCard from '../components/GuestListCard';
import { useTheme } from '../theme/ThemeContext';
import RemoteImage from '../components/RemoteImage';

const { width, height } = Dimensions.get('window');

type NavigationProp = StackNavigationProp<RootStackParamList, 'Onboarding'>;

interface SlideData {
    id: number;
    heroImage: ImageSourcePropType | null; // Separate floating asset (null = no overlay)
    heroStyle: 'calendar' | 'logo' | 'none';
    highlightText: string;
    restText: string;
    highlightFirst: boolean;
    subtitle: string;
    buttonText: string;
}

const slides: SlideData[] = [
    {
        id: 0,
        heroImage: require('../../assets/onboarding_3d_calendar.png'),
        heroStyle: 'calendar',
        highlightText: 'Connect',
        restText: ' with Community',
        highlightFirst: true,
        subtitle:
            'Join a vibrant community of fans and engage with people who share your passions and interests.',
        buttonText: 'Next',
    },
    {
        id: 1,
        heroImage: null, // No floating overlay — logo is part of bg
        heroStyle: 'none',
        highlightText: 'Engagement',
        restText: 'Real-Time ',
        highlightFirst: false,
        subtitle:
            'Chat, share, and interact with your community in real-time. Never miss a moment.',
        buttonText: 'Next',
    },
    {
        id: 2,
        heroImage: null,
        heroStyle: 'logo',
        highlightText: 'Experience',
        restText: 'All-in-One ',
        highlightFirst: false,
        subtitle:
            'Everything you love about community and fan engagement, unified in one powerful app.',
        buttonText: 'Get Started Now',
    },
];

export default function OnboardingScreen() {
    const navigation = useNavigation<NavigationProp>();
    const { t, isRTL } = useLocalization();
    const { primaryColor, getStartedBackgroundUrl, getStartedLogoUrl } = useTheme();
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    
    // Track image error state
    const [imageError, setImageError] = useState(false);

    // Reset error state when URL changes
    useEffect(() => {
        setImageError(false);
    }, [getStartedLogoUrl]);

    const safeSlideIndex = Math.min(Math.max(currentSlideIndex, 0), Math.max(0, slides.length - 1));
    const currentSlide = slides[safeSlideIndex] ?? slides[0];

    useEffect(() => {
        animateIn();
    }, []);

    const animateIn = () => {
        fadeAnim.setValue(0);
        slideAnim.setValue(30);
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }),
        ]).start();
    };

    const animateOut = (callback: () => void) => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: -30,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start(() => callback());
    };

    const handleNext = () => {
        if (safeSlideIndex < slides.length - 1) {
            animateOut(() => {
                setCurrentSlideIndex((prev) => Math.min(prev + 1, slides.length - 1));
                animateIn();
            });
        } else {
            navigation.replace('Landing');
        }
    };

    if (!currentSlide) {
        return null;
    }

    const renderTitle = (slide: SlideData) => {
        if (slide.highlightFirst) {
            // "Connect" highlighted + " with Community"
            return (
                <View style={[styles.titleRow, isRTL && styles.rowReverse]}>
                    <View style={[styles.highlightBg, { backgroundColor: primaryColor }]}>
                        <Text style={styles.highlightText}>{t(slide.highlightText)}</Text>
                    </View>
                    <Text style={styles.titleText}>{t(slide.restText)}</Text>
                </View>
            );
        }
        // "Real-Time " + "Engagement" highlighted
        return (
            <View style={[styles.titleRow, isRTL && styles.rowReverse]}>
                <Text style={styles.titleText}>{t(slide.restText)}</Text>
                <View style={[styles.highlightBg, { backgroundColor: primaryColor }]}>
                    <Text style={styles.highlightText}>{t(slide.highlightText)}</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Background — use portal's Get Started Background or fallback */}
            {getStartedBackgroundUrl ? (
                <ImageBackground
                    source={{ uri: getStartedBackgroundUrl }}
                    style={styles.backgroundImage}
                    resizeMode="cover"
                />
            ) : (
                <Image
                    source={require('../../assets/onboarding_bg_new.png')}
                    style={styles.backgroundImage}
                    resizeMode="cover"
                />
            )}

            {/* Gradient: transparent top → 70% black at ~73% */}
            <LinearGradient
                colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']}
                locations={[0.317, 0.793]}
                style={StyleSheet.absoluteFillObject}
                pointerEvents="none"
            />

            {/* Progress Bars — all slides up to current are active */}
            <View style={styles.progressRow} pointerEvents="none">
                {slides.map((_, i) => (
                    <View
                        key={i}
                        style={[
                            styles.progressBar,
                            i <= safeSlideIndex
                                ? [styles.progressBarActive, { backgroundColor: primaryColor }]
                                : styles.progressBarInactive,
                        ]}
                    />
                ))}
            </View>

            {/* Floating Hero (3D calendar / logo / Card Stack) */}
            <Animated.View
                pointerEvents="none"
                style={[
                    styles.heroContainer,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    },
                ]}
            >
                {currentSlide.id === 0 ? (
                    <View style={styles.cardStackContainer}>
                        {/* Card 1 (Back/Left) */}
                        <GuestListCard style={[styles.card, styles.cardLeft]} />
                        {/* Card 2 (Back/Right) */}
                        <GuestListCard style={[styles.card, styles.cardRight]} />
                        {/* Card 3 (Front/Center) */}
                        <GuestListCard style={[styles.card, styles.cardCenter]} />
                    </View>
                ) : (
                    currentSlide.heroImage && (
                        <Image
                            source={currentSlide.heroImage}
                            style={styles.calendarAsset}
                            resizeMode="contain"
                        />
                    )
                )}
            </Animated.View>

            {/* Bottom Content */}
            <Animated.View
                pointerEvents="box-none"
                style={[
                    styles.bottomContent,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    },
                ]}
            >
                {/* Logo (for Slide 3) - Dynamic from Portal, No Fallback */}
                {currentSlide.heroStyle === 'logo' && (
                    <View style={{ marginBottom: 58, minHeight: width * 0.4 }}>
                        {getStartedLogoUrl && !imageError && (
                            <RemoteImage
                                uri={getStartedLogoUrl}
                                style={styles.logoAsset}
                                resizeMode="contain"
                                onError={(e) => {
                                    console.error('[OnboardingScreen] Logo load error:', e);
                                    setImageError(true);
                                }}
                                onLoad={() => {
                                    console.log('[OnboardingScreen] Logo loaded successfully');
                                }}
                                fallback={null}
                            />
                        )}
                    </View>
                )}

                {/* Title */}
                {renderTitle(currentSlide)}

                {/* Subtitle */}
                <Text style={styles.subtitleText}>{t(currentSlide.subtitle)}</Text>

                {/* Button */}
                <TouchableOpacity
                    style={[styles.button, { backgroundColor: primaryColor }]}
                    activeOpacity={0.85}
                    onPress={handleNext}
                >
                    <Text style={styles.buttonText}>{t(currentSlide.buttonText)}</Text>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
}

/* ─── Figma-exact measurements (393pt frame, 852pt height) ─── */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },

    /* Background */
    backgroundImage: {
        ...StyleSheet.absoluteFillObject,
        width,
        height,
    },

    /* Progress Bars: top 73, each 112×6, gap 4 */
    progressRow: {
        position: 'absolute',
        top: 73,
        alignSelf: 'center',
        flexDirection: 'row',
        gap: 4,
        zIndex: 10,
    },
    progressBar: {
        width: 112,
        height: 6,
        borderRadius: 9999,
    },
    progressBarActive: {
        backgroundColor: '#FFFFFF',
    },
    progressBarInactive: {
        backgroundColor: '#B0BFC9',
    },

    /* Floating Hero (3D calendar / logo) */
    heroContainer: {
        position: 'absolute',
        top: height * 0.38,
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 5,
    },
    calendarAsset: {
        width: 214,
        height: 196,
    },
    logoAsset: {
        width: width * 0.55,
        height: width * 0.4,
        resizeMode: 'contain',
    },

    /* Bottom Content — at y≈615/852 ≈ 72% from top */
    bottomContent: {
        position: 'absolute',
        bottom: 60,
        left: 0,
        right: 0,
        alignItems: 'center',
        paddingHorizontal: 42,
        gap: 16,
        zIndex: 20,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 6,
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    highlightBg: {
        backgroundColor: '#D5DDE2',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    highlightText: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
        lineHeight: 28,
    },
    titleText: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
        lineHeight: 32,
    },
    subtitleText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#B0BFC9',
        textAlign: 'center',
        lineHeight: 22,
    },

    /* Button */
    button: {
        width: width - 48,
        height: 44,
        backgroundColor: '#D5DDE2',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        zIndex: 25,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },

    /* Card Stack Styles */
    cardStackContainer: {
        width: width,
        height: 250, // Adjusted height for onboarding context
        alignItems: 'center',
        justifyContent: 'center',
    },
    card: {
        width: 180, // Slightly smaller than Landing to fit
        height: 175,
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
    },
    cardLeft: {
        transform: [{ translateX: -50 }, { rotate: '-10deg' }, { scale: 0.9 }],
        zIndex: 1,
        opacity: 0.8,
    },
    cardRight: {
        transform: [{ translateX: 50 }, { rotate: '10deg' }, { scale: 0.9 }],
        zIndex: 1,
        opacity: 0.8,
    },
    cardCenter: {
        zIndex: 2,
        transform: [{ translateY: 10 }, { scale: 1.1 }],
    },
});
