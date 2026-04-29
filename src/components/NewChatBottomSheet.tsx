import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Image,
    Animated,
    Dimensions,
    PanResponder,
    BackHandler,
    Platform,
    Modal,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const closeIconSvg = `<svg viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.75 0.75L0.75 8.75M0.75 0.75L8.75 8.75" stroke="#668091" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const searchIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const chevronRightSvg = `<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 9L5 5L1 1" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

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

interface NewChatBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    onStartChat?: (memberId: string) => void;
}

interface SuggestedMember {
    id: string;
    name: string;
    avatar: string;
    avatarBg: string;
}

const SUGGESTED_MEMBERS: SuggestedMember[] = [
    { id: '1', name: 'Abi Grewich', avatar: 'https://ui-avatars.com/api/?name=Abi+Grewich&background=BED7FF&color=fff', avatarBg: '#BED7FF' },
    { id: '2', name: 'Addison Gray', avatar: 'https://ui-avatars.com/api/?name=Addison+Gray&background=FFD7BE&color=fff', avatarBg: '#FFD7BE' },
    { id: '3', name: 'Agatha Romanyuk', avatar: 'https://ui-avatars.com/api/?name=Agatha+Romanyuk&background=C1E1C1&color=fff', avatarBg: '#C1E1C1' },
    { id: '4', name: 'Aiden Mitchell', avatar: 'https://ui-avatars.com/api/?name=Aiden+Mitchell&background=FFE5B4&color=fff', avatarBg: '#FFE5B4' },
];

