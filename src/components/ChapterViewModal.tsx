import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    ScrollView,
    Image,
    Animated,
    Dimensions,
    Switch,
    Linking,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';
import { Chapter } from '../services/DataContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/* ── SVG Icons ── */
const chevronLeftSvg = `<svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.5 15L1.5 8L8.5 1" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const chevronUpSvg = `<svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 6.5L6 1.5L11 6.5" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const chevronDownSvg = `<svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1.5L6 6.5L11 1.5" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const externalLinkSvg = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.5 7.58333V11.0833C10.5 11.3928 10.3771 11.6895 10.1583 11.9083C9.93951 12.1271 9.64275 12.25 9.33333 12.25H2.91667C2.60725 12.25 2.31049 12.1271 2.0917 11.9083C1.87292 11.6895 1.75 11.3928 1.75 11.0833V4.66667C1.75 4.35725 1.87292 4.06049 2.0917 3.8417C2.31049 3.62292 2.60725 3.5 2.91667 3.5H6.41667M8.75 1.75H12.25M12.25 1.75V5.25M12.25 1.75L5.83333 8.16667" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const userAvatarSvg = `<svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="0.5" y="0.5" width="43" height="43" rx="21.5" stroke="#D5DDE2"/><path d="M22 22C24.2091 22 26 20.2091 26 18C26 15.7909 24.2091 14 22 14C19.7909 14 18 15.7909 18 18C18 20.2091 19.7909 22 22 22Z" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 30C15 27.2386 18.134 25 22 25C25.866 25 29 27.2386 29 30" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const defaultChapterImage = require('../../assets/onboarding_bg.png');

interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: 'Chapter Lead' | 'Co-Lead' | 'Member';
}

interface ChapterViewModalProps {
    visible: boolean;
    chapter: Chapter | null;
    chapters?: Chapter[];
    onClose: () => void;
    onEdit?: () => void;
    onNavigate?: (chapter: Chapter) => void;
}

