import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Image,
    Dimensions,
    Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import Constants from 'expo-constants';
import { RootStackParamList } from '../navigation';
import { useLocalization } from '../localization/LocalizationContext';
import { replacePrimaryColor, useTheme, withAlpha } from '../theme/ThemeContext';

import { Host, ContextMenu, Button as SwiftUIButton } from '@expo/ui/swift-ui';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/* ── SVG Icons ── */
const chevronLeftSvg = `<svg width="9" height="16" viewBox="0 0 9 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 1L1 8L8 15" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const moreIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 7C12.5523 7 13 6.55228 13 6C13 5.44772 12.5523 5 12 5C11.4477 5 11 5.44772 11 6C11 6.55228 11.4477 7 12 7ZM12 13C12.5523 13 13 12.5523 13 12C13 11.4477 12.5523 11 12 11C11.4477 11 11 11.4477 11 12C11 12.5523 11.4477 13 12 13ZM12 19C12.5523 19 13 18.5523 13 18C13 17.4477 12.5523 17 12 17C11.4477 17 11 17.4477 11 18C11 18.5523 11.4477 19 12 19Z" fill="#000000"/></svg>`;

const phoneSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.51667 9.49167C6.61667 11.675 8.325 13.375 10.5083 14.4833L12.3417 12.65C12.55 12.4417 12.8333 12.3667 13.0917 12.4417C13.9167 12.6917 14.7917 12.825 15.6667 12.825C16.125 12.825 16.5 13.2 16.5 13.6583V16.5C16.5 16.9583 16.125 17.3333 15.6667 17.3333C8.94167 17.3333 3.5 11.8917 3.5 5.16667C3.5 4.70833 3.875 4.33333 4.33333 4.33333H7.175C7.63333 4.33333 8.00833 4.70833 8.00833 5.16667C8.00833 6.05 8.14167 6.91667 8.39167 7.74167C8.45833 8 8.39167 8.275 8.18333 8.48333L6.35 10.3167L5.51667 9.49167Z" fill="white"/></svg>`;

const videoSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16.5 6.175V13.825C16.5 14.275 16.0083 14.5667 15.6083 14.35L12.8333 12.8333V7.16667L15.6083 5.65C16.0083 5.43333 16.5 5.725 16.5 6.175ZM4.33333 5.66667H11.1667C11.625 5.66667 12 6.04167 12 6.5V13.5C12 13.9583 11.625 14.3333 11.1667 14.3333H4.33333C3.875 14.3333 3.5 13.9583 3.5 13.5V6.5C3.5 6.04167 3.875 5.66667 4.33333 5.66667Z" fill="white"/></svg>`;

const mailSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16.5 5.66667C16.5 5.20833 16.125 4.83333 15.6667 4.83333H4.33333C3.875 4.83333 3.5 5.20833 3.5 5.66667V14.3333C3.5 14.7917 3.875 15.1667 4.33333 15.1667H15.6667C16.125 15.1667 16.5 14.7917 16.5 14.3333V5.66667ZM15.6667 5.66667L10 9.625L4.33333 5.66667H15.6667Z" fill="white"/></svg>`;

const userIdSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 10C12.3012 10 14.1667 8.13452 14.1667 5.83333C14.1667 3.53214 12.3012 1.66667 10 1.66667C7.69881 1.66667 5.83333 3.53214 5.83333 5.83333C5.83333 8.13452 7.69881 10 10 10Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 18.3333V16.6667C2.5 14.3655 4.36548 12.5 6.66667 12.5H13.3333C15.6345 12.5 17.5 14.3655 17.5 16.6667V18.3333" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const phoneSmallSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.6083 12.575C10.5583 13.625 8.94167 13.625 7.89167 12.575L4.925 9.60833C3.875 8.55833 3.875 6.94167 4.925 5.89167L5.51667 5.3L7.3 7.08333L6.70833 7.675C6.45833 7.925 6.45833 8.325 6.70833 8.575L8.925 10.7917C9.175 11.0417 9.575 11.0417 9.825 10.7917L10.4167 10.2L12.2 11.9833L11.6083 12.575Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.0833 9.66667L12.2 11.9833L10.4167 10.2L12.7333 8.31667C12.9417 8.14167 13.2417 8.14167 13.45 8.31667L14.0833 8.88333C14.325 9.125 14.325 9.50833 14.0833 9.66667Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.30005 7.08333L5.51672 5.3L6.82505 3.99167C7.03338 3.78333 7.36672 3.78333 7.57505 3.99167L9.16672 5.58333C9.37505 5.79167 9.37505 6.125 9.16672 6.33333L7.30005 7.08333Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const imagesSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15.8333 2.5H4.16667C3.24619 2.5 2.5 3.24619 2.5 4.16667V15.8333C2.5 16.7538 3.24619 17.5 4.16667 17.5H15.8333C16.7538 17.5 17.5 16.7538 17.5 15.8333V4.16667C17.5 3.24619 16.7538 2.5 15.8333 2.5Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.08333 8.33333C7.77369 8.33333 8.33333 7.77369 8.33333 7.08333C8.33333 6.39298 7.77369 5.83333 7.08333 5.83333C6.39298 5.83333 5.83333 6.39298 5.83333 7.08333C5.83333 7.77369 6.39298 8.33333 7.08333 8.33333Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.5 12.5L13.3333 8.33333L4.16667 17.5" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const linkSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.08333 10.9167C8.36667 10.2083 8.36667 9.08333 9.08333 8.36667L12.3583 5.09167C13.075 4.375 14.2 4.375 14.9167 5.09167C15.6333 5.80833 15.6333 6.93333 14.9167 7.65L11.6417 10.925C10.925 11.6417 9.8 11.6417 9.08333 10.9167Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.79995 5.83333L6.60828 4.64167C5.89161 3.925 4.76661 3.925 4.04995 4.64167C3.33328 5.35833 3.33328 6.48333 4.04995 7.2L5.24161 8.39167" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.7583 14.1667L12.95 15.3583C13.6667 16.075 14.7917 16.075 15.5083 15.3583C16.225 14.6417 16.225 13.5167 15.5083 12.8L14.3167 11.6083" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.43335 13.5667L13.5667 6.43335" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const fileTextSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.6667 2.5V5.83333C11.6667 6.05435 11.7545 6.26631 11.9107 6.42259C12.067 6.57887 12.279 6.66667 12.5 6.66667H15.8333" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.8333 7.5V15.8333C15.8333 16.0543 15.7455 16.2663 15.5893 16.4226C15.433 16.5789 15.221 16.6667 15 16.6667H5C4.77899 16.6667 4.56702 16.5789 4.41074 16.4226C4.25446 16.2663 4.16667 16.0543 4.16667 15.8333V4.16667C4.16667 3.94565 4.25446 3.73369 4.41074 3.57741C4.56702 3.42113 4.77899 3.33333 5 3.33333H11.6667L15.8333 7.5Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 10.8333H12.5" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 13.3333H12.5" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const chevronRightSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 12L10 8L6 4" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── Types ── */
type NavigationProp = StackNavigationProp<RootStackParamList, 'ChatProfile'>;
type ChatProfileRouteProp = RouteProp<RootStackParamList, 'ChatProfile'>;

interface ActionButtonProps {
    icon: string;
    label: string;
    onPress: () => void;
}

interface InfoRowProps {
    icon: string;
    label: string;
    value: string;
}

interface SharedContentRowProps {
    icon: string;
    label: string;
    count: number;
    onPress: () => void;
}

