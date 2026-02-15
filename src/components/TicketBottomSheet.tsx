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

const qrPlaceholderSvg = `<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="200" fill="white"/><path d="M20 20H80V80H20V20ZM30 30V70H70V30H30ZM120 20H180V80H120V20ZM130 30V70H170V30H130ZM20 120H80V180H20V120ZM30 130V170H70V130H30ZM100 100H110V110H100V100ZM130 130H140V140H130V130ZM160 160H170V170H160V160Z" fill="black"/></svg>`;
const calendarIconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 2V6" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 2V6" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 10H21" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const mapPinIconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const externalLinkSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 13V19C18 19.5304 17.7893 20.0391 17.4142 20.4142C17.0391 20.7893 16.5304 21 16 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V8C3 7.46957 3.21071 6.96086 3.58579 6.58579C3.96086 6.21071 4.46957 6 5 6H11" stroke="#3F52FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 3H21V9" stroke="#3F52FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 14L21 3" stroke="#3F52FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const withColor = (xml: string, color: string) => xml.replace(/stroke="#[0-9A-Fa-f]{3,6}"/g, `stroke="${color}"`);

interface TicketBottomSheetProps {
    isVisible: boolean;
    onClose: () => void;
    eventTitle?: string;
    eventDate?: string;
    eventTime?: string;
    eventLocation?: string;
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

export default function TicketBottomSheet({ isVisible, onClose, eventTitle = 'Al Nassr vs Al Hilal - Derby Match', eventDate = 'Thursday, July 17, 2025', eventTime = '7:00 PM (+1 GMT)', eventLocation = 'Kingdom Arena, Riyadh' }: TicketBottomSheetProps) {
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const { translateY, opacity, panResponder } = useBottomSheetAnimation(isVisible, onClose);

    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            if (isVisible) {
                onClose();
                return true;
            }
            return false;
        });
        return () => backHandler.remove();
    }, [isVisible, onClose]);

    return (
        <Modal visible={isVisible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
            <View style={styles.overlay} pointerEvents="box-none">
                <TouchableOpacity style={[styles.backdrop, { opacity }]} activeOpacity={1} onPress={onClose} />
                
                <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]} {...panResponder.panHandlers}>
                    <View style={styles.dragHandleContainer}>
                        <View style={styles.dragHandle} />
                    </View>
                    
                    <View style={styles.content}>
                        <Text style={styles.eventTitle}>{t(eventTitle)}</Text>

                        <View style={styles.qrContainer}>
                            <SvgXml xml={qrPlaceholderSvg} width={200} height={200} />
                        </View>

                        <View style={styles.ticketIdRow}>
                            <Text style={styles.ticketIdLabel}>{t('Ticket ID')}</Text>
                            <Text style={styles.ticketIdValue}>#TRK123456789</Text>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.detailsContainer}>
                            <View style={styles.infoRow}>
                                <View style={styles.iconBox}>
                                    <SvgXml xml={withColor(calendarIconSvg, '#000')} width={20} height={20} />
                                </View>
                                <View style={styles.infoTextContainer}>
                                    <Text style={styles.infoPrimary}>{eventDate}</Text>
                                    <Text style={styles.infoSecondary}>{eventTime}</Text>
                                </View>
                            </View>

                            <View style={styles.infoRow}>
                                <View style={styles.iconBox}>
                                    <SvgXml xml={withColor(mapPinIconSvg, '#000')} width={20} height={20} />
                                </View>
                                <View style={styles.infoTextContainer}>
                                    <Text style={styles.infoPrimary}>{eventLocation}</Text>
                                    <View style={styles.linkRow}>
                                        <Text style={[styles.linkText, { color: primaryColor }]}>{t('View on Map')}</Text>
                                        <SvgXml xml={withColor(externalLinkSvg, primaryColor)} width={16} height={16} style={{ marginLeft: 4 }} />
                                    </View>
                                </View>
                            </View>
                        </View>

                        <TouchableOpacity style={[styles.actionButton, { backgroundColor: primaryColor }]} onPress={onClose} activeOpacity={0.8}>
                            <Text style={styles.actionButtonText}>{t('Download Ticket')}</Text>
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
    content: { paddingHorizontal: 24, alignItems: 'center', width: '100%' },
    eventTitle: { fontSize: 18, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000', textAlign: 'center', marginBottom: 24 },
    qrContainer: { marginBottom: 24, alignItems: 'center', justifyContent: 'center' },
    ticketIdRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 24 },
    ticketIdLabel: { fontSize: 16, fontFamily: 'InstrumentSans_500Medium', color: '#6B7280' },
    ticketIdValue: { fontSize: 16, fontFamily: 'InstrumentSans_700Bold', color: '#000000' },
    divider: { width: '100%', height: 1, backgroundColor: '#E5E7EB', marginBottom: 24, borderStyle: 'dashed', borderWidth: 1, borderColor: '#E5E7EB' },
    detailsContainer: { width: '100%', marginBottom: 24, gap: 16 },
    infoRow: { flexDirection: 'row', alignItems: 'center' },
    iconBox: { width: 40, height: 40, borderRadius: 8, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    infoTextContainer: { flex: 1 },
    infoPrimary: { fontSize: 16, fontFamily: 'InstrumentSans_600SemiBold', color: '#000000', marginBottom: 2 },
    infoSecondary: { fontSize: 14, fontFamily: 'InstrumentSans_500Medium', color: '#6B7280' },
    linkRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
    linkText: { fontSize: 14, fontFamily: 'InstrumentSans_600SemiBold' },
    actionButton: { width: '100%', height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
    actionButtonText: { fontSize: 16, fontFamily: 'InstrumentSans_700Bold', color: '#FFFFFF' },
});
