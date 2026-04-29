import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Image,
    Dimensions,
    Animated as RNAnimated,
    Easing,
    Keyboard,
    KeyboardEvent,
    ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SvgXml } from 'react-native-svg';
import Constants from 'expo-constants';
// SwiftUI imports - only available on iOS
let SwiftUIComponents: any = null;
let SwiftUIModifiers: any = null;
if (Platform.OS === 'ios') {
    try {
        SwiftUIComponents = require('@expo/ui/swift-ui');
        SwiftUIModifiers = require('@expo/ui/swift-ui/modifiers');
    } catch (e) {
        // Module not available
    }
}
const { Host, Button, ContextMenu } = SwiftUIComponents || {};
const { frame, clipShape } = SwiftUIModifiers || {};

// Liquid Glass imports - only available on iOS 26+
let LiquidGlassView: any = null;
let isLiquidGlassSupported = false;
if (Platform.OS === 'ios') {
    try {
        const liquidGlass = require('@callstack/liquid-glass');
        LiquidGlassView = liquidGlass.LiquidGlassView;
        isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
    } catch (e) {
        // Liquid Glass not available
    }
}
import { RootStackParamList } from '../navigation';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';
import { SwipeableMessageBubbleV2 } from '../components/SwipeableMessageBubbleV2';
import ChatEmptyState from '../components/ChatEmptyState';
import { useAuth } from '../services/AuthContext';
import {
    fetchEventMessages,
    sendEventMessage,
    subscribeToEventMessages,
    unsubscribeFromEventMessages,
    type EventMessage,
} from '../services/eventChatService';


const { width: SCREEN_WIDTH } = Dimensions.get('window');

/* ── SVG Icons ── */
const chevronLeftSvg = `<svg width="9" height="16" viewBox="0 0 9 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 1L1 8L8 15" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const moreIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 7C12.5523 7 13 6.55228 13 6C13 5.44772 12.5523 5 12 5C11.4477 5 11 5.44772 11 6C11 6.55228 11.4477 7 12 7ZM12 13C12.5523 13 13 12.5523 13 12C13 11.4477 12.5523 11 12 11C11.4477 11 11 11.4477 11 12C11 12.5523 11.4477 13 12 13ZM12 19C12.5523 19 13 18.5523 13 18C13 17.4477 12.5523 17 12 17C11.4477 17 11 17.4477 11 18C11 18.5523 11.4477 19 12 19Z" fill="#000000"/></svg>`;

// Send button SVG
const getSendButtonSvg = (primaryColor: string) => `<svg width="51" height="36" viewBox="0 0 51 36" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="51" height="36" rx="18" fill="${primaryColor}"/><path d="M19.6667 18L25.5001 12.1667M25.5001 12.1667L31.3334 18M25.5001 12.1667V23.8334" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;



// Status Icons
const clockIconSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="6" cy="6" r="5" stroke="#859BAB" stroke-width="1.5"/><path d="M6 3.5V6L8 7.5" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round"/></svg>`;

const singleTickSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.5 6L5 8.5L10 3.5" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const getDoubleTickSvg = (color: string) => `<svg width="14" height="12" viewBox="0 0 14 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.5 6.5L4 9L9 4" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 6.5L8 9L13 4" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const closeIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 5L5 15M5 5L15 15" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const replyIconSmallSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 14L4 9L9 4" stroke="#667085" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9H14C16.7614 9 19 11.2386 19 14C19 16.7614 16.7614 19 14 19H11" stroke="#667085" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── Types ── */
type NavigationProp = StackNavigationProp<RootStackParamList, 'ChatDetail'>;
type ChatDetailRouteProp = RouteProp<RootStackParamList, 'ChatDetail'>;

type MessageStatus = 'sending' | 'sent' | 'read';

interface Message {
    id: string;
    text: string;
    timestamp: string;
    isSent: boolean;
    status: MessageStatus;
    isNew?: boolean;
    senderName?: string;
    senderAvatar?: string;
    replyTo?: {
        id: string;
        text: string;
        sender: string;
    };
    highlight?: boolean;
}

