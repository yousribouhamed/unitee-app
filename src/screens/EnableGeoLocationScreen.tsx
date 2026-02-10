import React, { ComponentProps } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ImageBackground,
    Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

type NavigationProp = StackNavigationProp<RootStackParamList, 'EnableGeoLocation'>;
type IconName = React.ComponentProps<typeof Ionicons>['name'];

const { width, height } = Dimensions.get('window');

interface Feature {
    icon: IconName;
    title: string;
}

export default function EnableGeoLocationScreen() {
    const navigation = useNavigation<NavigationProp>();
    const insets = useSafeAreaInsets();

    const features: Feature[] = [
        {
            icon: 'calendar-outline',
            title: 'Stay notified 24/7 about new events happening near you',
        },
        {
            icon: 'people-outline',
            title: 'See when friends are attending similar events or nearby',
        },
        {
            icon: 'checkmark-done-outline',
            title: 'Auto check-ins and check-outs without manual ID verification',
        },
    ];

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Background Gradient Shape 1 - Top */}
            <LinearGradient
                colors={['rgba(63, 82, 255, 0)', 'rgba(63, 82, 255, 1)']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                locations={[0.39, 1.09]}
                style={[styles.bgGradient1, { width: width, height: 610 }]}
            />

            {/* Background Gradient Overlay - Dark fade from middle to bottom */}
            <LinearGradient
                colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 1)']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                locations={[0.18, 0.997]}
                style={[styles.bgGradientOverlay, { width: width, height: 682 }]}
            />

            {/* Main Content */}
            <View style={[styles.content, { paddingBottom: insets.bottom + 45 }]}>
                {/* Main Icon Container */}
                <View style={styles.mainIconContainer}>
                    <View style={styles.mainIconBg}>
                        <Ionicons name="location" size={48} color="#3F52FF" />
                    </View>
                </View>

                {/* Title */}
                <Text style={styles.title}>Enable Geo Location</Text>

                {/* Features List */}
                <View style={styles.featuresContainer}>
                    {features.map((feature, index) => (
                        <View key={index} style={styles.featureItem}>
                            {/* Feature Icon */}
                            <View style={styles.featureIconBg}>
                                <Ionicons
                                    name={feature.icon}
                                    size={18}
                                    color="#3F52FF"
                                />
                            </View>

                            {/* Feature Text */}
                            <Text style={styles.featureText}>{feature.title}</Text>
                        </View>
                    ))}
                </View>

                {/* Buttons */}
                <View style={styles.buttonsContainer}>
                    {/* Primary Button */}
                    <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={() => {
                            // TODO: Request location permission
                            navigation.navigate('SetupComplete');
                        }}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.primaryBtnText}>Turn Geo Location On</Text>
                    </TouchableOpacity>

                    {/* Secondary Button */}
                    <TouchableOpacity
                        style={styles.secondaryBtn}
                        onPress={() => {
                            // TODO: Skip for now, ask later
                            navigation.navigate('SetupComplete');
                        }}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.secondaryBtnText}>Maybe Later</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
        overflow: 'hidden',
    },
    bgGradient1: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
    },
    bgGradientOverlay: {
        position: 'absolute',
        top: 170,
        left: 0,
        right: 0,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingHorizontal: 12,
        paddingBottom: 45,
    },

    /* Main Icon Container */
    mainIconContainer: {
        marginBottom: 48,
        alignItems: 'center',
    },
    mainIconBg: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: 'rgba(255, 255, 255, 0.4)',
        alignItems: 'center',
        justifyContent: 'center',
    },

    /* Title */
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 24,
        lineHeight: 42,
        textAlign: 'center',
    },

    /* Features Container */
    featuresContainer: {
        width: 361,
        backgroundColor: 'rgba(255, 255, 255, 0.23)',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 20,
        gap: 16,
        marginBottom: 24,
    },

    /* Feature Item */
    featureItem: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
    },
    featureIconBg: {
        width: 34,
        height: 34,
        borderRadius: 8,
        backgroundColor: 'rgba(219, 234, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    featureText: {
        fontSize: 14,
        fontWeight: '500',
        color: 'rgba(255, 255, 255, 0.9)',
        flex: 1,
        lineHeight: 20,
    },

    /* Buttons Container */
    buttonsContainer: {
        width: '100%',
        gap: 8,
        alignItems: 'center',
    },

    /* Primary Button */
    primaryBtn: {
        width: '100%',
        height: 44,
        backgroundColor: '#3F52FF',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },

    /* Secondary Button */
    secondaryBtn: {
        width: '100%',
        height: 44,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    secondaryBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
});
