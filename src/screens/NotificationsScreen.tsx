import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch as RNSwitch,
    Platform,
    Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import Constants from 'expo-constants';
import { Button, Host, Switch as SwiftUISwitch } from '@expo/ui/swift-ui';
import { frame, clipShape } from '@expo/ui/swift-ui/modifiers';

import { useLocalization } from '../localization/LocalizationContext';
import { RootStackParamList } from '../navigation';
import { useTheme } from '../theme/ThemeContext';

const { width } = Dimensions.get('window');

// SVG for the fallback back button
const backArrowSvg = `
<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M5 9L1 5L5 1" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

interface NotificationSetting {
    id: string;
    title: string;
    description: string;
    initialState: boolean;
}

export default function NotificationsScreen() {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const insets = useSafeAreaInsets();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();

    // State for toggles
    // In a real app, these initial values would likely come from a user preference store or API
    const [settings, setSettings] = useState<{ [key: string]: boolean }>({
        eventUpdates: true,
        messages: true,
        eventReminders: true,
        promotions: false,
        socialUpdates: true,
    });

    const setSwitchValue = (id: string, value: boolean) => {
        setSettings((prev) => ({ ...prev, [id]: value }));
    };

    const notificationItems: NotificationSetting[] = [
        {
            id: 'eventUpdates',
            title: t('Event Updates'),
            description: t('Get notified about upcoming events'),
            initialState: true,
        },
        {
            id: 'messages',
            title: t('Messages'),
            description: t('Notifications for new messages'),
            initialState: true,
        },
        {
            id: 'eventReminders',
            title: t('Event Reminders'),
            description: t('Reminders before events start'),
            initialState: true,
        },
        {
            id: 'promotions',
            title: t('Promotions'),
            description: t('Special offers and news'),
            initialState: false,
        },
        {
            id: 'socialUpdates',
            title: t('Social Updates'),
            description: t('Activity from your connections'),
            initialState: true,
        },
    ];

    const canUseSwiftUiBackButton = Platform.OS === 'ios';
    const canUseSwiftUiToggle = Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient';

    const handleBackPress = () => {
        // Back should return to the last visited screen.
        if (navigation.canGoBack()) {
            navigation.goBack();
            return;
        }

        // Fallback if there is no back stack.
        (navigation as any).navigate('Home');
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View
                style={[
                    styles.headerContainer,
                    { paddingTop: insets.top },
                ]}
            >
                {/* Background Image Placeholder - keeping consistent with other screens if needed, 
                    but relying on solid color or gradient as per design if no image provided. 
                    The design shows a header image. Assuming we use a similar style to SecurityScreen.
                */}
                <View style={[styles.headerBackground, { backgroundColor: primaryColor }]} />

                <View style={[styles.headerContent, isRTL && styles.headerContentRTL]}>
                    <View style={styles.headerSideSlot}>
                        {canUseSwiftUiBackButton ? (
                            <Host style={styles.swiftUiBackHost}>
                                <Button
                                    variant="glass"
                                    systemImage={isRTL ? 'chevron.right' : 'chevron.left'}
                                    modifiers={[
                                        frame({ width: 44, height: 44 }),
                                        clipShape('circle'),
                                    ]}
                                    onPress={handleBackPress}
                                />
                            </Host>
                        ) : (
                            <TouchableOpacity
                                style={styles.backButtonFallback}
                                onPress={handleBackPress}
                                activeOpacity={0.75}
                            >
                                <SvgXml xml={backArrowSvg} width={6} height={10} style={isRTL && { transform: [{ rotate: '180deg' }] }} />
                            </TouchableOpacity>
                        )}
                    </View>

                    <Text style={styles.headerTitle}>{t('Notifications')}</Text>

                    {/* Empty slot for balance */}
                    <View style={styles.headerSideSlot} />
                </View>
            </View>

            {/* Content */}
            <ScrollView
                style={styles.contentContainer}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.settingsCard}>
                    {notificationItems.map((item, index) => (
                        <View key={item.id} style={styles.settingRowContainer}>
                            <View
                                style={[
                                    styles.settingRow,
                                    isRTL && styles.settingRowRTL,
                                ]}
                            >
                                <View style={[styles.textContainer, isRTL && styles.textContainerRTL]}>
                                    <Text style={[styles.settingTitle, isRTL && styles.textAlignRight]}>
                                        {item.title}
                                    </Text>
                                    <Text style={[styles.settingDescription, isRTL && styles.textAlignRight]}>
                                        {item.description}
                                    </Text>
                                </View>

                                {canUseSwiftUiToggle ? (
                                    <Host style={styles.swiftUiToggleHost}>
                                        <SwiftUISwitch
                                            value={settings[item.id]}
                                            color={primaryColor}
                                            onValueChange={(value) => setSwitchValue(item.id, value)}
                                        />
                                    </Host>
                                ) : (
                                    <RNSwitch
                                        trackColor={{ false: '#767577', true: primaryColor }}
                                        thumbColor={Platform.OS === 'ios' ? '#FFFFFF' : '#f4f3f4'}
                                        ios_backgroundColor="#3e3e3e"
                                        onValueChange={(value) => setSwitchValue(item.id, value)}
                                        value={settings[item.id]}
                                    />
                                )}
                            </View>
                            {/* Add separator if not the last item */}
                            {index < notificationItems.length - 1 && <View style={styles.separator} />}
                        </View>
                    ))}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    headerContainer: {
        height: 132,
        width: '100%',
        position: 'relative',
        marginBottom: 24,
        justifyContent: 'flex-end',
        paddingBottom: 16,
    },
    headerBackground: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#3F52FF',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        width: '100%',
    },
    headerContentRTL: {
        flexDirection: 'row-reverse',
    },
    headerSideSlot: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    swiftUiBackHost: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    backButtonFallback: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: 18,
        color: '#FFFFFF',
        flex: 1,
        textAlign: 'center',
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: 16,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    settingsCard: {
        backgroundColor: '#F7F9FC', // Light background for the list
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ECEFF2',
        padding: 16,
    },
    settingRowContainer: {
        width: '100%',
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        minHeight: 60,
    },
    settingRowRTL: {
        flexDirection: 'row-reverse',
    },
    textContainer: {
        flex: 1,
        paddingRight: 16,
    },
    textContainerRTL: {
        paddingRight: 0,
        paddingLeft: 16,
    },
    textAlignRight: {
        textAlign: 'right',
    },
    settingTitle: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: 14,
        color: '#000000',
        marginBottom: 4,
    },
    settingDescription: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: 12,
        color: '#859BAB',
        lineHeight: 18,
    },
    swiftUiToggleHost: {
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 52,
        minHeight: 32,
    },
    separator: {
        height: 1,
        backgroundColor: '#ECEFF2',
        width: '100%',
    },
});
