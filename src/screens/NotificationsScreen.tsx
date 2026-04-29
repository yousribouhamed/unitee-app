import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  RefreshControl,
  FlatList,
  Animated,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SymbolView } from 'expo-symbols';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Host, ContextMenu, Button as SwiftUIButton } from '@expo/ui/swift-ui';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { Notification, useData } from '../services/DataContext';
import ProgressiveBlurOverlay from '../components/ProgressiveBlurOverlay';
import { RootStackParamList } from '../navigation';
import { Swipeable } from 'react-native-gesture-handler';

let LiquidGlassView: any = null;
let isLiquidGlassSupported = false;

if (Platform.OS === 'ios') {
  try {
    const liquidGlass = require('@callstack/liquid-glass');
    LiquidGlassView = liquidGlass.LiquidGlassView;
    isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
  } catch {
    // Liquid Glass not available
  }
}

type NotificationPreferenceKey =
  | 'eventUpdates'
  | 'messages'
  | 'eventReminders'
  | 'promotions'
  | 'socialUpdates';

interface NotificationPreferences {
  eventUpdates: boolean;
  messages: boolean;
  eventReminders: boolean;
  promotions: boolean;
  socialUpdates: boolean;
}

interface NotificationItemModel {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  type: Notification['type'];
  preferenceKey: NotificationPreferenceKey;
}

interface NotificationCopy {
  actor: string;
  action: string;
  target: string;
  badge: 'accepted' | 'invite';
}

const NOTIFICATION_PREFS_KEY = 'notification_preferences_v1';

const DEFAULT_PREFERENCES: NotificationPreferences = {
  eventUpdates: true,
  messages: true,
  eventReminders: true,
  promotions: false,
  socialUpdates: true,
};

