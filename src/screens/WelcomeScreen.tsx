import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme, withAlpha } from '../theme/ThemeContext';

const { width } = Dimensions.get('window');

type NavigationProp = StackNavigationProp<RootStackParamList, 'Welcome'>;

/* ── Background Image (Reused) ── */
const bgImage = require('../assets/bg-setup-complete.png');

export default function WelcomeScreen() {
    const navigation = useNavigation<NavigationProp>();
    const insets = useSafeAreaInsets();
    const { t } = useLocalization();
    const { primaryColor } = useTheme();

    const handleLetsGo = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
        });
    };

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            {/* ── Background Layer 1: Top Blue Gradient (147°) ── */}
            <LinearGradient
                colors={[withAlpha(primaryColor, 0), primaryColor]}
                locations={[0.39, 1.0]}
                start={{ x: 0.25, y: 0 }}
                end={{ x: 0.75, y: 1 }}
                style={styles.topGradient}
            />

            {/* ── Background Layer 2: Abstract Image ── */}
            <View style={styles.bgImageContainer}>
                <Image
                    source={bgImage}
                    style={styles.bgImage}
                    resizeMode="cover"
                />
            </View>

            {/* ── Background Layer 3: Progressive Blurred Gradient ── */}
            <View style={styles.blurContainer}>
                {/* We stack multiple strips of BlurView with increasing intensity to simulate progressive blur */}
                <View style={[styles.blurStrip, { height: 60 }]}>
                    <BlurView intensity={10} tint="light" style={StyleSheet.absoluteFill} />
                </View>
                <View style={[styles.blurStrip, { height: 60 }]}>
                    <BlurView intensity={25} tint="light" style={StyleSheet.absoluteFill} />
                </View>
                <View style={[styles.blurStrip, { height: 60 }]}>
                    <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />
                </View>
                <View style={[styles.blurStrip, { height: 60 }]}>
                    <BlurView intensity={55} tint="light" style={StyleSheet.absoluteFill} />
                </View>
                <View style={[styles.blurStrip, { height: 60 }]}>
                    <BlurView intensity={70} tint="light" style={StyleSheet.absoluteFill} />
                </View>
                <View style={[styles.blurStrip, { height: 62 }]}>
                    <BlurView intensity={85} tint="light" style={StyleSheet.absoluteFill} />
                </View>

                {/* Overall Gradient Overlay for color tinting */}
                <LinearGradient
                    colors={['rgba(63, 82, 255, 0)', 'rgba(63, 82, 255, 0.35)']}
                    locations={[0, 1.0]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
            </View>

            {/* ── Content: Title + Subtitle + Button ── */}
            <View style={[styles.contentWrapper, { bottom: 37 + (insets.bottom > 0 ? insets.bottom : 0) }]}>
                {/* Text Container */}
                <View style={styles.textContainer}>
                    <Text style={styles.title}>{t('Welcome to Unitee Social!')}</Text>
                    <Text style={styles.subtitle}>{t("You're successfully logged in")}</Text>
                </View>

                {/* Let's GO! Button */}
                <TouchableOpacity
                    style={[styles.button, { shadowColor: primaryColor }]}
                    activeOpacity={0.85}
                    onPress={handleLetsGo}
                >
                    <Text style={[styles.buttonText, { color: primaryColor }]}>{t("Let's GO!")}</Text>
                </TouchableOpacity>
            </View>

            {/* ── Home Indicator ── */}
            <View style={[styles.homeIndicatorArea, { bottom: insets.bottom > 0 ? insets.bottom - 13 : 8 }]}>
                <View style={styles.homeIndicator} />
            </View>
        </View>
    );
}

/* ── Styles ── */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    /* ── Background Layers ── */
    topGradient: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: width,
        height: 610,
    },
    bgImageContainer: {
        position: 'absolute',
        bottom: 0,
        left: (width - 1006) / 2, // Centered horizontally (wider than screen)
        width: 1006,
        height: 705,
    },
    bgImage: {
        width: '100%',
        height: '100%',
    },
    blurContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 362,
        overflow: 'hidden',
    },
    blurStrip: {
        width: '100%',
    },
    blurView: {
        flex: 1,
    },

    /* ── Content ── */
    contentWrapper: {
        position: 'absolute',
        left: 20,
        right: 20,
        alignItems: 'center',
        gap: 24,
    },
    textContainer: {
        alignItems: 'center',
        gap: 12,
    },
    title: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#B0BFC9',
        textAlign: 'center',
    },

    /* ── Button ── */
    button: {
        width: '100%',
        maxWidth: 353,
        height: 44,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 5,
    },
    buttonText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#22292F',
    },

    /* ── Home Indicator ── */
    homeIndicatorArea: {
        position: 'absolute',
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    homeIndicator: {
        width: 135,
        height: 5,
        borderRadius: 100,
        backgroundColor: '#FFFFFF',
    },
});
