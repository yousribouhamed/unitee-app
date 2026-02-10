import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    Image,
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
        heroStyle: 'none',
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
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    const currentSlide = slides[currentSlideIndex];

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
        if (currentSlideIndex < slides.length - 1) {
            animateOut(() => {
                setCurrentSlideIndex((prev) => prev + 1);
                animateIn();
            });
        } else {
            navigation.replace('Landing');
        }
    };

    const renderTitle = (slide: SlideData) => {
        if (slide.highlightFirst) {
            // "Connect" highlighted + " with Community"
            return (
                <View style={styles.titleRow}>
                    <View style={styles.highlightBg}>
                        <Text style={styles.highlightText}>{slide.highlightText}</Text>
                    </View>
                    <Text style={styles.titleText}>{slide.restText}</Text>
                </View>
            );
        }
        // "Real-Time " + "Engagement" highlighted
        return (
            <View style={styles.titleRow}>
                <Text style={styles.titleText}>{slide.restText}</Text>
                <View style={styles.highlightBg}>
                    <Text style={styles.highlightText}>{slide.highlightText}</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Background — same ocean+logo image for all slides */}
            <Image
                source={require('../../assets/onboarding_bg_new.png')}
                style={styles.backgroundImage}
                resizeMode="cover"
            />

            {/* Gradient: transparent top → 70% black at ~73% */}
            <LinearGradient
                colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']}
                locations={[0.317, 0.793]}
                style={StyleSheet.absoluteFillObject}
            />

            {/* Progress Bars — all slides up to current are active */}
            <View style={styles.progressRow}>
                {slides.map((_, i) => (
                    <View
                        key={i}
                        style={[
                            styles.progressBar,
                            i <= currentSlideIndex
                                ? styles.progressBarActive
                                : styles.progressBarInactive,
                        ]}
                    />
                ))}
            </View>

            {/* Floating 3D Asset (only for slide 0) */}
            {currentSlide.heroImage && (
                <Animated.View
                    style={[
                        styles.heroContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        },
                    ]}
                >
                    <Image
                        source={currentSlide.heroImage}
                        style={
                            currentSlide.heroStyle === 'calendar'
                                ? styles.calendarAsset
                                : styles.logoAsset
                        }
                        resizeMode="contain"
                    />
                </Animated.View>
            )}

            {/* Bottom Content */}
            <Animated.View
                style={[
                    styles.bottomContent,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    },
                ]}
            >
                {/* Title */}
                {renderTitle(currentSlide)}

                {/* Subtitle */}
                <Text style={styles.subtitleText}>{currentSlide.subtitle}</Text>

                {/* Button */}
                <TouchableOpacity
                    style={styles.button}
                    activeOpacity={0.85}
                    onPress={handleNext}
                >
                    <Text style={styles.buttonText}>{currentSlide.buttonText}</Text>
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
        top: height * 0.47,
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
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 6,
    },
    highlightBg: {
        backgroundColor: '#3F52FF',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    highlightText: {
        fontSize: 24,
        fontWeight: '600',
        color: '#FFFFFF',
        lineHeight: 28,
    },
    titleText: {
        fontSize: 24,
        fontWeight: '600',
        color: '#FFFFFF',
        lineHeight: 32,
    },
    subtitleText: {
        fontSize: 16,
        fontWeight: '400',
        color: '#B0BFC9',
        textAlign: 'center',
        lineHeight: 22,
    },

    /* Button */
    button: {
        width: width - 48,
        height: 44,
        backgroundColor: '#3F52FF',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