const safeDate = (value?: string) => {
  const parsed = value ? new Date(value) : new Date();
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

const formatClockTime = (createdAt: string) => {
  return safeDate(createdAt).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
};

const inferPreferenceKey = (notification: {
  type: Notification['type'];
  title: string;
  message: string;
}): NotificationPreferenceKey => {
  const text = `${notification.title} ${notification.message}`.toLowerCase();

  if (notification.type === 'message' || text.includes('message') || text.includes('chat')) {
    return 'messages';
  }

  if (text.includes('reminder') || text.includes('starts in') || text.includes('kick-off')) {
    return 'eventReminders';
  }

  if (
    text.includes('promotion') ||
    text.includes('offer') ||
    text.includes('discount') ||
    text.includes('campaign')
  ) {
    return 'promotions';
  }

  if (
    notification.type === 'announcement' ||
    text.includes('chapter') ||
    text.includes('community') ||
    text.includes('follow')
  ) {
    return 'socialUpdates';
  }

  return 'eventUpdates';
};

const extractTargetTitle = (item: NotificationItemModel) => {
  const source = `${item.title} ${item.message}`.trim();

  const eventPrefix = /^new event:\s*/i;
  if (eventPrefix.test(item.title)) {
    return item.title.replace(eventPrefix, '').trim();
  }

  if (source.length <= 48) return source;

  return source.slice(0, 45).trimEnd() + '...';
};

const buildCopy = (item: NotificationItemModel, index: number): NotificationCopy => {
  const actor = 'Jason Smith';
  const target = extractTargetTitle(item);

  if (item.preferenceKey === 'messages') {
    return {
      actor,
      action: 'invited you to',
      target,
      badge: 'invite',
    };
  }

  if (item.preferenceKey === 'eventUpdates' || item.preferenceKey === 'eventReminders') {
    if (index % 2 === 0) {
      return {
        actor,
        action: 'accepted an invite to',
        target,
        badge: 'accepted',
      };
    }

    return {
      actor,
      action: 'invited you to',
      target,
      badge: 'invite',
    };
  }

  if (item.preferenceKey === 'socialUpdates') {
    return {
      actor,
      action: 'invited you to',
      target,
      badge: 'invite',
    };
  }

  return {
    actor,
    action: 'accepted an invite to',
    target,
    badge: 'accepted',
  };
};

const MOCK_NOTIFICATIONS: NotificationItemModel[] = [
  {
    id: 'mock-1',
    title: 'Karaoke Night',
    message: 'Invite accepted',
    createdAt: new Date().toISOString(),
    read: false,
    type: 'event',
    preferenceKey: 'eventUpdates',
  },
  {
    id: 'mock-2',
    title: 'BBQ Night',
    message: 'Invite accepted',
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    read: false,
    type: 'event',
    preferenceKey: 'eventUpdates',
  },
  {
    id: 'mock-3',
    title: 'Pizza Party',
    message: 'You were invited',
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    read: false,
    type: 'message',
    preferenceKey: 'messages',
  },
  {
    id: 'mock-4',
    title: "Let's Play Beach Volleyball",
    message: 'You were invited',
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    read: false,
    type: 'message',
    preferenceKey: 'messages',
  },
];

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const { notifications, events, isLoadingNotifications, fetchNotifications, markNotificationAsRead } = useData();
  const canUseLiquidGlass = Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView;
  const canUseSwiftUiContextMenu = Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient';
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const scrollY = React.useRef(new Animated.Value(0)).current;
  const headerHeight = insets.top + 110;
  const topOverlayOpacity = scrollY.interpolate({
    inputRange: [0, 70],
    outputRange: [0.15, 1],
    extrapolate: 'clamp',
  });

  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFERENCES);
  const [readOverrides, setReadOverrides] = useState<Record<string, boolean>>({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [archivedIds, setArchivedIds] = useState<Record<string, boolean>>({});
  const [removedIds, setRemovedIds] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState(0); // 0 = All, 1 = Archived
  const [tabContainerWidth, setTabContainerWidth] = useState(0);
  const tabIndicatorX = React.useRef(new Animated.Value(0)).current;

  const loadPreferences = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(NOTIFICATION_PREFS_KEY);
      if (!raw) {
        setPreferences(DEFAULT_PREFERENCES);
        return;
      }

      const parsed = JSON.parse(raw) as Partial<NotificationPreferences>;
      setPreferences({
        eventUpdates: typeof parsed.eventUpdates === 'boolean' ? parsed.eventUpdates : DEFAULT_PREFERENCES.eventUpdates,
        messages: typeof parsed.messages === 'boolean' ? parsed.messages : DEFAULT_PREFERENCES.messages,
        eventReminders:
          typeof parsed.eventReminders === 'boolean' ? parsed.eventReminders : DEFAULT_PREFERENCES.eventReminders,
        promotions: typeof parsed.promotions === 'boolean' ? parsed.promotions : DEFAULT_PREFERENCES.promotions,
        socialUpdates:
          typeof parsed.socialUpdates === 'boolean' ? parsed.socialUpdates : DEFAULT_PREFERENCES.socialUpdates,
      });
    } catch {
      setPreferences(DEFAULT_PREFERENCES);
    }
  }, []);

  useEffect(() => {
    void loadPreferences();
  }, [loadPreferences]);

  useFocusEffect(
    useCallback(() => {
      void fetchNotifications();
    }, [fetchNotifications])
  );

  const backendNotifications = useMemo<NotificationItemModel[]>(() => {
    return [...notifications]
      .map((item) => ({
        id: item.id,
        title: item.title,
        message: item.message,
        createdAt: item.createdAt,
        read: item.read,
        type: item.type,
        preferenceKey: inferPreferenceKey(item),
      }))
      .sort((a, b) => safeDate(b.createdAt).getTime() - safeDate(a.createdAt).getTime());
  }, [notifications]);

  const fallbackNotifications = useMemo<NotificationItemModel[]>(() => {
    const now = Date.now();

    const upcomingEvents = [...events]
      .filter((event) => safeDate(event.startDate).getTime() > now)
      .sort((a, b) => safeDate(a.startDate).getTime() - safeDate(b.startDate).getTime())
      .slice(0, 4);

    return upcomingEvents.map((event, index) => ({
      id: `fallback-event-${event.id}-${index}`,
      title: event.title,
      message: event.location || 'Event update',
      createdAt: event.startDate,
      read: false,
      type: 'event',
      preferenceKey: index % 2 === 0 ? 'eventUpdates' : 'eventReminders',
    }));
  }, [events]);

  const sourceNotifications =
    backendNotifications.length > 0
      ? backendNotifications
      : fallbackNotifications.length > 0
        ? fallbackNotifications
        : MOCK_NOTIFICATIONS;
  const backendIds = useMemo(() => new Set(backendNotifications.map((item) => item.id)), [backendNotifications]);

  const allFilteredNotifications = useMemo(() => {
    return sourceNotifications
      .map((item) => ({
        ...item,
        read: item.read || Boolean(readOverrides[item.id]),
      }))
      .filter((item) => preferences[item.preferenceKey]);
  }, [preferences, readOverrides, sourceNotifications, archivedIds, removedIds]);

  const visibleNotifications = useMemo(() => {
    if (activeTab === 1) {
      return allFilteredNotifications.filter((item) => archivedIds[item.id] && !removedIds[item.id]);
    }
    return allFilteredNotifications.filter((item) => !archivedIds[item.id] && !removedIds[item.id]);
  }, [activeTab, allFilteredNotifications, archivedIds, removedIds]);

  const tabCount = 2;
  const tabPillWidth = tabContainerWidth > 4 ? (tabContainerWidth - 4) / tabCount : 0;

  React.useEffect(() => {
    if (!tabPillWidth) return;
    Animated.spring(tabIndicatorX, {
      toValue: activeTab * tabPillWidth,
      tension: 120,
      friction: 14,
      useNativeDriver: true,
    }).start();
  }, [activeTab, tabPillWidth, tabIndicatorX]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await fetchNotifications();
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchNotifications]);

  const markAsRead = useCallback(
    async (item: NotificationItemModel) => {
      if (item.read) return;
      setReadOverrides((prev) => ({ ...prev, [item.id]: true }));
      if (backendIds.has(item.id)) {
        await markNotificationAsRead(item.id);
      }
    },
    [backendIds, markNotificationAsRead]
  );

  const makeAllRead = useCallback(async () => {
    const unread = visibleNotifications.filter((item) => !item.read);
    if (!unread.length) return;

    setReadOverrides((prev) => ({
      ...prev,
      ...Object.fromEntries(unread.map((item) => [item.id, true])),
    }));

    await Promise.all(
      unread
        .filter((item) => backendIds.has(item.id))
        .map((item) => markNotificationAsRead(item.id))
    );
  }, [visibleNotifications, backendIds, markNotificationAsRead]);

  const archiveNotification = useCallback((id: string) => {
    setArchivedIds((prev) => ({ ...prev, [id]: true }));
  }, []);

  const removeNotification = useCallback((id: string) => {
    setRemovedIds((prev) => ({ ...prev, [id]: true }));
  }, []);

  const renderRightActions = useCallback(
    (itemId: string) => {
      return (
        <View style={styles.swipeActionsWrap}>
          <TouchableOpacity
            style={[styles.swipeActionBtn, styles.swipeArchiveBtn]}
            activeOpacity={0.8}
            onPress={() => archiveNotification(itemId)}
          >
            {Platform.OS === 'ios' ? (
              <SymbolView name="archivebox" size={16} type="monochrome" tintColor="#FFFFFF" />
            ) : (
              <Ionicons name="archive-outline" size={16} color="#FFFFFF" />
            )}
            <Text style={styles.swipeActionText}>Archive</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.swipeActionBtn, styles.swipeRemoveBtn]}
            activeOpacity={0.8}
            onPress={() => removeNotification(itemId)}
          >
            {Platform.OS === 'ios' ? (
              <SymbolView name="trash" size={16} type="monochrome" tintColor="#FFFFFF" />
            ) : (
              <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
            )}
            <Text style={styles.swipeActionText}>Remove</Text>
          </TouchableOpacity>
        </View>
      );
    },
    [archiveNotification, removeNotification]
  );

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.topHeaderOverlayWrap, { opacity: topOverlayOpacity }]}>
        <ProgressiveBlurOverlay height={158} blurStrength="low" style={styles.topHeaderOverlay} />
      </Animated.View>

      <View style={[styles.headerContainer, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Notifications</Text>
          <View style={styles.headerActionShadowWrap}>
            {canUseLiquidGlass ? (
              <LiquidGlassView
                style={styles.headerActionGlass}
                effect="clear"
                interactive
                colorScheme="light"
                tintColor="rgba(255,255,255,0.12)"
              >
                <View style={styles.headerActionGroup}>
                  {canUseSwiftUiContextMenu ? (
                    <Host>
                      <ContextMenu activationMethod="singlePress">
                        <ContextMenu.Items>
                          <SwiftUIButton systemImage="checkmark.circle" onPress={() => void makeAllRead()}>
                            Make all read
                          </SwiftUIButton>
                        </ContextMenu.Items>
                        <ContextMenu.Trigger>
                          <TouchableOpacity style={styles.headerActionButton} activeOpacity={0.75}>
                            {Platform.OS === 'ios' ? (
                              <SymbolView name="ellipsis" size={19} type="monochrome" tintColor="#1D2939" />
                            ) : (
                              <Ionicons name="ellipsis-horizontal" size={20} color="#1D2939" />
                            )}
                          </TouchableOpacity>
                        </ContextMenu.Trigger>
                      </ContextMenu>
                    </Host>
                  ) : (
                    <TouchableOpacity style={styles.headerActionButton} activeOpacity={0.75} onPress={() => void makeAllRead()}>
                      {Platform.OS === 'ios' ? (
                        <SymbolView name="ellipsis" size={19} type="monochrome" tintColor="#1D2939" />
                      ) : (
                        <Ionicons name="ellipsis-horizontal" size={20} color="#1D2939" />
                      )}
                    </TouchableOpacity>
                  )}
                  <View style={styles.headerActionDivider} />
                  <TouchableOpacity
                    style={styles.headerActionButton}
                    activeOpacity={0.75}
                    onPress={() => navigation.navigate('Profile')}
                  >
                    {Platform.OS === 'ios' ? (
                      <SymbolView name="gearshape" size={19} type="monochrome" tintColor="#1D2939" />
                    ) : (
                      <Ionicons name="settings-outline" size={20} color="#1D2939" />
                    )}
                  </TouchableOpacity>
                </View>
              </LiquidGlassView>
            ) : (
              <View style={styles.headerActionGroup}>
                <TouchableOpacity style={styles.headerActionButton} activeOpacity={0.75} onPress={() => void makeAllRead()}>
                  {Platform.OS === 'ios' ? (
                    <SymbolView name="ellipsis" size={19} type="monochrome" tintColor="#1D2939" />
                  ) : (
                    <Ionicons name="ellipsis-horizontal" size={20} color="#1D2939" />
                  )}
                </TouchableOpacity>
                <View style={styles.headerActionDivider} />
                <TouchableOpacity
                  style={styles.headerActionButton}
                  activeOpacity={0.75}
                  onPress={() => navigation.navigate('Profile')}
                >
                  {Platform.OS === 'ios' ? (
                    <SymbolView name="gearshape" size={19} type="monochrome" tintColor="#1D2939" />
                  ) : (
                    <Ionicons name="settings-outline" size={20} color="#1D2939" />
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
        <View
          style={styles.tabContainer}
          onLayout={(event) => setTabContainerWidth(event.nativeEvent.layout.width)}
        >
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
          <TouchableOpacity style={styles.tabBtn} onPress={() => setActiveTab(0)} activeOpacity={0.7}>
            <Text style={[styles.tabText, activeTab === 0 && styles.tabTextActive]}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabBtn} onPress={() => setActiveTab(1)} activeOpacity={0.7}>
            <Text style={[styles.tabText, activeTab === 1 && styles.tabTextActive]}>Archived</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Animated.FlatList
        data={visibleNotifications}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={{ paddingTop: headerHeight + 8, paddingBottom: 24 }}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing || isLoadingNotifications}
            onRefresh={handleRefresh}
            tintColor="#7B7B80"
            colors={['#7B7B80']}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>
              {activeTab === 1 ? 'No archived notifications' : 'No notifications yet'}
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const copy = buildCopy(item, index);
          const isInviteAccepted = copy.badge === 'accepted';
          const badgeSymbolName = (
            isInviteAccepted ? 'person.badge.checkmark' : 'envelope.fill'
          ) as any;

          return (
            <Swipeable
              renderRightActions={() => renderRightActions(item.id)}
              overshootRight={false}
              rightThreshold={36}
              friction={1.6}
              containerStyle={styles.swipeContainer}
            >
              <TouchableOpacity
                activeOpacity={0.86}
                onPress={() => void markAsRead(item)}
                style={styles.rowTouchable}
              >
                <View style={styles.avatarWrap}>
                  <View style={styles.avatarBase}>
                    <View style={styles.avatarAccent} />
                    <View style={styles.avatarEyesWrap}>
                      <View style={styles.avatarEye} />
                      <View style={styles.avatarEye} />
                    </View>
                    <View style={styles.avatarMouth} />
                  </View>

                  <View
                    style={[
                      styles.avatarBadge,
                      { backgroundColor: isInviteAccepted ? '#08B26D' : '#6E3CE6' },
                    ]}
                  >
                    {Platform.OS === 'ios' ? (
                      <SymbolView
                        name={badgeSymbolName}
                        size={12}
                        type="monochrome"
                        tintColor="#FFFFFF"
                      />
                    ) : (
                      <Ionicons
                        name={isInviteAccepted ? 'checkmark' : 'mail'}
                        size={11}
                        color="#FFFFFF"
                      />
                    )}
                  </View>
                </View>

                <View style={styles.textWrap}>
                  <Text style={styles.bodyText}>
                    <Text style={styles.actorText}>{copy.actor}</Text>
                    <Text>{` ${copy.action} ${copy.target} `}</Text>
                    <Text style={styles.timeText}>{formatClockTime(item.createdAt)}</Text>
                  </Text>
                </View>
              </TouchableOpacity>
            </Swipeable>
          );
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
  topHeaderOverlayWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 8,
  },
  topHeaderOverlay: {
    zIndex: 8,
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: 'transparent',
    zIndex: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: 'InstrumentSans_600SemiBold',
    color: '#000000',
  },
  headerActionShadowWrap: {
    borderRadius: 22,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  headerActionGlass: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  headerActionGroup: {
    width: 98,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  headerActionButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActionDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  tabContainer: {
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
  tabBtn: {
    flex: 1,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'InstrumentSans_500Medium',
    color: '#516778',
  },
  tabTextActive: {
    color: '#016CFF',
    fontFamily: 'InstrumentSans_600SemiBold',
  },
  list: {
    flex: 1,
    paddingHorizontal: 0,
  },
  rowTouchable: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: 12,
    paddingRight: 22,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  swipeContainer: {
    backgroundColor: '#FFFFFF',
  },
  swipeActionsWrap: {
    width: 176,
    marginRight: 16,
    marginVertical: 8,
    borderRadius: 14,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  swipeActionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  swipeArchiveBtn: {
    backgroundColor: '#4B5563',
  },
  swipeRemoveBtn: {
    backgroundColor: '#E22023',
  },
  swipeActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'InstrumentSans_600SemiBold',
  },
  avatarWrap: {
    width: 68,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    paddingTop: 3,
  },
  avatarBase: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8DF8A',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  avatarAccent: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: 18,
    backgroundColor: '#F3D061',
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatarEyesWrap: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 3,
  },
  avatarEye: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#111111',
  },
  avatarMouth: {
    marginTop: 6,
    width: 4,
    height: 12,
    borderRadius: 2,
    backgroundColor: '#111111',
  },
  avatarBadge: {
    position: 'absolute',
    right: 10,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    paddingRight: 4,
    justifyContent: 'center',
    minHeight: 48,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#131318',
    fontFamily: 'InstrumentSans_400Regular',
    letterSpacing: -0.15,
    textAlign: 'left',
    alignSelf: 'flex-start',
  },
  actorText: {
    fontFamily: 'InstrumentSans_700Bold',
  },
  timeText: {
    color: '#9E9EA4',
    fontFamily: 'InstrumentSans_400Regular',
  },
  separator: {
    marginLeft: 80,
    marginRight: 22,
    height: 1,
    backgroundColor: '#E3E2E7',
  },
  emptyWrap: {
    paddingTop: 80,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    color: '#7B7B80',
    fontFamily: 'InstrumentSans_500Medium',
  },
});
