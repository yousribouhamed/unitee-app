import React, { useEffect, useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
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

const calendarPlusIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z" stroke="#22292F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 2V6" stroke="#22292F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 2V6" stroke="#22292F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 11V17" stroke="#22292F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 14H15" stroke="#22292F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const flagIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 15C4 15 5 14 8 14C11 14 13 16 16 16C19 16 20 15 20 15V3C20 3 19 4 16 4C13 4 11 2 8 2C5 2 4 3 4 3V15Z" stroke="#22292F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 22V15" stroke="#22292F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ticketIconSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="#22292F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const chevronRightSvg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 18L15 12L9 6" stroke="#C2C2C2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

interface StartActionBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    onAction?: (action: string) => void;
}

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

export default function StartActionBottomSheet({ visible, onClose, onAction }: StartActionBottomSheetProps) {
    const { t } = useLocalization();
    const { translateY, opacity, panResponder } = useBottomSheetAnimation(visible, onClose);

    const actions = [
        { id: 'create_event', title: 'Create Event', subtitle: 'Host a new event and invite guests', icon: calendarPlusIconSvg },
        { id: 'create_chapter', title: 'Create Chapter', subtitle: 'Start a new community chapter', icon: flagIconSvg },
        { id: 'create_ticket', title: 'Create Ticket', subtitle: 'Sell tickets for your events', icon: ticketIconSvg },
    ];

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

    return (
        <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
            <View style={styles.overlay} pointerEvents="box-none">
                <TouchableOpacity style={[styles.backdrop, { opacity }]} activeOpacity={1} onPress={onClose} />

                <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]} {...panResponder.panHandlers}>
                    <View style={styles.dragHandleContainer}>
                        <View style={styles.dragHandle} />
                    </View>

                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>{t('Start')}</Text>
                    </View>

                    <View style={styles.list}>
                        {actions.map((action, index) => (
                            <TouchableOpacity key={action.id} style={[styles.actionItem, index !== actions.length - 1 && styles.borderBottom]} onPress={() => { onClose(); onAction?.(action.id); }}>
                                <View style={styles.iconContainer}>
                                    <SvgXml xml={action.icon} width={24} height={24} />
                                </View>
                                <View style={styles.textContainer}>
                                    <Text style={styles.actionTitle}>{t(action.title)}</Text>
                                    <Text style={styles.actionSubtitle}>{t(action.subtitle)}</Text>
                                </View>
                                <SvgXml xml={chevronRightSvg} width={24} height={24} />
                            </TouchableOpacity>
                        ))}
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
    header: { paddingHorizontal: 24, paddingBottom: 16 },
    headerTitle: { fontSize: 20, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000' },
    list: { paddingHorizontal: 24 },
    actionItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, gap: 16 },
    borderBottom: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
    iconContainer: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' },
    textContainer: { flex: 1, gap: 4 },
    actionTitle: { fontSize: 16, fontFamily: 'InstrumentSans_600SemiBold', color: '#111827' },
    actionSubtitle: { fontSize: 14, fontFamily: 'InstrumentSans_500Medium', color: '#6B7280' },
});