export default function ChapterViewModal({
    visible,
    chapter,
    chapters = [],
    onClose,
    onEdit,
    onNavigate,
}: ChapterViewModalProps) {
    const { t } = useLocalization();
    const { primaryColor } = useTheme();
    const slideAnim = useRef(new Animated.Value(SCREEN_WIDTH)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;

    // Notification toggle states
    const [enableNotifications, setEnableNotifications] = useState(false);
    const [autoNotifyEvents, setAutoNotifyEvents] = useState(true);
    const [autoNotifyUpdates, setAutoNotifyUpdates] = useState(false);
    const [autoNotifyAnnouncements, setAutoNotifyAnnouncements] = useState(true);

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            slideAnim.setValue(SCREEN_WIDTH);
            backdropAnim.setValue(0);
        }
    }, [visible]);

    const handleClose = () => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: SCREEN_WIDTH,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(backdropAnim, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }),
        ]).start(() => {
            onClose();
        });
    };

    if (!chapter) return null;

    // Navigation helpers
    const currentIndex = chapters.findIndex(c => c.id === chapter.id);
    const canGoUp = currentIndex > 0;
    const canGoDown = currentIndex < chapters.length - 1;

    const handlePrev = () => {
        if (canGoUp && onNavigate) onNavigate(chapters[currentIndex - 1]);
    };
    const handleNext = () => {
        if (canGoDown && onNavigate) onNavigate(chapters[currentIndex + 1]);
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
    };

    // Chapter data — use real fields where available, mock where not yet available
    const chapterId = `CH${chapter.id.substring(0, 3).toUpperCase()}`;
    const locationText = chapter.location
        || (chapter.city && chapter.country ? `${chapter.city}, ${chapter.country}` : chapter.country || '');
    const imageSource = chapter.localImage || (chapter.image ? { uri: chapter.image } : defaultChapterImage);

    // Mock data for fields not yet in the Chapter interface
    const mockTeamMembers: TeamMember[] = [
        { id: '1', name: 'Danish', email: 'danish.rasmussen@example.com', role: 'Member' },
        { id: '2', name: 'Hamid', email: 'hamid.zahed@example.com', role: 'Co-Lead' },
        { id: '3', name: 'Yousri', email: 'yybouhamed@gmail.com', role: 'Chapter Lead' },
    ];

    const handleViewOnMaps = () => {
        const query = encodeURIComponent(locationText || chapter.chapterName);
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
    };

    const getRoleBadgeStyle = (role: string) => {
        switch (role) {
            case 'Chapter Lead':
                return { backgroundColor: primaryColor };
            case 'Co-Lead':
                return { backgroundColor: '#6941C6' };
            case 'Member':
            default:
                return { backgroundColor: '#667085' };
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={handleClose}
        >
            {/* Backdrop */}
            <Animated.View
                style={[styles.backdrop, { opacity: backdropAnim }]}
            >
                <TouchableOpacity
                    style={StyleSheet.absoluteFill}
                    activeOpacity={1}
                    onPress={handleClose}
                />
            </Animated.View>

            {/* Sliding Panel */}
            <Animated.View
                style={[
                    styles.panel,
                    { transform: [{ translateX: slideAnim }] },
                ]}
            >
                {/* ─── Top Navigation Bar ─── */}
                <View style={styles.navBar}>
                    <TouchableOpacity onPress={handleClose} style={styles.navBackButton}>
                        <SvgXml xml={chevronLeftSvg} width={10} height={16} />
                    </TouchableOpacity>
                    <View style={styles.navRightButtons}>
                        <TouchableOpacity
                            onPress={handlePrev}
                            style={[styles.navArrowButton, !canGoUp && styles.navArrowDisabled]}
                            disabled={!canGoUp}
                        >
                            <SvgXml xml={chevronUpSvg} width={12} height={8} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={handleNext}
                            style={[styles.navArrowButton, !canGoDown && styles.navArrowDisabled]}
                            disabled={!canGoDown}
                        >
                            <SvgXml xml={chevronDownSvg} width={12} height={8} />
                        </TouchableOpacity>
                    </View>
                </View>

                <ScrollView
                    style={styles.scrollView}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* ─── Chapter Image ─── */}
                    <View style={styles.imageContainer}>
                        <Image source={imageSource} style={styles.chapterImage} resizeMode="cover" />
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.7)']}
                            style={styles.imageGradient}
                        >
                            <View style={styles.imageOverlayContent}>
                                <View>
                                    <Text style={styles.chapterName}>{chapter.chapterName}</Text>
                                    <Text style={styles.chapterCountry}>{locationText}</Text>
                                </View>
                                {onEdit && (
                                    <TouchableOpacity
                                        onPress={onEdit}
                                        style={[styles.editButton, { backgroundColor: primaryColor }]}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={styles.editButtonText}>{t('Edit')}</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </LinearGradient>
                    </View>

                    {/* ─── Basic Information ─── */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{t('Basic Information')}</Text>
                        <View style={styles.infoGrid}>
                            <View style={styles.infoItem}>
                                <Text style={styles.infoLabel}>{t('Chapter ID')}</Text>
                                <Text style={styles.infoValue}>{chapterId}</Text>
                            </View>
                            <View style={styles.infoItem}>
                                <Text style={styles.infoLabel}>{t('Sort Order')}</Text>
                                <Text style={styles.infoValue}>1</Text>
                            </View>
                            <View style={styles.infoItem}>
                                <Text style={styles.infoLabel}>{t('Created')}</Text>
                                <Text style={styles.infoValue}>11/28/2025</Text>
                            </View>
                            <View style={styles.infoItem}>
                                <Text style={styles.infoLabel}>{t('Last Updated')}</Text>
                                <Text style={styles.infoValue}>{formatDate(new Date().toISOString())}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* ─── Venue Information ─── */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeaderRow}>
                            <Text style={styles.sectionTitle}>{t('Venue Information')}</Text>
                            <TouchableOpacity
                                onPress={handleViewOnMaps}
                                style={styles.viewOnMapsButton}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.viewOnMapsText}>{t('View on maps')}</Text>
                                <SvgXml xml={externalLinkSvg} width={14} height={14} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.venueRow}>
                            <View style={styles.venueCol}>
                                <Text style={styles.venueLabel}>{t('Venue Name')}</Text>
                                <Text style={styles.venueValue}>Manhattan Community Center</Text>
                            </View>
                            <View style={styles.venueCol}>
                                <Text style={styles.venueLabel}>{t('Address')}</Text>
                                <Text style={styles.venueValue}>
                                    {locationText || '123 Madison Avenue, New York, NY 10016'}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* ─── Chapter Story ─── */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{t('Chapter Story')}</Text>
                        <Text style={styles.storyText}>
                            {chapter.description ||
                                'The New York Chapter brings together professionals and enthusiasts in the heart of Manhattan. Join us for networking events, workshops, and community building.'}
                        </Text>
                    </View>

                    <View style={styles.divider} />

                    {/* ─── Team Members ─── */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{t('Team Members')}</Text>
                        <View style={styles.teamList}>
                            {mockTeamMembers.map((member) => (
                                <View key={member.id} style={styles.memberCard}>
                                    <View style={styles.memberLeft}>
                                        <SvgXml xml={userAvatarSvg} width={44} height={44} />
                                        <View style={styles.memberInfo}>
                                            <Text style={styles.memberName}>{member.name}</Text>
                                            <Text style={styles.memberEmail}>{member.email}</Text>
                                        </View>
                                    </View>
                                    <View style={[styles.roleBadge, getRoleBadgeStyle(member.role)]}>
                                        <Text style={styles.roleText}>{member.role}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* ─── Notifications Default ─── */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{t('Notifications Default')}</Text>
                        <View style={styles.notificationList}>
                            <View style={styles.notificationRow}>
                                <Text style={styles.notificationLabel}>{t('Enable Notifications')}</Text>
                                <Switch
                                    value={enableNotifications}
                                    onValueChange={setEnableNotifications}
                                    trackColor={{ false: '#D5DDE2', true: primaryColor }}
                                    thumbColor="#FFFFFF"
                                    ios_backgroundColor="#D5DDE2"
                                />
                            </View>
                            <View style={styles.notificationRow}>
                                <Text style={styles.notificationLabel}>{t('Auto-Notify New Events')}</Text>
                                <Switch
                                    value={autoNotifyEvents}
                                    onValueChange={setAutoNotifyEvents}
                                    trackColor={{ false: '#D5DDE2', true: primaryColor }}
                                    thumbColor="#FFFFFF"
                                    ios_backgroundColor="#D5DDE2"
                                />
                            </View>
                            <View style={styles.notificationRow}>
                                <Text style={styles.notificationLabel}>{t('Auto-Notify New Updates')}</Text>
                                <Switch
                                    value={autoNotifyUpdates}
                                    onValueChange={setAutoNotifyUpdates}
                                    trackColor={{ false: '#D5DDE2', true: primaryColor }}
                                    thumbColor="#FFFFFF"
                                    ios_backgroundColor="#D5DDE2"
                                />
                            </View>
                            <View style={styles.notificationRow}>
                                <Text style={styles.notificationLabel}>{t('Auto-Notify Announcements')}</Text>
                                <Switch
                                    value={autoNotifyAnnouncements}
                                    onValueChange={setAutoNotifyAnnouncements}
                                    trackColor={{ false: '#D5DDE2', true: primaryColor }}
                                    thumbColor="#FFFFFF"
                                    ios_backgroundColor="#D5DDE2"
                                />
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* ─── Linked Events ─── */}
                    <View style={[styles.section, { paddingBottom: 40 }]}>
                        <Text style={styles.sectionTitle}>{t('Linked Events')}</Text>
                        <View style={styles.linkedEventsCard}>
                            <View style={styles.linkedEventsInfo}>
                                <Text style={styles.linkedEventsCount}>
                                    {chapter.eventCount || 12} {t('Events linked to this chapter')}
                                </Text>
                                <Text style={styles.linkedEventsDesc}>
                                    {t('Events use this chapter for filtering and mobile display')}
                                </Text>
                            </View>
                            <TouchableOpacity style={styles.viewEventsButton} activeOpacity={0.8}>
                                <Text style={styles.viewEventsText}>{t('View Events')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </Animated.View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    panel: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        width: SCREEN_WIDTH * 0.92,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 16,
        borderBottomLeftRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: -4, height: 0 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 20,
    },

    /* ─── Nav Bar ─── */
    navBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 56,
        paddingBottom: 12,
    },
    navBackButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#22292F',
        alignItems: 'center',
        justifyContent: 'center',
    },
    navRightButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    navArrowButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    navArrowDisabled: {
        opacity: 0.4,
    },

    /* ─── Scroll ─── */
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
    },

    /* ─── Chapter Image ─── */
    imageContainer: {
        marginHorizontal: 16,
        height: 180,
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 24,
    },
    chapterImage: {
        width: '100%',
        height: '100%',
    },
    imageGradient: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    imageOverlayContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    chapterName: {
        fontSize: 20,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#FFFFFF',
        marginBottom: 2,
    },
    chapterCountry: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: 'rgba(255,255,255,0.8)',
    },
    editButton: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 8,
    },
    editButtonText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },

    /* ─── Sections ─── */
    section: {
        paddingHorizontal: 20,
        paddingVertical: 0,
    },
    sectionTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939',
        marginBottom: 16,
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    divider: {
        height: 1,
        backgroundColor: '#ECEFF2',
        marginHorizontal: 20,
        marginVertical: 20,
    },

    /* ─── Basic Information ─── */
    infoGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    infoItem: {
        width: '25%',
    },
    infoLabel: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#667085',
        marginBottom: 4,
    },
    infoValue: {
        fontSize: 15,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939',
    },

    /* ─── Venue Information ─── */
    viewOnMapsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#22292F',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
    },
    viewOnMapsText: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#FFFFFF',
    },
    venueRow: {
        flexDirection: 'row',
        gap: 24,
    },
    venueCol: {
        flex: 1,
    },
    venueLabel: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#667085',
        marginBottom: 4,
    },
    venueValue: {
        fontSize: 15,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939',
        lineHeight: 22,
    },

    /* ─── Chapter Story ─── */
    storyText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#667085',
        lineHeight: 22,
    },

    /* ─── Team Members ─── */
    teamList: {
        gap: 12,
    },
    memberCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ECEFF2',
        backgroundColor: '#FFFFFF',
    },
    memberLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    memberInfo: {
        flex: 1,
    },
    memberName: {
        fontSize: 15,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939',
        marginBottom: 2,
    },
    memberEmail: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#667085',
    },
    roleBadge: {
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 999,
    },
    roleText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },

    /* ─── Notifications ─── */
    notificationList: {
        gap: 0,
    },
    notificationRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
    },
    notificationLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#1D2939',
    },

    /* ─── Linked Events ─── */
    linkedEventsCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    linkedEventsInfo: {
        flex: 1,
        paddingRight: 16,
    },
    linkedEventsCount: {
        fontSize: 15,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939',
        marginBottom: 4,
    },
    linkedEventsDesc: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#667085',
    },
    viewEventsButton: {
        backgroundColor: '#22292F',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
    },
    viewEventsText: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },
});
