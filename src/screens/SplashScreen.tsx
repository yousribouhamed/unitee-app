import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useTheme } from '../theme/ThemeContext';
import { SvgUri } from 'react-native-svg';

type NavigationProp = StackNavigationProp<RootStackParamList, 'Splash'>;

export default function SplashScreen() {
    const navigation = useNavigation<NavigationProp>();
    const { splashLogoUrl, refreshTheme } = useTheme();
    const [logoAspectRatio, setLogoAspectRatio] = useState(1);
    const [logoLoadFailed, setLogoLoadFailed] = useState(false);
    const [brandingResolved, setBrandingResolved] = useState(false);
    const isSvgLogo = Boolean(splashLogoUrl && /\.svg(\?|$)/i.test(splashLogoUrl));

    useEffect(() => {
        let cancelled = false;
        let timer: ReturnType<typeof setTimeout> | null = null;

        const bootstrap = async () => {
            // Try to refresh theme to get latest logo, but don't block
            const themePromise = refreshTheme().catch(() => undefined);
            
            // Wait for theme (max 500ms) to try to get portal logo
            await Promise.race([
                themePromise,
                new Promise<void>((resolve) => setTimeout(resolve, 500)),
            ]);
            
            if (cancelled) return;
            
            // Now show the logo (either portal logo or fallback)
            setBrandingResolved(true);

            // Navigate after 2 seconds display time
            timer = setTimeout(() => {
                if (!cancelled) {
                    navigation.replace('Onboarding');
                }
            }, 2000);
        };

        void bootstrap();

        return () => {
            cancelled = true;
            if (timer) {
                clearTimeout(timer);
            }
        };
    }, [navigation, refreshTheme]);

    useEffect(() => {
        setLogoLoadFailed(false);
        setLogoAspectRatio(1);
    }, [splashLogoUrl]);

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            {/* Centered App Icon */}
            {!brandingResolved ? null : splashLogoUrl && !logoLoadFailed ? (
                isSvgLogo ? (
                    <SvgUri
                        key={splashLogoUrl}
                        uri={splashLogoUrl}
                        width={100}
                        height={100}
                        onError={() => setLogoLoadFailed(true)}
                    />
                ) : (
                    <Image
                        key={splashLogoUrl}
                        source={{ uri: splashLogoUrl }}
                        style={[styles.logo, { width: 100 * logoAspectRatio }]}
                        resizeMode="contain"
                        onLoad={(event) => {
                            const source = event.nativeEvent.source;
                            if (source?.width && source?.height) {
                                setLogoAspectRatio(source.width / source.height);
                            }
                        }}
                        onError={() => setLogoLoadFailed(true)}
                    />
                )
            ) : (
                <Image
                    source={require('../../assets/app-icon-new.png')}
                    style={[styles.logo, { width: 100 }]}
                    resizeMode="contain"
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logo: {
        height: 100,
    },
});