/* ── Mock Messages ── */
const MOCK_MESSAGES: Message[] = [
    {
        id: '1',
        text: 'Hey! How are you doing?',
        timestamp: '2:37 AM',
        isSent: false,
        status: 'read',
    },
    {
        id: '2',
        text: "I'm doing great! Thanks for asking 😊",
        timestamp: '2:38 AM',
        isSent: true,
        status: 'read',
    },
    {
        id: '3',
        text: 'Did you see the new event announcement?',
        timestamp: '2:39 AM',
        isSent: false,
        status: 'read',
    },
    {
        id: '4',
        text: "Yes! I'm planning to attend. Are you going?",
        timestamp: '2:40 AM',
        isSent: true,
        status: 'read',
    },
    {
        id: '5',
        text: "Absolutely! It looks like it's going to be amazing",
        timestamp: '2:41 AM',
        isSent: false,
        status: 'read',
    },
    {
        id: '6',
        text: "Perfect! Let's meet up there 🎉",
        timestamp: '2:42 AM',
        isSent: true,
        status: 'read',
    },
];

// Ease-out-back curve for snappy bounce effect
const easeOutBack = Easing.bezier(0.34, 1.56, 0.64, 1);

interface ReplyPreviewProps {
    replyingTo: { id: string; text: string; sender: string } | null;
    onCancel: () => void;
    primaryColor: string;
}

const ReplyPreview: React.FC<ReplyPreviewProps> = ({ replyingTo, onCancel, primaryColor }) => {
    if (!replyingTo) return null;

    return (
        <View style={styles.replyPreviewContainer}>
            <View style={[styles.replyBar, { backgroundColor: primaryColor }]} />
            <View style={styles.replyContent}>
                <Text style={[styles.replyToDisplay, { color: primaryColor }]} numberOfLines={1}>
                    Reply to <Text style={styles.replyPreviewSenderBold}>{replyingTo.sender}</Text>
                </Text>
                <Text style={styles.replyMessagePreview} numberOfLines={1}>
                    {replyingTo.text}
                </Text>
            </View>
            <TouchableOpacity onPress={onCancel} style={styles.closeReplyButton}>
                <SvgXml xml={closeIconSvg} width={20} height={20} />
            </TouchableOpacity>
        </View>
    );
};



