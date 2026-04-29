import React, { useState, useMemo, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    TextInput,
    Platform,
    Animated,
    ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { SymbolView } from 'expo-symbols';
import { Host, ContextMenu, Button as SwiftUIButton } from '@expo/ui/swift-ui';
import { useLocalization } from '../localization/LocalizationContext';
import EmptyStateSvg from '../components/EmptyStateSvg';
import { useTheme } from '../theme/ThemeContext';
import { useData } from '../services/DataContext';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import NewChatBottomSheet from '../components/NewChatBottomSheet';

let LiquidGlassView: any = null;
let isLiquidGlassSupported = false;

try {
    const liquidGlass = require('@callstack/liquid-glass');
    LiquidGlassView = liquidGlass.LiquidGlassView;
    isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
} catch {
    // Liquid Glass not available
}

/* ── SVG Icons ── */
const searchIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const filterIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 5H17.5M5.5 10H14.5M8.5 15H11.5" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const dotsIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 12H5.01M12 12H12.01M19 12H19.01M6 12C6 12.5523 5.55228 13 5 13C4.44772 13 4 12.5523 4 12C4 11.4477 4.44772 11 5 11C5.55228 11 6 11.4477 6 12ZM13 12C13 12.5523 12.5523 13 12 13C11.4477 13 11 12.5523 11 12C11 11.4477 11.4477 11 12 11C12.5523 11 13 11.4477 13 12ZM20 12C20 12.5523 19.5523 13 19 13C18.4477 13 18 12.5523 18 12C18 11.4477 18.4477 11 19 11C19.5523 11 20 11.4477 20 12Z" stroke="#1D2939" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const chevronRightSvg = `<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 9L5 5L1 1" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── Event Chat Card SVG Icons ── */
const eventChatPeopleIconSvg = `<svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 5.5C5.10457 5.5 6 4.60457 6 3.5C6 2.39543 5.10457 1.5 4 1.5C2.89543 1.5 2 2.39543 2 3.5C2 4.60457 2.89543 5.5 4 5.5Z" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M0.5 10.5V9.5C0.5 8.39543 1.39543 7.5 2.5 7.5H5.5C6.60457 7.5 7.5 8.39543 7.5 9.5V10.5" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 1.56C8.87 1.81 9.5 2.59 9.5 3.5C9.5 4.41 8.87 5.19 8 5.44" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 7.5C10.1046 7.5 11 8.39543 11 9.5V10.5" stroke="#859BAB" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const eventChatCalendarIconSvg = `<svg viewBox="0 0 9 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 1H1.5C0.947715 1 0.5 1.44772 0.5 2V8C0.5 8.55228 0.947715 9 1.5 9H7.5C8.05228 9 8.5 8.55228 8.5 8V2C8.5 1.44772 8.05228 1 7.5 1Z" stroke="#859BAB" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 0V2" stroke="#859BAB" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 0V2" stroke="#859BAB" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M0.5 4H8.5" stroke="#859BAB" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const eventChatChevronSvg = `<svg viewBox="0 0 7 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L6 6L1 11" stroke="#C4C4C4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const chevronDownSvg = `<svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5 5L9 1" stroke="#1D2939" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const slidersIconSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.66667 14V9.33333M2.66667 6.66667V2M8 14V8M8 5.33333V2M13.3333 14V10.6667M13.3333 8V2M1 9.33333H4.33333M6.33333 5.33333H9.66667M11.6667 10.6667H15" stroke="#1D2939" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── Types ── */
interface ChatItem {
    id: string;
    name: string;
    message: string;
    time: string;
    avatarUrl: string;
    unread?: boolean;
    unanswered?: boolean;
}

interface EventChatItem {
    id: string;
    title: string;
    lastMessage: string;
    lastMessageSender: string;
    time: string;
    avatarUrl: string;
    members: number;
    dateRange: string;
    unreadCount: number;
}

type NavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

/* ── Mock Data ── */
const MOCK_CHATS: ChatItem[] = [
    {
        id: '1',
        name: 'Azizi Development',
        message: "New event this Friday! Don't forget to a ..",
        time: '2m ago',
        avatarUrl: 'https://ui-avatars.com/api/?name=Azizi+Development&background=BED7FF&color=fff',
        unread: true,
        unanswered: true,
    },
    {
        id: '2',
        name: 'Red Radisson',
        message: "New event this Friday! Don't forget to a ..",
        time: '12m ago',
        avatarUrl: 'https://ui-avatars.com/api/?name=Red+Radisson&background=FFD7BE&color=fff',
        unread: true,
        unanswered: false,
    },
    {
        id: '3',
        name: 'Blue Horizon',
        message: 'Join us for a special webinar on design tre..',
        time: '10m ago',
        avatarUrl: 'https://ui-avatars.com/api/?name=Blue+Horizon&background=BED7FF&color=fff',
        unread: true,
        unanswered: true,
    },
    {
        id: '4',
        name: 'Green Valley',
        message: 'Our annual picnic is happening next mon...',
        time: '5m ago',
        avatarUrl: 'https://ui-avatars.com/api/?name=Green+Valley&background=C1E1C1&color=fff',
        unread: false,
        unanswered: false,
    },
    {
        id: '5',
        name: 'Golden Gate',
        message: 'A new update has been released for our ap..',
        time: '2m ago',
        avatarUrl: 'https://ui-avatars.com/api/?name=Golden+Gate&background=FFE5B4&color=fff',
        unread: true,
        unanswered: false,
    },
];

/* ── Helpers ── */
const PORTAL_ROOT = (() => {
    const base = process.env.EXPO_PUBLIC_PORTAL_URL || process.env.REACT_APP_PORTAL_URL || '';
    return base.replace(/\/api\/?$/, '');
})();

function resolveImageUrl(value?: string): string | undefined {
    if (!value) return undefined;
    if (value.startsWith('http://') || value.startsWith('https://')) return value;
    return PORTAL_ROOT ? `${PORTAL_ROOT}${value.startsWith('/') ? '' : '/'}${value}` : undefined;
}

function formatRelativeTime(dateStr?: string): string {
    if (!dateStr) return '';
    const diffMs = Date.now() - new Date(dateStr).getTime();
    if (diffMs < 0) return 'upcoming';
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}

function formatDateRange(startDate?: string, endDate?: string): string {
    if (!startDate) return '';
    const start = new Date(startDate);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[start.getMonth()];
    const day = start.getDate();
    if (!endDate) return `${month} ${day}`;
    const end = new Date(endDate);
    if (start.getMonth() === end.getMonth()) {
        return `${month} ${day}–${end.getDate()}`;
    }
    return `${month} ${day} – ${monthNames[end.getMonth()]} ${end.getDate()}`;
}

export default function ChatScreen() {
    const { t, isRTL } = useLocalization();
    const { primaryColor, chatBackgroundColor } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<NavigationProp>();
    const { events, isLoadingEvents, fetchEvents } = useData();
    const [activeTab, setActiveTab] = useState<'private' | 'events' | 'chapters'>('private');
    const [searchQuery, setSearchQuery] = useState('');
    const [quickFilter, setQuickFilter] = useState<'all' | 'unread' | 'unanswered'>('all');
    const [tabsWidth, setTabsWidth] = useState(0);
    const tabIndicatorX = React.useRef(new Animated.Value(0)).current;
    const [chatItems, setChatItems] = useState<ChatItem[]>(MOCK_CHATS);
    const [mutedChatIds, setMutedChatIds] = useState<string[]>([]);
    const [isNewChatSheetVisible, setIsNewChatSheetVisible] = useState(false);
    const searchInputRef = React.useRef<TextInput>(null);
    const route = useRoute<any>();
    const canUseSwiftUiContextMenu = Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient';
    const canUseLiquidGlassInput = Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView;

    // Fetch events when the Events tab is opened
    useEffect(() => {
        if (activeTab === 'events' && events.length === 0 && !isLoadingEvents) {
            fetchEvents();
        }
    }, [activeTab]);

    // Map API events → EventChatItem
    const eventChats = useMemo<EventChatItem[]>(() => {
        return events
            .filter((event) => Boolean(event.dedicatedChatEnabled))
            .map((event) => ({
            id: event.id,
            title: event.title,
            lastMessage: event.description
                ? event.description.slice(0, 60)
                : 'Tap to view event details',
            lastMessageSender: event.chapter || 'Event',
            time: formatRelativeTime(event.startDate),
            avatarUrl: resolveImageUrl(event.image) ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(event.title)}&background=BED7FF&color=fff`,
            members: event.attendees ?? 0,
            dateRange: formatDateRange(event.startDate, event.endDate),
            unreadCount: 0,
            }));
    }, [events]);
    const tabOrder: Array<'private' | 'events' | 'chapters'> = ['private', 'events', 'chapters'];
    const activeTabIndex = tabOrder.indexOf(activeTab);
    const tabPillWidth = tabsWidth > 8 ? (tabsWidth - 8) / tabOrder.length : 0;

    React.useEffect(() => {
        if (!tabPillWidth || activeTabIndex < 0) return;
        Animated.spring(tabIndicatorX, {
            toValue: activeTabIndex * tabPillWidth,
            tension: 120,
            friction: 14,
            useNativeDriver: true,
        }).start();
    }, [activeTabIndex, tabPillWidth, tabIndicatorX]);

    React.useEffect(() => {
        const activation = route.params?.activateSearchAt;
        if (!activation) return;
        setTimeout(() => searchInputRef.current?.focus(), 80);
    }, [route.params?.activateSearchAt]);

    const createNewChat = () => {
        const newChat: ChatItem = {
            id: `new-${Date.now()}`,
            name: 'New Chat',
            message: 'Start a new conversation...',
            time: 'now',
            avatarUrl: 'https://ui-avatars.com/api/?name=New+Chat&background=BED7FF&color=fff',
            unread: true,
            unanswered: true,
        };
        setChatItems((prev) => [newChat, ...prev]);
        setActiveTab('private');
        setQuickFilter('all');
    };

    const filteredChats = chatItems.filter((chat) => {
        if (activeTab !== 'private') return false;
        const matchesSearch =
            chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            chat.message.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesQuickFilter =
            quickFilter === 'all' ||
            (quickFilter === 'unread' && Boolean(chat.unread)) ||
            (quickFilter === 'unanswered' && Boolean(chat.unanswered));

        return matchesSearch && matchesQuickFilter;
    });

    const filteredEventChats = useMemo(() => {
        const q = searchQuery.toLowerCase();
        if (!q) return eventChats;
        return eventChats.filter((evt) =>
            evt.title.toLowerCase().includes(q) ||
            evt.lastMessage.toLowerCase().includes(q) ||
            evt.lastMessageSender.toLowerCase().includes(q)
        );
    }, [eventChats, searchQuery]);

    const muteChat = (chatId: string) => {
        setMutedChatIds((prev) => (prev.includes(chatId) ? prev : [...prev, chatId]));
    };

    const deleteChat = (chatId: string) => {
        setChatItems((prev) => prev.filter((chat) => chat.id !== chatId));
        setMutedChatIds((prev) => prev.filter((id) => id !== chatId));
    };

    const renderItem = ({ item }: { item: ChatItem }) => {
        const isMuted = mutedChatIds.includes(item.id);
        const chatRow = (
            <TouchableOpacity 
                style={[styles.chatItem, isRTL && styles.chatItemRTL]} 
                activeOpacity={0.7}
                onPress={() => navigation.navigate('ChatDetail', {
                    id: item.id,
                    name: item.name,
                    avatarUrl: item.avatarUrl,
                    isOnline: true,
                })}
            >
                <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
                <View style={[styles.chatContent, isRTL && styles.chatContentRTL]}>
                    <View style={[styles.chatHeader, isRTL && styles.chatHeaderRTL]}>
                        <Text style={styles.chatName} numberOfLines={1}>
                            {item.name}
                        </Text>
                        <Text style={styles.chatTime}>{item.time}</Text>
                    </View>
                    <View style={[styles.chatMessageContainer, isRTL && styles.chatMessageContainerRTL]}>
                        <Text style={styles.chatMessage} numberOfLines={1}>
                            {item.message}
                        </Text>
                        {isMuted && <Text style={styles.mutedTag}>Muted</Text>}
                    </View>
                </View>
                <View style={styles.chevronContainer}>
                    <SvgXml xml={chevronRightSvg} width={6} height={10} style={isRTL && { transform: [{ rotate: '180deg' }] }} />
                </View>
            </TouchableOpacity>
        );

        if (!canUseSwiftUiContextMenu) {
            return chatRow;
        }

        return (
            <Host>
                <ContextMenu activationMethod="longPress">
                    <ContextMenu.Items>
                        <SwiftUIButton
                            systemImage={isMuted ? 'bell' : 'bell.slash'}
                            onPress={() => muteChat(item.id)}
                        >
                            Mute
                        </SwiftUIButton>
                        <SwiftUIButton
                            role="destructive"
                            systemImage="trash"
                            onPress={() => deleteChat(item.id)}
                        >
                            Delete
                        </SwiftUIButton>
                    </ContextMenu.Items>
                    <ContextMenu.Trigger>{chatRow}</ContextMenu.Trigger>
                </ContextMenu>
            </Host>
        );
    };

    const renderEventChatItem = ({ item }: { item: EventChatItem }) => (
        <TouchableOpacity
            style={eventChatStyles.container}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('ChatDetail', {
                id: item.id,
                name: item.title,
                avatarUrl: item.avatarUrl,
                isGroup: true,
                memberCount: item.members,
            })}
        >
            {/* Avatar */}
            <View style={eventChatStyles.avatarWrap}>
                <Image source={{ uri: item.avatarUrl }} style={eventChatStyles.avatar} resizeMode="cover" />
            </View>

            {/* Content */}
            <View style={eventChatStyles.content}>
                {/* Row 1: Title + timestamp */}
                <View style={eventChatStyles.titleRow}>
                    <Text style={eventChatStyles.title} numberOfLines={1} ellipsizeMode="tail">
                        {item.title}
                    </Text>
                    <Text style={eventChatStyles.timeAgo}>{item.time}</Text>
                </View>

                {/* Row 2: Last message + unread badge */}
                <View style={eventChatStyles.messageRow}>
                    <Text style={eventChatStyles.lastMessage} numberOfLines={1} ellipsizeMode="tail">
                        {item.lastMessageSender}: {item.lastMessage}
                    </Text>
                    {item.unreadCount > 0 && (
                        <View style={[eventChatStyles.unreadBadge, { backgroundColor: primaryColor }]}>
                            <Text style={eventChatStyles.unreadText}>{item.unreadCount}</Text>
                        </View>
                    )}
                </View>

                {/* Row 3: Meta info */}
                <View style={eventChatStyles.metaRow}>
                    <View style={eventChatStyles.metaItem}>
                        <SvgXml xml={eventChatPeopleIconSvg} width={12} height={12} />
                        <Text style={eventChatStyles.metaText}>{item.members} members</Text>
                    </View>
                    <Text style={eventChatStyles.metaDot}>·</Text>
                    <View style={eventChatStyles.metaItem}>
                        <SvgXml xml={eventChatCalendarIconSvg} width={9} height={10} />
                        <Text style={eventChatStyles.metaText}>{item.dateRange}</Text>
                    </View>
                </View>
            </View>

            {/* Chevron */}
            <View style={eventChatStyles.chevronWrap}>
                <SvgXml xml={eventChatChevronSvg} width={7} height={12} style={isRTL ? { transform: [{ rotate: '180deg' }] } : undefined} />
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top, backgroundColor: chatBackgroundColor }]}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={[styles.header, isRTL && styles.headerRTL]}>
                <Text style={styles.headerTitle}>{t('Messages')}</Text>
                {canUseLiquidGlassInput ? (
                    <LiquidGlassView
                        style={styles.headerActionGlass}
                        effect="clear"
                        interactive
                        colorScheme="light"
                        tintColor="rgba(240,246,255,0.28)"
                    >
                        <View style={[styles.headerActionGroup, isRTL && styles.headerActionGroupRTL]}>
                            <TouchableOpacity style={styles.headerActionButton} activeOpacity={0.8} onPress={() => searchInputRef.current?.focus()}>
                                {Platform.OS === 'ios' ? (
                                    <SymbolView name="magnifyingglass" size={20} type="monochrome" tintColor="#1D2939" />
                                ) : (
                                    <SvgXml xml={searchIconSvg} width={20} height={20} />
                                )}
                            </TouchableOpacity>
                            <View style={styles.headerActionDivider} />
                            <TouchableOpacity
                                style={styles.headerActionButton}
                                activeOpacity={0.8}
                                onPress={() => navigation.navigate('Notifications')}
                            >
                                {Platform.OS === 'ios' ? (
                                    <SymbolView name="bell" size={20} type="monochrome" tintColor="#1D2939" />
                                ) : (
                                    <SvgXml xml={dotsIconSvg} width={24} height={24} />
                                )}
                            </TouchableOpacity>
                        </View>
                    </LiquidGlassView>
                ) : (
                    <View style={[styles.headerActionGroup, isRTL && styles.headerActionGroupRTL]}>
                        <TouchableOpacity style={styles.headerActionButton} activeOpacity={0.8} onPress={() => searchInputRef.current?.focus()}>
                            {Platform.OS === 'ios' ? (
                                <SymbolView name="magnifyingglass" size={20} type="monochrome" tintColor="#1D2939" />
                            ) : (
                                <SvgXml xml={searchIconSvg} width={20} height={20} />
                            )}
                        </TouchableOpacity>
                        <View style={styles.headerActionDivider} />
                        <TouchableOpacity
                            style={styles.headerActionButton}
                            activeOpacity={0.8}
                            onPress={() => navigation.navigate('Notifications')}
                        >
                            {Platform.OS === 'ios' ? (
                                <SymbolView name="bell" size={20} type="monochrome" tintColor="#1D2939" />
                            ) : (
                                <SvgXml xml={dotsIconSvg} width={24} height={24} />
                            )}
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                {canUseLiquidGlassInput ? (
                    <LiquidGlassView style={styles.searchLiquidGlass} effect="regular" interactive>
                        <View style={[styles.searchBar, styles.searchBarLiquid, isRTL && styles.searchBarRTL]}>
                            <SvgXml xml={searchIconSvg} width={20} height={20} />
                            <TextInput
                                ref={searchInputRef}
                                style={[styles.searchInput, isRTL && styles.searchInputRTL]}
                                placeholder={t('Search Messages .. ')}
                                placeholderTextColor="#859BAB"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                        </View>
                    </LiquidGlassView>
                ) : (
                    <View style={[styles.searchBar, isRTL && styles.searchBarRTL]}>
                        <SvgXml xml={searchIconSvg} width={20} height={20} />
                        <TextInput
                            ref={searchInputRef}
                            style={[styles.searchInput, isRTL && styles.searchInputRTL]}
                            placeholder={t('Search Messages .. ')}
                            placeholderTextColor="#859BAB"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                )}
            </View>

            {/* Quick Filter & Tabs Row */}
            <View style={styles.tabsRowContainer}>
                {/* Filter Button */}
                <View style={styles.filterButtonContainer}>
                    {canUseSwiftUiContextMenu ? (
                        <Host>
                            <ContextMenu activationMethod="singlePress">
                                <ContextMenu.Items>
                                    <SwiftUIButton
                                        systemImage={quickFilter === 'all' ? 'checkmark' : undefined}
                                        onPress={() => setQuickFilter('all')}
                                    >
                                        All
                                    </SwiftUIButton>
                                    <SwiftUIButton
                                        systemImage={quickFilter === 'unread' ? 'checkmark' : undefined}
                                        onPress={() => setQuickFilter('unread')}
                                    >
                                        Unread
                                    </SwiftUIButton>
                                    <SwiftUIButton
                                        systemImage={quickFilter === 'unanswered' ? 'checkmark' : undefined}
                                        onPress={() => setQuickFilter('unanswered')}
                                    >
                                        Unanswered
                                    </SwiftUIButton>
                                </ContextMenu.Items>
                                <ContextMenu.Trigger>
                                    <TouchableOpacity style={styles.filterButton} activeOpacity={0.8}>
                                        <SvgXml xml={slidersIconSvg} width={16} height={16} />
                                        <SvgXml xml={chevronDownSvg} width={10} height={6} />
                                    </TouchableOpacity>
                                </ContextMenu.Trigger>
                            </ContextMenu>
                        </Host>
                    ) : (
                        <TouchableOpacity style={styles.filterButton} activeOpacity={0.8} onPress={() => {
                            // Fallback manual toggle or simple alert for now if no context menu
                            const next = quickFilter === 'all' ? 'unread' : quickFilter === 'unread' ? 'unanswered' : 'all';
                            setQuickFilter(next);
                        }}>
                            <SvgXml xml={slidersIconSvg} width={16} height={16} />
                            <SvgXml xml={chevronDownSvg} width={10} height={6} />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Tabs */}
                <View style={styles.tabsBackground} onLayout={(e) => setTabsWidth(e.nativeEvent.layout.width)}>
                    {tabPillWidth > 0 && (
                        <Animated.View
                            pointerEvents="none"
                            style={[
                                styles.tabPill,
                                {
                                    width: tabPillWidth,
                                    transform: [{ translateX: tabIndicatorX }],
                                },
                            ]}
                        />
                    )}
                    <TouchableOpacity
                        style={styles.tab}
                        onPress={() => setActiveTab('private')}
                        activeOpacity={0.7}
                    >
                        <Text style={[styles.tabText, activeTab === 'private' && styles.activeTabText, activeTab === 'private' && { color: primaryColor }]}>
                            {t('Private')}
                        </Text>
                        <View style={styles.tabCountContainer}>
                            <Text style={[styles.tabCountText, activeTab === 'private' && styles.activeTabCountText, activeTab === 'private' && { color: primaryColor }]}>3</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.tab}
                        onPress={() => setActiveTab('events')}
                        activeOpacity={0.7}
                    >
                        <Text style={[styles.tabText, activeTab === 'events' && styles.activeTabText, activeTab === 'events' && { color: primaryColor }]}>
                            {t('Events')}
                        </Text>
                        <View style={styles.tabCountContainer}>
                            <Text style={[styles.tabCountText, activeTab === 'events' && styles.activeTabCountText, activeTab === 'events' && { color: primaryColor }]}>{eventChats.length}</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.tab}
                        onPress={() => setActiveTab('chapters')}
                        activeOpacity={0.7}
                    >
                        <Text style={[styles.tabText, activeTab === 'chapters' && styles.activeTabText, activeTab === 'chapters' && { color: primaryColor }]}>
                            {t('Chapters')}
                        </Text>
                        <View style={styles.tabCountContainer}>
                            <Text style={[styles.tabCountText, activeTab === 'chapters' && styles.activeTabCountText, activeTab === 'chapters' && { color: primaryColor }]}>1</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Chat List */}
            {activeTab === 'events' ? (
                isLoadingEvents ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={primaryColor} />
                    </View>
                ) : (
                <FlatList
                    data={filteredEventChats}
                    renderItem={renderEventChatItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={<EmptyState primaryColor={primaryColor} onStartChat={() => setIsNewChatSheetVisible(true)} />}
                />
                )
            ) : (
                <FlatList
                    data={filteredChats}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={activeTab === 'chapters' ? <EmptyState primaryColor={primaryColor} onStartChat={() => setIsNewChatSheetVisible(true)} /> : null}
                />
            )}

            {/* New Chat Bottom Sheet */}
            <NewChatBottomSheet
                visible={isNewChatSheetVisible}
                onClose={() => setIsNewChatSheetVisible(false)}
                onStartChat={(memberId) => {
                    const member = MOCK_CHATS.find(chat => chat.id === memberId);
                    if (member) {
                        navigation.navigate('ChatDetail', {
                            id: memberId,
                            name: member.name,
                            avatarUrl: member.avatarUrl,
                            isOnline: true,
                        });
                    }
                    setIsNewChatSheetVisible(false);
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12, // Reduced top padding handled by safe area
    },
    headerRTL: {
        flexDirection: 'row-reverse',
    },
    headerTitle: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939',
    },
    headerActionGroup: {
        width: 98,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        flexDirection: 'row',
        alignItems: 'center',
        overflow: 'hidden',
    },
    headerActionGlass: {
        borderRadius: 22,
        overflow: 'hidden',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.07,
        shadowRadius: 10,
        elevation: 3,
    },
    headerActionButtonHost: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerActionGroupRTL: {
        flexDirection: 'row-reverse',
    },
    headerActionButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerActionDivider: {
        width: StyleSheet.hairlineWidth,
        height: 22,
        backgroundColor: 'rgba(255,255,255,0.45)',
    },
    plusFallback: {
        fontSize: 24,
        lineHeight: 24,
        color: '#1D2939',
        fontWeight: '300',
    },
    searchContainer: {
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    searchLiquidGlass: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingHorizontal: 12, // increased horizontal padding
        height: 44, // increased height for better touch target
        borderWidth: 1,
        borderColor: '#D5DDE2',
        gap: 8,
    },
    searchBarLiquid: {
        backgroundColor: '#FFFFFF',
        borderColor: 'rgba(255,255,255,0.45)',
    },
    searchBarRTL: {
        flexDirection: 'row-reverse',
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939',
        height: '100%',
    },
    searchInputRTL: {
        textAlign: 'right',
    },
    tabsRowContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 16,
        gap: 8,
    },
    filterButtonContainer: {
        backgroundColor: '#ECEFF2',
        borderRadius: 8,
        height: 32,
        padding: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    filterButton: {
        backgroundColor: 'transparent',
        borderRadius: 6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        gap: 8,
        height: 28,
    },
    tabsBackground: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: '#ECEFF2',
        borderRadius: 8,
        height: 32,
        padding: 2,
        position: 'relative',
        overflow: 'hidden',
    },
    tabPill: {
        position: 'absolute',
        left: 2,
        top: 2,
        bottom: 2,
        borderRadius: 6,
        backgroundColor: '#FFFFFF',
        shadowColor: 'rgba(0, 0, 0, 0.05)',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 2,
        elevation: 2,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 6,
        zIndex: 1,
    },
    tabText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#516778',
    },
    activeTabText: {
        color: '#22292F',
    },
    tabCountContainer: {
        marginLeft: 8,
    },
    tabCountText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#516778',
    },
    activeTabCountText: {
        color: '#22292F',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 20,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 48,
    },
    chatItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1, // Optional separator
        borderBottomColor: '#F2F4F7', // Very light gray
        gap: 12,
    },
    chatItemRTL: {
        flexDirection: 'row-reverse',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 12, // Squircle-ish
        backgroundColor: '#F2F4F7',
    },
    chatContent: {
        flex: 1,
        justifyContent: 'center',
        gap: 4,
    },
    chatContentRTL: {
        alignItems: 'flex-end',
    },
    chatHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
    },
    chatHeaderRTL: {
        flexDirection: 'row-reverse',
    },
    chatName: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#1D2939',
    },
    chatTime: {
        fontSize: 12, // Figma says 14px but standard is usually smaller for time
        fontFamily: 'InstrumentSans_400Regular', // Using standard weight
        color: '#98A2B3', // Gray 400ish
    },
    chatMessageContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    chatMessageContainerRTL: {
        flexDirection: 'row-reverse',
    },
    chatMessage: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#667085', // Gray 500
        flex: 1,
    },
    mutedTag: {
        fontSize: 11,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#859BAB',
        marginLeft: 8,
    },
    chevronContainer: {
        marginLeft: 8,
    },
    emptyStateContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
        paddingTop: 48,
    },
    emptyStateImage: {
        marginBottom: 32,
    },
    emptyStateTextContainer: {
        alignItems: 'center',
        gap: 8,
        width: '100%',
        marginBottom: 32,
    },
    emptyStateTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939', // Black/Gray 900
        textAlign: 'center',
    },
    emptyStateDescription: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#859BAB', // Gray 400
        textAlign: 'center',
    },
    emptyStateButton: {
        backgroundColor: '#CBD5E1',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    emptyStateButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
});

/* ── Event Chat Card Styles (Figma node 3567:6364) ── */
const eventChatStyles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderRadius: 10,
        paddingVertical: 10,
    },
    avatarWrap: {
        width: 50,
        height: 50,
        borderRadius: 10,
        overflow: 'hidden',
        backgroundColor: '#FFFFFF',
        flexShrink: 0,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 10,
    },
    content: {
        flex: 1,
        gap: 4,
        minWidth: 0,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },
    title: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#000000',
        flex: 1,
    },
    timeAgo: {
        fontSize: 14,
        color: '#919090',
        flexShrink: 0,
    },
    messageRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },
    lastMessage: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000000',
        flex: 1,
    },
    unreadBadge: {
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 6,
        flexShrink: 0,
    },
    unreadText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 12,
        color: '#859BAB',
        lineHeight: 18,
    },
    metaDot: {
        fontSize: 16,
        color: '#859BAB',
        lineHeight: 24,
    },
    chevronWrap: {
        flexShrink: 0,
        paddingLeft: 4,
    },
});

interface EmptyStateProps {
    primaryColor: string;
    onStartChat: () => void;
}

function EmptyState({ primaryColor, onStartChat }: EmptyStateProps) {
    const { t } = useLocalization();

    return (
        <View style={styles.emptyStateContainer}>
            <View style={styles.emptyStateImage}>
                <EmptyStateSvg width={189} height={181} />
            </View>
            <View style={styles.emptyStateTextContainer}>
                <Text style={styles.emptyStateTitle}>{t('No conversations found')}</Text>
                <Text style={styles.emptyStateDescription}>
                    {t('Your inbox is empty. Messages from your contacts will show up here.')}
                </Text>
            </View>
            <TouchableOpacity 
                style={[styles.emptyStateButton, { backgroundColor: primaryColor }]} 
                activeOpacity={0.8}
                onPress={onStartChat}
            >
                <Text style={styles.emptyStateButtonText}>{t('Start Chat')}</Text>
            </TouchableOpacity>
        </View>
    );
}
