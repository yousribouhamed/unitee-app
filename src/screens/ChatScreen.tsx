import React, { useState } from 'react';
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
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { Host, ContextMenu, Button as SwiftUIButton } from '@expo/ui/swift-ui';
import { useLocalization } from '../localization/LocalizationContext';
import EmptyStateSvg from '../components/EmptyStateSvg';
import { useTheme } from '../theme/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import NewChatBottomSheet from '../components/NewChatBottomSheet';

/* ── SVG Icons ── */
const searchIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const filterIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 5H17.5M5.5 10H14.5M8.5 15H11.5" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const plusIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 4.16667V15.8333M4.16663 10H15.8333" stroke="#1D2939" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const dotsIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 12H5.01M12 12H12.01M19 12H19.01M6 12C6 12.5523 5.55228 13 5 13C4.44772 13 4 12.5523 4 12C4 11.4477 4.44772 11 5 11C5.55228 11 6 11.4477 6 12ZM13 12C13 12.5523 12.5523 13 12 13C11.4477 13 11 12.5523 11 12C11 11.4477 11.4477 11 12 11C12.5523 11 13 11.4477 13 12ZM20 12C20 12.5523 19.5523 13 19 13C18.4477 13 18 12.5523 18 12C18 11.4477 18.4477 11 19 11C19.5523 11 20 11.4477 20 12Z" stroke="#1D2939" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const chevronRightSvg = `<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 9L5 5L1 1" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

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

export default function ChatScreen() {
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<NavigationProp>();
    const [activeTab, setActiveTab] = useState<'private' | 'events' | 'chapters'>('private');
    const [searchQuery, setSearchQuery] = useState('');
    const [quickFilter, setQuickFilter] = useState<'all' | 'unread' | 'unanswered'>('all');
    const [tabsWidth, setTabsWidth] = useState(0);
    const tabIndicatorX = React.useRef(new Animated.Value(0)).current;
    const [isSelectingChats, setIsSelectingChats] = useState(false);
    const [isNotificationsMuted, setIsNotificationsMuted] = useState(false);
    const [chatItems, setChatItems] = useState<ChatItem[]>(MOCK_CHATS);
    const [mutedChatIds, setMutedChatIds] = useState<string[]>([]);
    const [isNewChatSheetVisible, setIsNewChatSheetVisible] = useState(false);
    const canUseSwiftUiContextMenu = Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient';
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

    const markAllAsRead = () => {
        setChatItems((prev) => prev.map((chat) => ({ ...chat, unread: false })));
    };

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
        if (activeTab !== 'private') return false; // Placeholder: only show chats for 'Private' tab for now
        const matchesSearch =
            chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            chat.message.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesQuickFilter =
            quickFilter === 'all' ||
            (quickFilter === 'unread' && Boolean(chat.unread)) ||
            (quickFilter === 'unanswered' && Boolean(chat.unanswered));

        return matchesSearch && matchesQuickFilter;
    });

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

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={[styles.header, isRTL && styles.headerRTL]}>
                <Text style={styles.headerTitle}>{t('Messages')}</Text>
                <View style={[styles.headerActions, isRTL && styles.headerActionsRTL]}>
                    <TouchableOpacity style={styles.moreButton} activeOpacity={0.8} onPress={() => setIsNewChatSheetVisible(true)}>
                        <SvgXml xml={plusIconSvg} width={20} height={20} />
                    </TouchableOpacity>
                    {canUseSwiftUiContextMenu ? (
                        <Host style={styles.moreButtonHost}>
                            <ContextMenu activationMethod="singlePress">
                                <ContextMenu.Items>
                                    <SwiftUIButton
                                        systemImage="checkmark.circle"
                                        onPress={() => setIsSelectingChats((prev) => !prev)}
                                    >
                                        {isSelectingChats ? 'Done' : 'Select Chats'}
                                    </SwiftUIButton>
                                    <SwiftUIButton
                                        systemImage={isNotificationsMuted ? 'bell' : 'bell.slash'}
                                        onPress={() => setIsNotificationsMuted((prev) => !prev)}
                                    >
                                        {isNotificationsMuted ? 'Unmute Notifications' : 'Mute Notifications'}
                                    </SwiftUIButton>
                                    <SwiftUIButton
                                        systemImage="checkmark.circle"
                                        onPress={markAllAsRead}
                                    >
                                        Mark All As Read
                                    </SwiftUIButton>
                                </ContextMenu.Items>
                                <ContextMenu.Trigger>
                                    <TouchableOpacity style={styles.moreButton} activeOpacity={0.8}>
                                        <SvgXml xml={dotsIconSvg} width={24} height={24} />
                                    </TouchableOpacity>
                                </ContextMenu.Trigger>
                            </ContextMenu>
                        </Host>
                    ) : (
                        <TouchableOpacity style={styles.moreButton} activeOpacity={0.8}>
                            <SvgXml xml={dotsIconSvg} width={24} height={24} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={[styles.searchBar, isRTL && styles.searchBarRTL]}>
                    <SvgXml xml={searchIconSvg} width={20} height={20} />
                    <TextInput
                        style={[styles.searchInput, isRTL && styles.searchInputRTL]}
                        placeholder={t('Search Messages .. ')}
                        placeholderTextColor="#859BAB"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {/* Removed Quick Filter from Search Bar */}
                </View>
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
                            <Text style={[styles.tabCountText, activeTab === 'events' && styles.activeTabCountText, activeTab === 'events' && { color: primaryColor }]}>6</Text>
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
            <FlatList
                data={filteredChats}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={activeTab === 'chapters' ? <EmptyState primaryColor={primaryColor} onStartChat={() => setIsNewChatSheetVisible(true)} /> : null}
            />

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
    moreButton: {
        padding: 4,
    },
    moreButtonHost: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    headerActionsRTL: {
        flexDirection: 'row-reverse',
    },
    searchContainer: {
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        paddingHorizontal: 12, // increased horizontal padding
        height: 44, // increased height for better touch target
        borderWidth: 1,
        borderColor: '#D5DDE2',
        gap: 8,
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
        color: '#3F52FF',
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
        color: '#3F52FF',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 20,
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
        backgroundColor: '#3F52FF',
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