// Animated Message Bubble Component
const AnimatedMessageBubble = ({
    message,
    primaryColor,
    isRTL,
    onSwipeToReply,
    isGroup,
}: {
    message: Message;
    primaryColor: string;
    isRTL: boolean;
    onSwipeToReply: (id: string, text: string, sender: string) => void;
    isGroup?: boolean;
}) => {
    // Animation values
    const scaleAnim = useRef(new RNAnimated.Value(message.isNew ? 0 : 1)).current;
    const [contentWidth, setContentWidth] = useState(0);

    // Reply Context Component
    const ReplyContext = () => {
        if (!message.replyTo) return null;
        // Don't render until we know the width to constrain to
        if (contentWidth === 0) return null;

        const isSent = message.isSent;
        const barColor = isSent ? '#FFFFFF' : primaryColor;
        const textColor = isSent ? '#FFFFFF' : primaryColor;
        const subTextColor = isSent ? 'rgba(255, 255, 255, 0.8)' : '#667085';

        return (
            <View style={[styles.replyContextContainer, { maxWidth: contentWidth }]}>
                <View style={[styles.replyContextBar, { backgroundColor: barColor }]} />
                <View style={styles.replyContextContent}>
                    <Text style={[styles.replyContextLabel, { color: textColor }]} numberOfLines={1}>
                        Reply to <Text style={[styles.replyContextSender, { color: textColor }]}>{message.replyTo.sender}</Text>
                    </Text>
                    <Text style={[styles.replyContextMessage, { color: subTextColor }]} numberOfLines={1}>
                        {message.replyTo.text}
                    </Text>
                </View>
            </View>
        );
    };
    const translateYAnim = useRef(new RNAnimated.Value(message.isNew ? 20 : 0)).current;
    const highlightAnim = useRef(new RNAnimated.Value(0)).current;

    // Status animation values
    const clockOpacity = useRef(new RNAnimated.Value(message.status === 'sending' ? 1 : 0)).current;
    const singleTickOpacity = useRef(new RNAnimated.Value(message.status === 'sent' ? 1 : 0)).current;
    const doubleTickOpacity = useRef(new RNAnimated.Value(message.status === 'read' ? 1 : 0)).current;

    useEffect(() => {
        if (message.isNew) {
            // Entry animation - scale up with bounce + translate Y
            RNAnimated.parallel([
                RNAnimated.spring(scaleAnim, {
                    toValue: 1,
                    useNativeDriver: true,
                    friction: 6,
                    tension: 100,
                }),
                RNAnimated.spring(translateYAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    friction: 6,
                    tension: 100,
                }),
            ]).start();
        }
    }, [message.isNew]);

    useEffect(() => {
        // Status change animations with 0.2s cross-dissolve
        const config = { duration: 200, useNativeDriver: true };

        if (message.status === 'sending') {
            RNAnimated.parallel([
                RNAnimated.timing(clockOpacity, { toValue: 1, ...config }),
                RNAnimated.timing(singleTickOpacity, { toValue: 0, ...config }),
                RNAnimated.timing(doubleTickOpacity, { toValue: 0, ...config }),
            ]).start();
        } else if (message.status === 'sent') {
            RNAnimated.parallel([
                RNAnimated.timing(clockOpacity, { toValue: 0, ...config }),
                RNAnimated.timing(singleTickOpacity, { toValue: 1, ...config }),
                RNAnimated.timing(doubleTickOpacity, { toValue: 0, ...config }),
            ]).start();
        } else if (message.status === 'read') {
            RNAnimated.parallel([
                RNAnimated.timing(clockOpacity, { toValue: 0, ...config }),
                RNAnimated.timing(singleTickOpacity, { toValue: 0, ...config }),
                RNAnimated.timing(doubleTickOpacity, { toValue: 1, ...config }),
            ]).start();
        }
    }, [message.status]);

    // Highlight flash animation when scrolling to original
    useEffect(() => {
        if (message.highlight) {
            RNAnimated.sequence([
                RNAnimated.timing(highlightAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                RNAnimated.timing(highlightAnim, {
                    toValue: 0,
                    duration: 300,
                    delay: 500,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [message.highlight]);

    const animatedStyle = {
        transform: [
            { scale: scaleAnim },
            { translateY: translateYAnim },
        ],
    };

    const highlightStyle = {
        backgroundColor: highlightAnim.interpolate({
            inputRange: [0, 1],
            outputRange: ['transparent', 'rgba(63, 82, 255, 0.2)'],
        }),
    };

    const bubbleContent = (
        <RNAnimated.View
            style={[styles.bubbleHighlight, highlightStyle]}
            onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}
        >
            <Text style={message.isSent ? styles.sentMessageText : styles.receivedMessageText}>
                {message.text}
            </Text>
        </RNAnimated.View>
    );


    if (message.isSent) {
        return (
            <RNAnimated.View style={[styles.sentMessageContainer, isRTL && styles.sentMessageContainerRTL, animatedStyle]}>
                <SwipeableMessageBubbleV2
                    messageId={message.id}
                    messageText={message.text}
                    senderName="You"
                    isSent={true}
                    primaryColor={primaryColor}
                    onSwipeToReply={onSwipeToReply}
                >
                    <View style={[styles.sentBubble, { backgroundColor: primaryColor }]}>
                        <ReplyContext />
                        {bubbleContent}
                    </View>
                </SwipeableMessageBubbleV2>
                <View style={styles.messageMeta}>
                    <Text style={styles.timestamp}>{message.timestamp}</Text>
                    <View style={styles.statusContainer}>
                        <RNAnimated.View style={[styles.statusIcon, { opacity: clockOpacity }]}>
                            <SvgXml xml={clockIconSvg} width={12} height={12} />
                        </RNAnimated.View>
                        <RNAnimated.View style={[styles.statusIcon, { opacity: singleTickOpacity }]}>
                            <SvgXml xml={singleTickSvg} width={12} height={12} />
                        </RNAnimated.View>
                        <RNAnimated.View style={[styles.statusIcon, { opacity: doubleTickOpacity }]}>
                            <SvgXml xml={getDoubleTickSvg(primaryColor)} width={14} height={12} />
                        </RNAnimated.View>
                    </View>
                </View>
            </RNAnimated.View>
        );
    }

    const senderLabel = message.senderName || 'Member';

    return (
        <RNAnimated.View style={[styles.receivedMessageContainer, isRTL && styles.receivedMessageContainerRTL, animatedStyle]}>
            {isGroup && (
                <View style={[styles.groupSenderRow, isRTL && styles.groupSenderRowRTL]}>
                    {message.senderAvatar ? (
                        <Image source={{ uri: message.senderAvatar }} style={styles.groupSenderAvatar} />
                    ) : (
                        <View style={[styles.groupSenderAvatarPlaceholder, { backgroundColor: primaryColor + '33' }]}>
                            <Text style={[styles.groupSenderAvatarInitial, { color: primaryColor }]}>
                                {senderLabel.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                    )}
                    <Text style={[styles.groupSenderName, { color: primaryColor }]}>{senderLabel}</Text>
                </View>
            )}
            <SwipeableMessageBubbleV2
                messageId={message.id}
                messageText={message.text}
                senderName={senderLabel}
                isSent={false}
                primaryColor={primaryColor}
                onSwipeToReply={onSwipeToReply}
            >
                <View style={styles.receivedBubble}>
                    <ReplyContext />
                    {bubbleContent}
                </View>
            </SwipeableMessageBubbleV2>
            <Text style={styles.timestamp}>{message.timestamp}</Text>
        </RNAnimated.View>
    );
};

export default function ChatDetailScreen() {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<ChatDetailRouteProp>();
    const insets = useSafeAreaInsets();
    const { t, isRTL } = useLocalization();
    const { primaryColor, chatBackgroundColor } = useTheme();
    const { user } = useAuth();
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);
    const [replyingTo, setReplyingTo] = useState<{ id: string; text: string; sender: string } | null>(null);
    const flatListRef = useRef<FlatList>(null);
    const [keyboardHeight, setKeyboardHeight] = useState(0);
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

    // Send button animation
    const sendButtonScale = useRef(new RNAnimated.Value(0)).current;
    const sendButtonOpacity = useRef(new RNAnimated.Value(0)).current;


    useEffect(() => {
        const hasText = message.trim().length > 0;
        RNAnimated.parallel([
            RNAnimated.spring(sendButtonScale, {
                toValue: hasText ? 1 : 0,
                useNativeDriver: true,
                friction: 6,
                tension: 100,
            }),
            RNAnimated.timing(sendButtonOpacity, {
                toValue: hasText ? 1 : 0,
                duration: 150,
                useNativeDriver: true,
            }),
        ]).start();
    }, [message]);



    const {
        id: chatId,
        name = 'Group Chat',
        avatarUrl,
        isOnline = false,
        isGroup = false,
        memberCount,
    } = route.params || {};

    // Helper: convert EventMessage → Message
    const toMessage = useCallback((em: EventMessage): Message => ({
        id: em.id,
        text: em.text,
        timestamp: new Date(em.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isSent: em.user_id === (user?.id ?? ''),
        status: 'read' as const,
        senderName: em.sender_name,
        senderAvatar: em.sender_avatar,
    }), [user?.id]);

    // Load initial messages and subscribe to real-time updates for group chats
    useEffect(() => {
        if (!isGroup || !chatId) {
            // Private chat — keep mock messages for now
            setMessages(MOCK_MESSAGES);
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: false }), 100);
            return;
        }

        let channel: ReturnType<typeof subscribeToEventMessages> | null = null;

        const load = async () => {
            setIsLoadingMessages(true);
            const fetched = await fetchEventMessages(chatId);
            setMessages(fetched.map(toMessage));
            setIsLoadingMessages(false);
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: false }), 100);
        };

        load();

        // Real-time: append incoming messages that aren't from the current user
        // (our own sent messages are appended optimistically in handleSend)
        channel = subscribeToEventMessages(chatId, (newMsg) => {
            if (newMsg.user_id === (user?.id ?? '')) return; // skip own echo
            setMessages((prev) => {
                // Deduplicate by id
                if (prev.some((m) => m.id === newMsg.id)) return prev;
                return [...prev, { ...toMessage(newMsg), isNew: true }];
            });
        });

        return () => {
            if (channel) unsubscribeFromEventMessages(channel);
        };
    }, [chatId, isGroup]);

    useEffect(() => {
        if (!isGroup) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: false });
            }, 100);
        }
    }, [isGroup]);

    // Keyboard event listeners
    useEffect(() => {
        const keyboardWillShowListener = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
            (event: KeyboardEvent) => {
                setKeyboardHeight(event.endCoordinates.height);
                setIsKeyboardVisible(true);
                // Scroll to bottom when keyboard opens
                setTimeout(() => {
                    flatListRef.current?.scrollToEnd({ animated: true });
                }, 100);
            }
        );

        const keyboardWillHideListener = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
            () => {
                setKeyboardHeight(0);
                setIsKeyboardVisible(false);
            }
        );

        return () => {
            keyboardWillShowListener.remove();
            keyboardWillHideListener.remove();
        };
    }, []);

    // Auto-scroll to bottom when new message is added (especially for sent messages)
    useEffect(() => {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage?.isSent && lastMessage?.isNew) {
            // Use longer delay when keyboard is open to ensure proper layout
            const scrollDelay = isKeyboardVisible ? 300 : 100;
            requestAnimationFrame(() => {
                setTimeout(() => {
                    flatListRef.current?.scrollToEnd({ animated: true });
                }, scrollDelay);
            });
        }
    }, [messages, isKeyboardVisible]);

    const handleSwipeToReply = useCallback((id: string, text: string, sender: string) => {
        setReplyingTo({ id, text, sender });
        // Haptic feedback is already handled in SwipeableMessageBubbleV2, but we could add another distinct one here if needed
    }, []);

    const handleClearChat = useCallback(() => {
        setMessages([]);
    }, []);


    const handleSend = useCallback(async () => {
        if (!message.trim()) return;

        const messageText = message.trim();
        const tempId = `temp_${Date.now()}`;

        // Optimistically add the message immediately
        const optimisticMsg: Message = {
            id: tempId,
            text: messageText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isSent: true,
            isNew: true,
            status: 'sending',
            replyTo: replyingTo || undefined,
        };

        setMessages((prev) => [...prev, optimisticMsg]);
        setMessage('');
        setReplyingTo(null);

        flatListRef.current?.scrollToEnd({ animated: false });
        const scrollDelay = isKeyboardVisible ? 400 : 100;
        requestAnimationFrame(() => {
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), scrollDelay);
        });
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), scrollDelay + 300);

        if (isGroup && chatId && user) {
            // Send to Supabase — replace temp message with real one on success
            const sent = await sendEventMessage({
                eventId: chatId,
                userId: user.id,
                senderName: user.user_metadata?.full_name || user.email || 'You',
                senderAvatar: user.user_metadata?.avatar_url,
                text: messageText,
            });

            if (sent) {
                setMessages((prev) =>
                    prev.map((m) =>
                        m.id === tempId
                            ? { ...toMessage(sent), isNew: false, status: 'sent' as const }
                            : m
                    )
                );
            } else {
                // Mark as failed if send errors
                setMessages((prev) =>
                    prev.map((m) => (m.id === tempId ? { ...m, status: 'sent' as const } : m))
                );
            }
        } else {
            // Private chat — simulate status changes
            setTimeout(() => {
                setMessages((prev) =>
                    prev.map((m) => (m.id === tempId ? { ...m, status: 'sent' as const } : m))
                );
                setTimeout(() => {
                    setMessages((prev) =>
                        prev.map((m) => (m.id === tempId ? { ...m, status: 'read' as const } : m))
                    );
                }, 1500);
            }, 1000);
        }
    }, [message, isGroup, chatId, user, replyingTo, isKeyboardVisible, toMessage]);

    const renderMessage = ({ item }: { item: Message }) => {
        return (
            <AnimatedMessageBubble
                message={item}
                primaryColor={primaryColor}
                isRTL={isRTL}
                onSwipeToReply={handleSwipeToReply}
                isGroup={isGroup}
            />
        );
    };

    const renderHeader = () => (
        <View style={styles.todayBadgeContainer}>
            <View style={styles.todayBadge}>
                <Text style={styles.todayBadgeText}>{t('Today')}</Text>
            </View>
        </View>
    );

    // Handle scroll failures (for scrollToIndex)
    const onScrollToIndexFailed = (info: { index: number; highestMeasuredFrameIndex: number; averageItemLength: number }) => {
        // Wait for layout and try again
        setTimeout(() => {
            flatListRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
            });
        }, 100);
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: chatBackgroundColor }]}
            enabled
            keyboardVerticalOffset={0}
        >
            <StatusBar style="dark" />

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: chatBackgroundColor }]}>
                <View style={[styles.headerContent, isRTL && styles.headerContentRTL]}>
                    {/* Swift UI Circular Back Button */}
                    {Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient' && Host && Button ? (
                        <Host style={styles.swiftUiBackHost}>
                            <Button
                                variant="glass"
                                systemImage="chevron.left"
                                modifiers={[frame?.({ width: 44, height: 44 }), clipShape?.('circle')]}
                                onPress={() => navigation.goBack()}
                            />
                        </Host>
                    ) : (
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
                    )}

                    {/* Avatar and Info */}
                    <View style={[styles.userInfo, isRTL && styles.userInfoRTL]}>
                        <Image
                            source={{
                                uri: avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=BED7FF&color=fff`
                            }}
                            style={styles.avatar}
                        />
                        <View style={styles.userTextInfo}>
                            <Text style={styles.userName} numberOfLines={1}>{name}</Text>
                            {isGroup ? (
                                memberCount != null && memberCount > 0 ? (
                                    <Text style={styles.memberCountStatus}>{memberCount} {t('members')}</Text>
                                ) : null
                            ) : (
                                isOnline && (
                                    <Text style={styles.onlineStatus}>{t('Online')}</Text>
                                )
                            )}
                        </View>
                    </View>

                    {/* More Options */}
                    {Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient' && ContextMenu && Host && Button ? (
                        <Host style={styles.swiftUiMoreHost}>
                            <ContextMenu activationMethod="singlePress">
                                <ContextMenu.Trigger>
                                    <Button
                                        variant="glass"
                                        systemImage="ellipsis"
                                        modifiers={[frame?.({ width: 44, height: 44 }), clipShape?.('circle')]}
                                        onPress={() => { }}
                                    />
                                </ContextMenu.Trigger>
                                <ContextMenu.Items>
                                    <Button
                                        systemImage="trash"
                                        onPress={handleClearChat}
                                    >
                                        Clear Chat
                                    </Button>
                                    <Button
                                        systemImage="bell.slash"
                                        onPress={() => { /* TODO: Mute notifications */ }}
                                    >
                                        Mute Notifications
                                    </Button>
                                    <Button
                                        systemImage="exclamationmark.triangle"
                                        onPress={() => { /* TODO: Report */ }}
                                    >
                                        Report
                                    </Button>
                                    <Button
                                        role="destructive"
                                        systemImage="hand.raised.fill"
                                        onPress={() => { /* TODO: Block user */ }}
                                    >
                                        Block
                                    </Button>
                                </ContextMenu.Items>
                            </ContextMenu>
                        </Host>
                    ) : (
                        <TouchableOpacity style={styles.moreButton} activeOpacity={0.7}>
                            <Text style={styles.moreDots}>...</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Messages List Container */}
            <View style={{ flex: 1, minHeight: 0 }}>
                {isLoadingMessages ? (
                    <View style={styles.messagesLoading}>
                        <ActivityIndicator size="large" color={primaryColor} />
                    </View>
                ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={[
                        styles.messagesList,
                        { flexGrow: 1, paddingBottom: 100 }
                    ]}
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={messages.length > 0 ? renderHeader : null}
                    removeClippedSubviews={false}
                    windowSize={15}
                    initialNumToRender={20}
                    maxToRenderPerBatch={10}
                    updateCellsBatchingPeriod={50}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="none"
                    scrollEnabled
                    onContentSizeChange={() => {
                        const lastMessage = messages[messages.length - 1];
                        if (lastMessage?.isSent || lastMessage?.isNew) {
                            requestAnimationFrame(() => {
                                flatListRef.current?.scrollToEnd({ animated: true });
                            });
                        }
                    }}
                    onScrollToIndexFailed={onScrollToIndexFailed}
                    ListEmptyComponent={
                        <ChatEmptyState
                            name={name}
                            avatarUrl={avatarUrl}
                        />
                    }
                />
                )}
            </View>


            {/* Input Bar */}
            {LiquidGlassView && isLiquidGlassSupported ? (
                <LiquidGlassView
                    style={[styles.liquidGlassInputContainer, { paddingBottom: insets.bottom + 8 }]}
                    effect="regular"
                    interactive
                >
                    <View style={styles.inputContent}>
                        {replyingTo && (
                            <ReplyPreview
                                replyingTo={replyingTo}
                                onCancel={() => setReplyingTo(null)}
                                primaryColor={primaryColor}
                            />
                        )}
                        <View style={styles.inputWrapper}>
                            {/* Plus Button with Context Menu */}
                            {Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient' && ContextMenu && Host && Button ? (
                                <Host style={styles.plusButton}>
                                    <ContextMenu activationMethod="singlePress">
                                        <ContextMenu.Trigger>
                                            <Button
                                                variant="borderless"
                                                systemImage="plus.circle"
                                                color="#8A8A8A"
                                                modifiers={[frame?.({ width: 32, height: 32 })]}
                                                onPress={() => { }}
                                            />
                                        </ContextMenu.Trigger>
                                        <ContextMenu.Items>
                                            <Button
                                                systemImage="doc"
                                                onPress={() => { /* TODO: Handle file upload */ }}
                                            >
                                                File
                                            </Button>
                                            <Button
                                                systemImage="photo"
                                                onPress={() => { /* TODO: Handle image/video upload */ }}
                                            >
                                                Image/Video
                                            </Button>
                                        </ContextMenu.Items>
                                    </ContextMenu>
                                </Host>
                            ) : (
                                <TouchableOpacity
                                    style={styles.plusButton}
                                    activeOpacity={0.7}
                                    onPress={() => {
                                        // TODO: Show native action sheet for Android
                                    }}
                                >
                                    <Text style={{ fontSize: 24, color: '#8A8A8A' }}>+</Text>
                                </TouchableOpacity>
                            )}

                            {/* Message Input - Wrapped in Liquid Glass */}
                            <LiquidGlassView
                                style={[styles.textInputContainer, isRTL && styles.textInputContainerRTL]}
                                effect="regular"
                                isInteractive
                            >
                                <TextInput
                                    style={[styles.textInput, isRTL && styles.textInputRTL]}
                                    placeholder={t('Message')}
                                    placeholderTextColor="#858C9B"
                                    value={message}
                                    onChangeText={setMessage}
                                    multiline
                                    maxLength={1000}
                                />
                                <RNAnimated.View
                                    style={[
                                        styles.sendButtonContainer,
                                        {
                                            transform: [{ scale: sendButtonScale }],
                                            opacity: sendButtonOpacity,
                                        }
                                    ]}
                                >
                                    <TouchableOpacity
                                        onPress={handleSend}
                                        activeOpacity={0.7}
                                        style={styles.sendButtonTouchable}
                                    >
                                        <SvgXml xml={getSendButtonSvg(primaryColor)} width={51} height={36} />
                                    </TouchableOpacity>
                                </RNAnimated.View>
                            </LiquidGlassView>
                        </View>
                    </View>
                </LiquidGlassView >
            ) : (
                // Fallback without Liquid Glass
                <View style={[styles.inputContainer, { paddingBottom: insets.bottom + 8 }]}>
                    <View style={styles.inputContent}>
                        {replyingTo && (
                            <ReplyPreview
                                replyingTo={replyingTo}
                                onCancel={() => setReplyingTo(null)}
                                primaryColor={primaryColor}
                            />
                        )}
                        <View style={styles.inputWrapper}>
                            {/* Plus Button */}
                            {Platform.OS === 'ios' && Constants.executionEnvironment !== 'storeClient' && ContextMenu && Host && Button ? (
                                <Host style={styles.plusButton}>
                                    <ContextMenu activationMethod="singlePress">
                                        <ContextMenu.Trigger>
                                            <Button
                                                variant="borderless"
                                                systemImage="plus.circle"
                                                color="#8A8A8A"
                                                modifiers={[frame?.({ width: 32, height: 32 })]}
                                                onPress={() => { }}
                                            />
                                        </ContextMenu.Trigger>
                                        <ContextMenu.Items>
                                            <Button systemImage="doc" onPress={() => { }}>File</Button>
                                            <Button systemImage="photo" onPress={() => { }}>Image/Video</Button>
                                        </ContextMenu.Items>
                                    </ContextMenu>
                                </Host>
                            ) : (
                                <TouchableOpacity style={styles.plusButton} activeOpacity={0.7}>
                                    <Text style={{ fontSize: 24, color: '#8A8A8A' }}>+</Text>
                                </TouchableOpacity>
                            )}

                            {/* Message Input */}
                            <View style={[styles.textInputContainer, isRTL && styles.textInputContainerRTL]}>
                                <TextInput
                                    style={[styles.textInput, isRTL && styles.textInputRTL]}
                                    placeholder={t('Message')}
                                    placeholderTextColor="#858C9B"
                                    value={message}
                                    onChangeText={setMessage}
                                    multiline
                                    maxLength={1000}
                                />
                                <RNAnimated.View
                                    style={[
                                        styles.sendButtonContainer,
                                        {
                                            transform: [{ scale: sendButtonScale }],
                                            opacity: sendButtonOpacity,
                                        }
                                    ]}
                                >
                                    <TouchableOpacity onPress={handleSend} activeOpacity={0.7} style={styles.sendButtonTouchable}>
                                        <SvgXml xml={getSendButtonSvg(primaryColor)} width={51} height={36} />
                                    </TouchableOpacity>
                                </RNAnimated.View>
                            </View>
                        </View>
                    </View>
                </View>
            )}
        </KeyboardAvoidingView >
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F2F4F7',
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    headerContentRTL: {
        flexDirection: 'row-reverse',
    },
    backButton: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#ECEFF2',
        alignItems: 'center',
        justifyContent: 'center',
    },
    swiftUiBackHost: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    swiftUiMoreHost: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    userInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 12,
        gap: 8,
    },
    userInfoRTL: {
        flexDirection: 'row-reverse',
    },
    avatar: {
        width: 42,
        height: 42,
        borderRadius: 10,
    },
    userTextInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    userName: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#000000',
        lineHeight: 20,
    },
    onlineStatus: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1BCC5D',
        lineHeight: 18,
    },
    memberCountStatus: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#859BAB',
        lineHeight: 18,
    },
    messagesLoading: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    groupSenderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
        paddingLeft: 2,
    },
    groupSenderRowRTL: {
        flexDirection: 'row-reverse',
        paddingLeft: 0,
        paddingRight: 2,
    },
    groupSenderAvatar: {
        width: 20,
        height: 20,
        borderRadius: 10,
    },
    groupSenderAvatarPlaceholder: {
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    groupSenderAvatarInitial: {
        fontSize: 10,
        fontFamily: 'InstrumentSans_700Bold',
    },
    groupSenderName: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    moreButton: {
        width: 34,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
    },
    moreDots: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        lineHeight: 28,
        marginTop: -8,
    },
    messagesList: {
        paddingHorizontal: 16,
        paddingTop: 16,
        // flexGrow is set inline to push messages to top
    },
    todayBadgeContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    todayBadge: {
        backgroundColor: '#ECEFF2',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 100,
    },
    todayBadgeText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#22292F',
    },
    receivedMessageContainer: {
        marginBottom: 4,
        alignSelf: 'flex-start',
    },
    receivedMessageContainerRTL: {
        alignSelf: 'flex-end',
    },
    receivedBubble: {
        backgroundColor: '#ECEFF2',
        borderRadius: 16,
        borderBottomLeftRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        maxWidth: SCREEN_WIDTH * 0.75,
        alignSelf: 'flex-start',
    },
    receivedMessageText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#000000',
        lineHeight: 20,
    },
    sentMessageContainer: {
        marginBottom: 4,
        alignSelf: 'flex-end',
    },
    sentMessageContainerRTL: {
        alignSelf: 'flex-start',
    },
    sentBubble: {
        borderRadius: 16,
        borderBottomRightRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        maxWidth: SCREEN_WIDTH * 0.75,
        alignSelf: 'flex-end',
    },
    sentMessageText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#FFFFFF',
        lineHeight: 20,
    },
    bubbleHighlight: {
        borderRadius: 16,
    },
    replyPreviewWrapper: {
        marginBottom: 4,
    },
    messageMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
        marginRight: 8,
    },
    statusContainer: {
        width: 14,
        height: 12,
        position: 'relative',
    },
    statusIcon: {
        position: 'absolute',
        top: 0,
        left: 0,
    },
    timestamp: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#859BAB',
    },
    keyboardAvoidingView: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    inputContainer: {
        backgroundColor: 'transparent',
        borderTopWidth: 0,
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    liquidGlassInputContainer: {
        marginHorizontal: 12,
        marginBottom: 8,
        borderRadius: 28,
        overflow: 'hidden',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        gap: 16,
        position: 'relative',
        zIndex: 10,
    },
    plusButton: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(120, 120, 128, 0.12)',
        borderRadius: 100,
        paddingLeft: 16,
        paddingRight: 4,
        height: 44,
    },
    textInputContainerRTL: {
        flexDirection: 'row-reverse',
        paddingLeft: 4,
        paddingRight: 16,
    },
    textInput: {
        flex: 1,
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939',
        maxHeight: 100,
        paddingVertical: 8,
    },
    textInputRTL: {
        textAlign: 'right',
    },
    sendButtonContainer: {
        width: 51,
        height: 36,
    },
    sendButtonTouchable: {
        width: 51,
        height: 36,
    },

    // Reply preview styles
    replyPreviewBar: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: '#F5F7F9',
        borderTopWidth: 2,
    },
    replyPreviewContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    replyPreviewText: {
        flex: 1,
        marginRight: 8,
    },
    replyPreviewSender: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
        marginBottom: 2,
    },
    replyPreviewMessage: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#666',
    },
    replyCloseButton: {
        fontSize: 16,
        color: '#999',
        padding: 8,
    },
    inputContent: {
        flexDirection: 'column',
        width: '100%',
    },
    replyPreviewContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.9)', // Slight transparency
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        marginHorizontal: 4, // Match input wrapper somewhat
    },
    replyBar: {
        width: 4,
        height: 36,
        borderRadius: 2,
        marginRight: 12,
    },
    replyContent: {
        flex: 1,
        justifyContent: 'center',
        gap: 2,
    },
    replyToDisplay: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_400Regular',
    },
    replyPreviewSenderBold: {
        fontFamily: 'InstrumentSans_700Bold',
    },
    replyMessagePreview: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#667085',
    },
    closeReplyButton: {
        padding: 4,
    },


    // Message Bubble Reply Context
    replyContextContainer: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    replyContextBar: {
        width: 2,
        borderRadius: 2,
        marginRight: 8,
    },
    replyContextContent: {
        flex: 1,
        justifyContent: 'center',
        gap: 4,
    },
    replyContextLabel: {
        fontSize: 10,
        fontFamily: 'InstrumentSans_400Regular',
    },
    replyContextSender: {
        fontFamily: 'InstrumentSans_700Bold',
    },
    replyContextMessage: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_400Regular',
    },
});
