import React from 'react';
import { Platform } from 'react-native';
import HomeScreen from '../screens/HomeScreen';
import ExploreScreen from '../screens/ExploreScreen';
import ChatScreen from '../screens/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

// Expo SDK 54 ships react-native-screens exposing BottomTabs/BottomTabsScreen.
// React Navigation native tabs expects Tabs.Host/Tabs.Screen.
const screensCompat = require('react-native-screens') as {
    Tabs?: {
        Host: React.ComponentType<any>;
        Screen: React.ComponentType<any>;
    };
    BottomTabs?: React.ComponentType<any>;
    BottomTabsScreen?: React.ComponentType<any>;
};

if (!screensCompat.Tabs && screensCompat.BottomTabs && screensCompat.BottomTabsScreen) {
    const BottomTabsScreenComponent = screensCompat.BottomTabsScreen as React.ComponentType<any>;

    const CompatTabScreen = React.forwardRef<any, any>((props, ref) => {
        const resolvePlatformIcon = (icon: any) => {
            if (!icon || typeof icon !== 'object') {
                return icon;
            }

            if ('ios' in icon || 'android' in icon || 'shared' in icon) {
                if (Platform.OS === 'ios') {
                    return icon.ios ?? icon.shared;
                }

                if (Platform.OS === 'android') {
                    return icon.android ?? icon.shared;
                }

                return icon.shared ?? icon.ios ?? icon.android;
            }

            return icon;
        };

        const normalizeIcon = (icon: any) => {
            const resolved = resolvePlatformIcon(icon);

            if (!resolved || typeof resolved !== 'object') {
                return undefined;
            }

            if (
                'sfSymbolName' in resolved ||
                'imageSource' in resolved ||
                'templateSource' in resolved
            ) {
                return resolved;
            }

            if (resolved.type === 'sfSymbol' && resolved.name) {
                return { sfSymbolName: resolved.name };
            }

            if (resolved.type === 'imageSource' && resolved.imageSource) {
                return { imageSource: resolved.imageSource };
            }

            if (resolved.type === 'templateSource' && resolved.templateSource) {
                return { templateSource: resolved.templateSource };
            }

            if (resolved.type === 'image' && resolved.source) {
                return { imageSource: resolved.source };
            }

            return undefined;
        };

        return React.createElement(BottomTabsScreenComponent, {
            ref,
            ...props,
            icon: normalizeIcon(props.icon),
            selectedIcon: normalizeIcon(props.selectedIcon),
        });
    });

    CompatTabScreen.displayName = 'CompatTabScreen';

    screensCompat.Tabs = {
        Host: screensCompat.BottomTabs,
        Screen: CompatTabScreen,
    };
}

const { createNativeBottomTabNavigator } = require('@react-navigation/bottom-tabs/unstable') as typeof import('@react-navigation/bottom-tabs/unstable');

type HomeTabsParamList = {
    HomeTab: { activateSearchAt?: number } | undefined;
    ExploreTab: { activateSearchAt?: number } | undefined;
    ChatTab: { activateSearchAt?: number } | undefined;
    ProfileTab: { activateSearchAt?: number } | undefined;
};

const Tabs = createNativeBottomTabNavigator<HomeTabsParamList>();

const tabIcon = (activeSymbol: string, inactiveSymbol: string) => {
    return ({ focused }: { focused: boolean }) => {
        if (Platform.OS === 'ios') {
            // Legacy icon format expected by Expo SDK 54 react-native-screens.
            return { sfSymbolName: focused ? activeSymbol : inactiveSymbol } as any;
        }

        return { imageSource: require('../../assets/favicon.png') } as any;
    };
};

export default function HomeTabsNavigator() {
    const { t, language } = useLocalization();
    const { primaryColor } = useTheme();
    return (
        <Tabs.Navigator
            screenOptions={{
                headerShown: false,
                tabBarLabelStyle: {
                    fontSize: language === 'ar' ? 10 : 11,
                    fontFamily: 'InstrumentSans_600SemiBold',
                },
                tabBarActiveTintColor: primaryColor,
                tabBarInactiveTintColor: '#516778',
                tabBarStyle: {
                    backgroundColor: 'rgba(255,255,255,0.85)',
                },
                tabBarBlurEffect: 'systemMaterial',
            }}
        >
            <Tabs.Screen
                name="HomeTab"
                component={HomeScreen}
                options={{
                    title: t('Home'),
                    tabBarIcon: tabIcon('house.fill', 'house'),
                }}
            />
            <Tabs.Screen
                name="ExploreTab"
                component={ExploreScreen}
                options={{
                    title: t('Explore'),
                    tabBarIcon: tabIcon('safari.fill', 'safari'),
                }}
            />
            <Tabs.Screen
                name="ChatTab"
                component={ChatScreen}
                options={{
                    title: t('Chat'),
                    tabBarIcon: tabIcon('message.fill', 'message'),
                }}
            />
            <Tabs.Screen
                name="ProfileTab"
                component={ProfileScreen}
                options={{
                    title: t('Profile'),
                    tabBarIcon: tabIcon('person.crop.circle.fill', 'person.crop.circle'),
                }}
            />
        </Tabs.Navigator>
    );
}