// Custom hook to create animation values that work with Fast Refresh
function useBottomSheetAnimation(visible: boolean, onClose: () => void) {
    const [animationValues, setAnimationValues] = useState(() => ({
        translateY: new Animated.Value(SCREEN_HEIGHT),
        opacity: new Animated.Value(0),
    }));
    
    const panResponder = useMemo(() => {
        return PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 0,
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dy > 0) {
                    animationValues.translateY.setValue(gestureState.dy);
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 100) {
                    Animated.timing(animationValues.translateY, {
                        toValue: SCREEN_HEIGHT,
                        duration: 350,
                        easing: (t) => 1 - Math.pow(1 - t, 3),
                        useNativeDriver: true,
                    }).start(() => onClose());
                } else {
                    Animated.timing(animationValues.translateY, {
                        toValue: 0,
                        duration: 250,
                        easing: (t) => 1 - Math.pow(1 - t, 3),
                        useNativeDriver: true,
                    }).start();
                }
            },
        });
    }, [animationValues.translateY, onClose]);

    useEffect(() => {
        const translateY = new Animated.Value(visible ? 0 : SCREEN_HEIGHT);
        const opacity = new Animated.Value(visible ? 1 : 0);
        setAnimationValues({ translateY, opacity });
        
        let animation: Animated.CompositeAnimation | null = null;
        
        if (visible) {
            translateY.setValue(SCREEN_HEIGHT);
            opacity.setValue(0);
            
            animation = Animated.parallel([
                Animated.timing(translateY, {
                    toValue: 0,
                    duration: 350,
                    easing: (t) => 1 - Math.pow(1 - t, 3),
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 300,
                    easing: (x) => x * x * x,
                    useNativeDriver: true,
                }),
            ]);
            animation.start();
        } else {
            animation = Animated.parallel([
                Animated.timing(translateY, {
                    toValue: SCREEN_HEIGHT,
                    duration: 400,
                    easing: (t) => 1 - Math.pow(1 - t, 4),
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]);
            animation.start();
        }

        return () => {
            if (animation) {
                animation.stop();
            }
        };
    }, [visible]);

    return { ...animationValues, panResponder };
}

export default function NewChatBottomSheet({ visible, onClose, onStartChat }: NewChatBottomSheetProps) {
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const canUseLiquidGlassInput = Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView;
    const { translateY, opacity, panResponder } = useBottomSheetAnimation(visible, onClose);
    
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            if (visible) {
                onClose();
                return true;
            }
            return false;
        });
        return () => backHandler.remove();
    }, [visible, onClose]);

    const handleMemberPress = (memberId: string) => {
        onStartChat?.(memberId);
        onClose();
    };

    return (
        <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
            <View style={styles.overlay} pointerEvents="box-none">
                <TouchableOpacity style={[styles.backdrop, { opacity }]} activeOpacity={1} onPress={onClose} />
                
                <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]} {...panResponder.panHandlers}>
                    <View style={styles.dragHandleContainer}>
                        <View style={styles.dragHandle} />
                    </View>
                    
                    <View style={styles.content}>
                        <View style={styles.header}>
                            <View style={styles.headerSpacer} />
                            <Text style={styles.headerTitle}>{t('New Chat')}</Text>
                            <TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.7}>
                                <SvgXml xml={closeIconSvg} width={10} height={10} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.searchSection}>
                            <Text style={styles.toLabel}>{t('to')}</Text>
                            {canUseLiquidGlassInput ? (
                                <LiquidGlassView style={styles.searchInputGlass} effect="regular" interactive>
                                    <View style={[styles.searchInputContainer, styles.searchInputContainerLiquid]}>
                                        <SvgXml xml={searchIconSvg} width={20} height={20} />
                                        <TextInput style={styles.searchInput} placeholder={t('Search Members ..')} placeholderTextColor="#859BAB" value={searchQuery} onChangeText={setSearchQuery} />
                                    </View>
                                </LiquidGlassView>
                            ) : (
                                <View style={styles.searchInputContainer}>
                                    <SvgXml xml={searchIconSvg} width={20} height={20} />
                                    <TextInput style={styles.searchInput} placeholder={t('Search Members ..')} placeholderTextColor="#859BAB" value={searchQuery} onChangeText={setSearchQuery} />
                                </View>
                            )}
                        </View>

                        <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollContentContainer} showsVerticalScrollIndicator={false}>
                            <View style={styles.suggestedSection}>
                                <Text style={styles.suggestedLabel}>{t('Suggested')}</Text>
                                <View style={styles.membersList}>
                                    {SUGGESTED_MEMBERS.map((member) => (
                                        <TouchableOpacity key={member.id} style={styles.memberItem} onPress={() => handleMemberPress(member.id)} activeOpacity={0.7}>
                                            <View style={styles.memberInfo}>
                                                <Image source={{ uri: member.avatar }} style={styles.memberAvatar} />
                                                <Text style={styles.memberName}>{member.name}</Text>
                                            </View>
                                            <SvgXml xml={chevronRightSvg} width={6} height={10} style={isRTL && { transform: [{ rotate: '180deg' }] }} />
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        </ScrollView>

                        <TouchableOpacity style={[styles.startChatButton, { backgroundColor: primaryColor }]} onPress={() => onStartChat?.(SUGGESTED_MEMBERS[0]?.id)} activeOpacity={0.8}>
                            <Text style={styles.startChatButtonText}>{t('Start Chat')}</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'transparent' },
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: '85%',
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 10,
        paddingBottom: Platform.OS === 'ios' ? 34 : 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 16,
    },
    dragHandleContainer: { alignItems: 'center', paddingVertical: 8 },
    dragHandle: { width: 36, height: 6, backgroundColor: '#C8CFD8', borderRadius: 16 },
    content: { paddingHorizontal: 16, gap: 12, flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' },
    headerSpacer: { width: 34 },
    headerTitle: { fontSize: 18, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000', textAlign: 'center', flex: 1 },
    closeButton: { width: 34, height: 34, borderRadius: 9999, backgroundColor: '#ECEFF2', justifyContent: 'center', alignItems: 'center' },
    searchSection: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    toLabel: { fontSize: 18, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000' },
    searchInputGlass: { flex: 1, borderRadius: 12, overflow: 'hidden' },
    searchInputContainer: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F0', borderWidth: 1, borderColor: '#D5DDE2', borderRadius: 12, paddingHorizontal: 12, height: 44, gap: 12 },
    searchInputContainerLiquid: { backgroundColor: '#F5F5F0', borderColor: 'rgba(255,255,255,0.45)' },
    searchInput: { flex: 1, fontSize: 14, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000', height: '100%' },
    scrollContent: { flex: 1 },
    scrollContentContainer: { gap: 12, paddingBottom: 8 },
    suggestedSection: { gap: 16 },
    suggestedLabel: { fontSize: 16, fontFamily: 'InstrumentSans_700Bold', color: '#859BAB' },
    membersList: { gap: 8 },
    memberItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
    memberInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    memberAvatar: { width: 42, height: 42, borderRadius: 10 },
    memberName: { fontSize: 16, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000' },
    startChatButton: { width: '100%', height: 44, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
    startChatButtonText: { fontSize: 14, fontFamily: 'InstrumentSans_700Bold', color: '#FFFFFF' },
});
