import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Animated,
    Dimensions,
    Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import MaskedView from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { easeGradient } from 'react-native-easing-gradient';
import { Host, Button } from '@expo/ui/swift-ui';
import { frame, clipShape } from '@expo/ui/swift-ui/modifiers';
import { RootStackParamList } from '../navigation';
import { useTheme, withAlpha } from '../theme/ThemeContext';
import TicketBottomSheet from '../components/TicketBottomSheet';
import { useLocalization } from '../localization/LocalizationContext';
import { useData } from '../services/DataContext';

/* ── SVG Icons ── */
const backIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 18L9 12L15 6" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const userAvatarSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_366_475)"><path d="M8 8C10.21 8 12 6.21 12 4C12 1.79 10.21 0 8 0C5.79 0 4 1.79 4 4C4 6.21 5.79 8 8 8ZM8 10C5.33 10 0 11.34 0 14V16H16V14C16 11.34 10.67 10 8 10Z" fill="#668091"/></g><defs><clipPath id="clip0_366_475"><rect width="16" height="16" fill="white"/></clipPath></defs></svg>`;

const calendarIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15.8333 3.33333H4.16667C3.24619 3.33333 2.5 4.07952 2.5 5V16.6667C2.5 17.5871 3.24619 18.3333 4.16667 18.3333H15.8333C16.7538 18.3333 17.5 17.5871 17.5 16.6667V5C17.5 4.07952 16.7538 3.33333 15.8333 3.33333Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.3333 1.66667V5" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.66667 1.66667V5" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 8.33333H17.5" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const mapPinIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 8.33333C17.5 14.1667 10 19.1667 10 19.1667C10 19.1667 2.5 14.1667 2.5 8.33333C2.5 6.34421 3.29018 4.43655 4.6967 3.03003C6.10322 1.62351 8.01088 0.833332 10 0.833332C11.9891 0.833332 13.8968 1.62351 15.3033 3.03003C16.7098 4.43655 17.5 6.34421 17.5 8.33333Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 10.8333C11.3807 10.8333 12.5 9.71405 12.5 8.33333C12.5 6.95262 11.3807 5.83333 10 5.83333C8.61929 5.83333 7.5 6.95262 7.5 8.33333C7.5 9.71405 8.61929 10.8333 10 10.8333Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const externalLinkSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 8.66667V12.6667C12 13.0203 11.8595 13.3594 11.6095 13.6095C11.3594 13.8595 11.0203 14 10.6667 14H3.33333C2.97971 14 2.64057 13.8595 2.39052 13.6095C2.14048 13.3594 2 13.0203 2 12.6667V5.33333C2 4.97971 2.14048 4.64057 2.39052 4.39052C2.64057 4.14048 2.97971 4 3.33333 4H7.33333" stroke="#668091" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 2H14V6" stroke="#668091" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.66667 9.33333L14 2" stroke="#668091" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ticketIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.5 10C12.5 8.61929 13.6193 7.5 15 7.5V5C15 4.33696 14.7366 3.70107 14.2678 3.23223C13.7989 2.76339 13.163 2.5 12.5 2.5H4.16667C3.50362 2.5 2.86774 2.76339 2.3989 3.23223C1.93006 3.70107 1.66667 4.33696 1.66667 5V15C1.66667 15.663 1.93006 16.2989 2.3989 16.7678C2.86774 17.2366 3.50362 17.5 4.16667 17.5H12.5C13.163 17.5 13.7989 17.2366 14.2678 16.7678C14.7366 16.2989 15 15.663 15 15V12.5C13.6193 12.5 12.5 11.3807 12.5 10Z" stroke="#3F52FF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.25 2.5V17.5" stroke="#3F52FF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3.33 3.33"/><path d="M15 5H17.5C17.721 5 17.933 5.0878 18.0893 5.24408C18.2455 5.40036 18.3333 5.61232 18.3333 5.83333V14.1667C18.3333 14.3877 18.2455 14.5996 18.0893 14.7559C17.933 14.9122 17.721 15 17.5 15H15" stroke="#3F52FF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const withPrimary = (xml: string, primaryColor: string) => xml.replace(/#3F52FF/gi, primaryColor);

const alertCircleIconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="8" x2="12" y2="12" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const { width } = Dimensions.get('window');

// Placeholder for the main event image
const eventImage = require('../../assets/onboarding_bg.png'); // Using onboarding bg as placeholder if detailed one is not available

export default function GeneralEventDetailsScreen() {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const route = useRoute<any>();
    const insets = useSafeAreaInsets();
    const { primaryColor } = useTheme();
    const { events, setEventAttendance } = useData();
    const { t } = useLocalization();
    const [activeTab, setActiveTab] = useState<'Overview' | 'Slido'>('Overview');
    const [isTicketSheetVisible, setIsTicketSheetVisible] = useState(false);
    const params = route.params as RootStackParamList['GeneralEventDetails'] | undefined;
    const eventId = (params as any)?.id as string | undefined;
    const isCancelled = (route.params as { isCancelled?: boolean } | undefined)?.isCancelled ?? false;
    const canUseSwiftUiBackButton = Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient';

    const title = params?.title || 'Community Meetup: Innovation Summit 2024';
    const description =
        params?.description ||
        'Lorem ipsum dolor sit amet consectetur. Phasellus eget tortor vel facilisis lectus turpis sollicitudin semper morbi. Vitae quam in egestas augue risus ac gravida et.';
    const dateLabel = params?.dateLabel || 'Saturday, December 28, 2024';
    const timeLabel = params?.time || '7:00 PM (+1 GMT)';
    const locationLabel = params?.location || 'Dubai Convention Center, Hall 3';
    
    // Find the event from global context to get synced data
    const eventFromContext = events.find(e => e.id === eventId || e.title === title);
    
    // Always prioritize global context data for persistence across navigation
    const hasBooked = eventFromContext?.isAttending ?? Boolean((params as any)?.isAttending) ?? false;
    const currentAttendees = eventFromContext?.attendees ?? params?.attendees ?? 0;
    const maxSignups = eventFromContext?.maxSignups ?? params?.maxSignups ?? 100;
    const ticketCapacity = Math.max(100, maxSignups || 100);
    const ticketRatio = Math.max(0, Math.min(1, (currentAttendees || 0) / ticketCapacity));
    const eventHeaderImage = params?.image || eventImage;
    const resolvedEventId = eventId || events.find((event) => event.title === title)?.id;
    const scrollY = useRef(new Animated.Value(0)).current;
    const compactHeaderProgress = useRef(new Animated.Value(0)).current;
    const compactHeaderVisible = useRef(false);
    const { colors, locations } = easeGradient({
        colorStops: {
            1: { color: 'transparent' },
            0.56: { color: '#000000' },
            0: { color: '#000000' },
        },
    });
    const largeTitleOpacity = scrollY.interpolate({
        inputRange: [0, 72],
        outputRange: [1, 0],
        extrapolate: 'clamp',
    });
    const largeTitleTranslateY = scrollY.interpolate({
        inputRange: [0, 90],
        outputRange: [0, -8],
        extrapolate: 'clamp',
    });
    const blurOverlayOpacity = scrollY.interpolate({
        inputRange: [0, 130],
        outputRange: [0.2, 1],
        extrapolate: 'clamp',
    });
    const blurBaseOpacity = scrollY.interpolate({
        inputRange: [0, 140],
        outputRange: [0.25, 1],
        extrapolate: 'clamp',
    });
    const blurStrongOpacity = scrollY.interpolate({
        inputRange: [0, 140],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });
    const gradientOverlayOpacity = scrollY.interpolate({
        inputRange: [0, 130],
        outputRange: [0.25, 0.9],
        extrapolate: 'clamp',
    });
    const compactHeaderTranslateY = compactHeaderProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [-10, 0],
    });

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            <Animated.ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    {
                        useNativeDriver: true,
                        listener: (event: any) => {
                            const nextVisible = event?.nativeEvent?.contentOffset?.y > 74;
                            if (nextVisible !== compactHeaderVisible.current) {
                                compactHeaderVisible.current = nextVisible;
                                Animated.spring(compactHeaderProgress, {
                                    toValue: nextVisible ? 1 : 0,
                                    damping: 20,
                                    stiffness: 180,
                                    mass: 0.9,
                                    useNativeDriver: true,
                                }).start();
                            }
                        },
                    },
                )}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 116 }]}
            >
                <View style={styles.headerImageContainer}>
                    <View style={styles.headerImageClip}>
                        <Image source={eventHeaderImage} style={styles.headerImage} resizeMode="cover" />
                    </View>
                </View>

                <View style={styles.bodyContent}>
                    <Animated.Text
                        style={[styles.title, { opacity: largeTitleOpacity, transform: [{ translateY: largeTitleTranslateY }] }]}
                    >
                        {title}
                    </Animated.Text>

                    <View style={styles.tabsContainer}>
                        <TouchableOpacity
                            style={[
                                styles.tabButton,
                                activeTab === 'Overview' && styles.activeTabButton,
                            ]}
                            onPress={() => setActiveTab('Overview')}
                        >
                            <Text
                                style={[
                                    styles.tabText,
                                    activeTab === 'Overview' && styles.activeTabText,
                                    activeTab === 'Overview' && { color: primaryColor },
                                ]}
                            >
                                Overview
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.tabButton,
                                activeTab === 'Slido' && styles.activeTabButton,
                            ]}
                            onPress={() => setActiveTab('Slido')}
                        >
                            <Text
                                style={[
                                    styles.tabText,
                                    activeTab === 'Slido' && styles.activeTabText,
                                    activeTab === 'Slido' && { color: primaryColor },
                                ]}
                            >
                                Slido
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {activeTab === 'Overview' ? (
                        <>
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>About Event</Text>
                                <Text style={styles.descriptionText}>{description}</Text>
                            </View>

                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Hosted By</Text>
                                <View style={styles.hostRow}>
                                    <View style={styles.hostAvatar}>
                                        <SvgXml xml={userAvatarSvg} width={16} height={16} />
                                    </View>
                                    <Text style={styles.hostName}>Unitee Social Team</Text>
                                </View>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.infoCard}>
                                <View style={styles.infoRow}>
                                    <View style={[styles.infoIconBox, { backgroundColor: withAlpha(primaryColor, 0.2) }]}>
                                        <SvgXml xml={withPrimary(calendarIconSvg, primaryColor)} width={20} height={20} />
                                    </View>
                                    <View>
                                        <Text style={styles.infoTitle}>{dateLabel}</Text>
                                        <Text style={styles.infoSubtitle}>{timeLabel}</Text>
                                    </View>
                                </View>

                                <View style={styles.infoRow}>
                                    <View style={[styles.infoIconBox, { backgroundColor: withAlpha(primaryColor, 0.2) }]}>
                                        <SvgXml xml={withPrimary(mapPinIconSvg, primaryColor)} width={20} height={20} />
                                    </View>
                                    <View>
                                        <Text style={styles.infoTitle}>{locationLabel}</Text>
                                        <TouchableOpacity style={styles.viewMapButton} activeOpacity={0.7}>
                                            <Text style={styles.viewMapText}>View on Map</Text>
                                            <SvgXml xml={externalLinkSvg} width={16} height={16} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.ticketCard}>
                                <View style={styles.ticketHeader}>
                                    <View style={styles.ticketInfo}>
                                        <View style={[styles.infoIconBox, { backgroundColor: withAlpha(primaryColor, 0.2) }]}>
                                            <SvgXml xml={withPrimary(ticketIconSvg, primaryColor)} width={20} height={20} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.ticketTitle}>Tickets available</Text>
                                            <View style={styles.progressBarContainer}>
                                                <View
                                                    style={[
                                                        styles.progressBarFill,
                                                        { width: `${ticketRatio * 100}%`, backgroundColor: primaryColor },
                                                    ]}
                                                />
                                            </View>
                                        </View>
                                    </View>
                                    <View style={[styles.ticketBadge, { backgroundColor: primaryColor }]}>
                                        <Text style={styles.ticketBadgeText}>{`${currentAttendees}/${ticketCapacity}`}</Text>
                                    </View>
                                </View>
                            </View>
                        </>
                    ) : (
                        <View style={styles.placeholderContainer}>
                            <Text style={styles.placeholderText}>Slido content goes here</Text>
                        </View>
                    )}
                </View>
            </Animated.ScrollView>

            <Animated.View pointerEvents="none" style={[styles.stickyTopOverlay, { opacity: blurOverlayOpacity }]}>
                <MaskedView
                    style={StyleSheet.absoluteFillObject}
                    maskElement={
                        <LinearGradient
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            colors={colors as any}
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            locations={locations as any}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0, y: 1 }}
                            style={StyleSheet.absoluteFillObject}
                        />
                    }
                >
                    <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: blurBaseOpacity }]}>
                        <BlurView
                            intensity={18}
                            tint={Platform.OS === 'ios' ? 'systemChromeMaterialDark' : 'dark'}
                            style={StyleSheet.absoluteFillObject}
                        />
                    </Animated.View>
                    <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: blurStrongOpacity }]}>
                        <BlurView
                            intensity={54}
                            tint={Platform.OS === 'ios' ? 'systemChromeMaterialDark' : 'dark'}
                            style={StyleSheet.absoluteFillObject}
                        />
                    </Animated.View>
                </MaskedView>
                <Animated.View style={[styles.stickyGradientOverlay, { opacity: gradientOverlayOpacity }]}>
                    <LinearGradient
                        colors={['rgba(0,0,0,0.22)', 'rgba(0,0,0,0.08)', 'rgba(0,0,0,0)']}
                        locations={[0, 0.45, 1]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                        style={StyleSheet.absoluteFillObject}
                    />
                </Animated.View>
            </Animated.View>

            <Animated.View
                pointerEvents="none"
                style={[
                    styles.compactHeader,
                    { top: insets.top + 5, opacity: compactHeaderProgress, transform: [{ translateY: compactHeaderTranslateY }] },
                ]}
            >
                <Text numberOfLines={1} style={styles.compactHeaderTitle}>
                    {title}
                </Text>
            </Animated.View>

            {canUseSwiftUiBackButton ? (
                <Host style={[styles.swiftUiBackHost, { top: insets.top + 5 }]}>
                    <Button
                        variant="glass"
                        systemImage="chevron.left"
                        modifiers={[frame({ width: 44, height: 44 }), clipShape('circle')]}
                        onPress={() => navigation.goBack()}
                    />
                </Host>
            ) : (
                <TouchableOpacity
                    style={[styles.backButton, { top: insets.top + 10 }]}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.8}
                >
                    <SvgXml xml={backIconSvg} width={24} height={24} />
                </TouchableOpacity>
            )}

            <View style={[styles.bottomContainer, { paddingBottom: insets.bottom + 16 }]}>
                {isCancelled ? (
                    <View style={styles.cancelledButton}>
                        <SvgXml xml={alertCircleIconSvg} width={20} height={20} style={{ marginRight: 8 }} />
                        <Text style={styles.cancelledButtonText}>{t('This event has been cancelled by the host')}</Text>
                    </View>
                ) : !hasBooked ? (
                    <TouchableOpacity
                        style={[styles.bookButton, { backgroundColor: primaryColor }]}
                        activeOpacity={0.8}
                        onPress={() => setIsTicketSheetVisible(true)}
                    >
                        <Text style={styles.bookButtonText}>{t('Book Ticket')}</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.bookedButtonsRow}>
                        <TouchableOpacity
                            style={styles.cancelButton}
                            activeOpacity={0.8}
                            onPress={() => {
                                if (resolvedEventId) {
                                    void setEventAttendance(resolvedEventId, false);
                                }
                            }}
                        >
                            <Text style={styles.cancelButtonText}>{t('Cancel Booking')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.viewTicketButton, { backgroundColor: primaryColor }]}
                            activeOpacity={0.8}
                            onPress={() => setIsTicketSheetVisible(true)}
                        >
                            <Text style={styles.viewTicketButtonText}>{t('View Ticket')}</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            <TicketBottomSheet
                isVisible={isTicketSheetVisible}
                onClose={() => {
                    setIsTicketSheetVisible(false);
                    if (!hasBooked && resolvedEventId) {
                        void setEventAttendance(resolvedEventId, true);
                    }
                }}
                eventTitle={title}
                eventDate={dateLabel}
                eventTime={timeLabel}
                eventLocation={locationLabel}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    headerImageContainer: {
        width: '100%',
        height: 348, // Matches Figma design
        position: 'relative',
    },
    headerImageClip: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 24,
        overflow: 'hidden',
    },
    headerImage: {
        width: '100%',
        height: '100%',
    },
    stickyTopOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 138,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        overflow: 'hidden',
        zIndex: 8,
    },
    topProgressiveBlur: {
        position: 'relative',
        height: 138,
        zIndex: 8,
        overflow: 'hidden',
    },
    stickyGradientOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    compactHeader: {
        position: 'absolute',
        left: 72,
        right: 16,
        height: 44,
        justifyContent: 'center',
        zIndex: 9,
    },
    compactHeaderTitle: {
        fontSize: 16,
        fontFamily: 'SF Pro Display',
        fontWeight: '800',
        color: '#FFFFFF',
    },
    backButton: {
        position: 'absolute',
        left: 16,
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    swiftUiBackHost: {
        position: 'absolute',
        left: 16,
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    scrollContent: {
        backgroundColor: '#FFFFFF',
    },
    bodyContent: {
        paddingHorizontal: 16,
        paddingTop: 32,
    },
    title: {
        fontSize: 20,
        fontFamily: 'SF Pro Display',
        fontWeight: '800',
        color: '#000000',
        marginBottom: 24,
        lineHeight: 28,
    },
    tabsContainer: {
        flexDirection: 'row',
        backgroundColor: '#F5F5F5', // Light gray background for tabs
        borderRadius: 8,
        padding: 4,
        marginBottom: 24,
    },
    tabButton: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 6,
    },
    activeTabButton: {
        backgroundColor: '#FFFFFF',
        shadowColor: 'rgba(0,0,0,0.05)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 4,
        elevation: 1,
    },
    tabText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    activeTabText: {
        color: '#3F52FF',
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    section: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
        marginBottom: 8,
    },
    descriptionText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#000000',
        lineHeight: 22,
    },
    hostRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    hostAvatar: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: '#F0F0F0', // Placeholder bg
        justifyContent: 'center',
        alignItems: 'center',
    },
    hostName: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    divider: {
        height: 1,
        backgroundColor: '#ECEFF2',
        marginVertical: 16,
    },
    infoCard: {
        backgroundColor: '#FAFAFA', // Slight gradient logic simulated with plain color or keep generic
        // Figma uses linear-gradient(to right, #faf5ff, #eff6ff)
        // Since React Native linear gradient is complex for borders/bg, creating a view wrapper if precise or just a light bg
        // Let's use a View with a light background color close to the average
        borderWidth: 1,
        borderColor: '#ECEFF2',
        borderRadius: 12,
        padding: 12,
        gap: 12,
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        width: '100%',
    },
    infoIconBox: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: '#BED7FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        marginBottom: 2,
    },
    infoSubtitle: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    viewMapButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    viewMapText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    ticketCard: {
        backgroundColor: '#FAFAFA', // Similar light bg
        borderWidth: 1,
        borderColor: '#ECEFF2',
        borderRadius: 12,
        padding: 12,
    },
    ticketHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
    },
    ticketInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
    },
    ticketTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        marginBottom: 8,
    },
    progressBarContainer: {
        height: 6,
        backgroundColor: '#D5DDE2',
        borderRadius: 3,
        overflow: 'hidden',
        width: '90%', // Limit width slightly
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#3F52FF',
        borderRadius: 3,
    },
    ticketBadge: {
        backgroundColor: '#3F52FF',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    ticketBadgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    placeholderContainer: {
        padding: 20,
        alignItems: 'center',
    },
    placeholderText: {
        color: '#668091',
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
    },
    bottomContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#ECEFF2',
    },
    bookButton: {
        backgroundColor: '#3F52FF',
        height: 48, // Standard touch target
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bookButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    bookedButtonsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        height: 44,
        borderRadius: 8,
        backgroundColor: '#E22023', // Error color
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    viewTicketButton: {
        flex: 1,
        height: 44,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    viewTicketButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    cancelledButton: {
        width: '100%',
        height: 48,
        borderRadius: 12,
        backgroundColor: '#E22023', // Error color
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    cancelledButtonText: {
        color: '#FFFFFF',
        fontSize: 14, // Slightly smaller to fit text
        fontFamily: 'InstrumentSans_600SemiBold',
    },
});