export default function ChatProfileScreen() {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<ChatProfileRouteProp>();
    const insets = useSafeAreaInsets();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();

    const { 
        name = 'Red Radisson', 
        avatarUrl, 
        isOnline = true,
        userId = 'redradison',
        phone = '+1 (555) 123-4567',
    } = route.params || {};

    const ActionButton: React.FC<ActionButtonProps> = ({ icon, label, onPress }) => (
        <TouchableOpacity style={styles.actionButton} onPress={onPress} activeOpacity={0.8}>
            <View style={[styles.actionIconContainer, { backgroundColor: primaryColor }]}>
                <SvgXml xml={icon} width={20} height={20} />
            </View>
            <Text style={styles.actionLabel}>{t(label)}</Text>
        </TouchableOpacity>
    );

    const InfoRow: React.FC<InfoRowProps> = ({ icon, label, value }) => (
        <View style={styles.infoRow}>
            <View style={[styles.infoIconContainer, { backgroundColor: withAlpha(primaryColor, 0.2) }]}>
                <SvgXml xml={replacePrimaryColor(icon, primaryColor)} width={20} height={20} />
            </View>
            <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>{t(label)}</Text>
                <Text style={styles.infoValue}>{value}</Text>
            </View>
        </View>
    );

    const SharedContentRow: React.FC<SharedContentRowProps> = ({ icon, label, count, onPress }) => (
        <TouchableOpacity style={styles.sharedRow} onPress={onPress} activeOpacity={0.7}>
            <View style={styles.sharedLeft}>
                <View style={[styles.infoIconContainer, { backgroundColor: withAlpha(primaryColor, 0.2) }]}>
                    <SvgXml xml={replacePrimaryColor(icon, primaryColor)} width={20} height={20} />
                </View>
                <Text style={styles.sharedLabel}>{t(label)}</Text>
            </View>
            <View style={styles.sharedRight}>
                <Text style={styles.sharedCount}>{count}</Text>
                <SvgXml xml={chevronRightSvg} width={16} height={16} />
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
                <View style={[styles.headerContent, isRTL && styles.headerContentRTL]}>
                    {/* Back Button */}
                    <TouchableOpacity 
                        style={styles.backButton} 
                        onPress={() => navigation.goBack()}
                        activeOpacity={0.7}
                    >
                        <SvgXml 
                            xml={chevronLeftSvg} 
                            width={9} 
                            height={16} 
                            style={isRTL ? { transform: [{ rotate: '180deg' }] } : undefined}
                        />
                    </TouchableOpacity>

                    {/* Spacer for center alignment */}
                    <View style={styles.headerSpacer} />

                    {/* More Options */}
                    {Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient' ? (
                        <Host style={styles.moreButtonHost}>
                            <ContextMenu activationMethod="singlePress">
                                <ContextMenu.Items>
                                    <SwiftUIButton systemImage="trash" onPress={() => console.log('Clear Chat')}>
                                        {t('Clear Chat')}
                                    </SwiftUIButton>
                                    <SwiftUIButton systemImage="bell.slash" onPress={() => console.log('Mute Notifications')}>
                                        {t('Mute Notifications')}
                                    </SwiftUIButton>
                                    <SwiftUIButton systemImage="flag" onPress={() => console.log('Report')}>
                                        {t('Report')}
                                    </SwiftUIButton>
                                    <SwiftUIButton role="destructive" systemImage="hand.raised" onPress={() => console.log('Block')}>
                                        {t('Block')}
                                    </SwiftUIButton>
                                </ContextMenu.Items>
                                <ContextMenu.Trigger>
                                    <View style={styles.moreButton}>
                                        <SvgXml xml={moreIconSvg} width={24} height={24} />
                                    </View>
                                </ContextMenu.Trigger>
                            </ContextMenu>
                        </Host>
                    ) : (
                        <TouchableOpacity style={styles.moreButton} activeOpacity={0.7}>
                            <SvgXml xml={moreIconSvg} width={24} height={24} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Avatar Section */}
                <View style={styles.avatarSection}>
                    <View style={styles.avatarContainer}>
                        {avatarUrl ? (
                            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                        ) : (
                            <View style={[styles.avatar, styles.avatarPlaceholder]}>
                                <Text style={styles.avatarInitials}>
                                    {name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text style={styles.name}>{name}</Text>
                    {isOnline && (
                        <Text style={styles.onlineStatus}>{t('Online')}</Text>
                    )}
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtonsContainer}>
                    <ActionButton 
                        icon={phoneSvg} 
                        label="Audio" 
                        onPress={() => console.log('Audio call')} 
                    />
                    <ActionButton 
                        icon={videoSvg} 
                        label="Video" 
                        onPress={() => console.log('Video call')} 
                    />
                    <ActionButton 
                        icon={mailSvg} 
                        label="Mail" 
                        onPress={() => console.log('Send mail')} 
                    />
                </View>

                {/* Contact Section */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>{t('Contact')}</Text>
                    <LinearGradient
                        colors={['rgba(250, 245, 255, 1)', 'rgba(239, 246, 255, 1)']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientCard}
                    >
                        <InfoRow 
                            icon={userIdSvg}
                            label="User ID"
                            value={userId}
                        />
                        <View style={styles.infoDivider} />
                        <InfoRow 
                            icon={phoneSmallSvg}
                            label="Phone"
                            value={phone}
                        />
                    </LinearGradient>
                </View>

                {/* Shared Content Section */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>{t('Shared Content')}</Text>
                    <LinearGradient
                        colors={['rgba(250, 245, 255, 1)', 'rgba(239, 246, 255, 1)']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientCard}
                    >
                        <SharedContentRow 
                            icon={imagesSvg}
                            label="Photos & Videos"
                            count={124}
                            onPress={() => console.log('Photos & Videos')}
                        />
                        <View style={styles.infoDivider} />
                        <SharedContentRow 
                            icon={linkSvg}
                            label="Links"
                            count={47}
                            onPress={() => console.log('Links')}
                        />
                        <View style={styles.infoDivider} />
                        <SharedContentRow 
                            icon={fileTextSvg}
                            label="Documents"
                            count={8}
                            onPress={() => console.log('Documents')}
                        />
                    </LinearGradient>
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
    header: {
        backgroundColor: '#FFFFFF',
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        height: 44,
    },
    headerContentRTL: {
        flexDirection: 'row-reverse',
    },
    backButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    headerSpacer: {
        flex: 1,
    },
    moreButtonHost: {
        width: 44,
        height: 44,
    },
    moreButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'flex-end',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 34,
    },
    avatarSection: {
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 16,
    },
    avatarContainer: {
        width: 64,
        height: 64,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: '#E0B8FF',
    },
    avatar: {
        width: 64,
        height: 64,
    },
    avatarPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarInitials: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },
    name: {
        marginTop: 8,
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#000000',
        lineHeight: 20,
    },
    onlineStatus: {
        marginTop: 4,
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1BCC5D',
        lineHeight: 19,
    },
    actionButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 24,
        marginBottom: 24,
    },
    actionButton: {
        alignItems: 'center',
        gap: 8,
    },
    actionIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionLabel: {
        fontSize: 13,
        fontFamily: 'Inter_400Regular',
        color: '#859BAB',
        lineHeight: 20,
    },
    sectionContainer: {
        marginHorizontal: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#000000',
        lineHeight: 20,
        marginBottom: 8,
    },
    gradientCard: {
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ECEFF2',
        padding: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    infoIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: '#DDE3E8',
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoTextContainer: {
        flex: 1,
        gap: 2,
    },
    infoLabel: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
        lineHeight: 15,
    },
    infoValue: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        lineHeight: 17,
    },
    infoDivider: {
        height: 1,
        backgroundColor: 'rgba(236, 239, 242, 0.6)',
        marginVertical: 8,
    },
    sharedRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    sharedLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    sharedRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    sharedLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        lineHeight: 17,
    },
    sharedCount: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#859BAB',
        lineHeight: 17,
    },
});
