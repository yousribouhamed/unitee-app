import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    TextInput,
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

const checkboxCheckedSvg = `<svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 1L3.5 6.5L1 4" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

interface DeleteAccountBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    onConfirmDelete?: () => void;
}

const REASONS = [
    { id: 'profile_info', label: 'Delete all your profile information' },
    { id: 'all_events', label: 'Remove access to all events' },
    { id: 'messages', label: 'Delete all your messages and conversations' },
    { id: 'dont_understand', label: "I don't understand how to use" },
    { id: 'cannot_undone', label: 'This action cannot be undone' },
    { id: 'other', label: 'Other' },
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

export default function DeleteAccountBottomSheet({ visible, onClose, onConfirmDelete }: DeleteAccountBottomSheetProps) {
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const { translateY, opacity, panResponder } = useBottomSheetAnimation(visible, onClose);
    
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const [step, setStep] = useState<'reasons' | 'confirm'>('reasons');
    const [password, setPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    useEffect(() => {
        if (visible) {
            setStep('reasons');
            setPassword('');
            setSelectedItems([]);
        }
    }, [visible]);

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

    const toggleItem = (id: string) => {
        setSelectedItems((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
    };

    const handleContinue = () => {
        if (selectedItems.length > 0) {
            setStep('confirm');
        }
    };

    return (
        <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
            <View style={styles.overlay} pointerEvents="box-none">
                <TouchableOpacity style={[styles.backdrop, { opacity }]} activeOpacity={1} onPress={onClose} />
                
                <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]} {...panResponder.panHandlers}>
                    <View style={styles.dragHandleContainer}>
                        <View style={styles.dragHandle} />
                    </View>
                    
                    <View style={styles.contentContainer}>
                        {step === 'reasons' ? (
                            <>
                                <Text style={styles.title}>{t('Delete Account')}</Text>
                                <Text style={styles.subtitle}>{t('Before you go, please note that deleting your account will:')}</Text>

                                <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
                                    {REASONS.map((item) => {
                                        const isSelected = selectedItems.includes(item.id);
                                        return (
                                            <TouchableOpacity key={item.id} style={[styles.checkboxRow, isRTL && styles.rowReverse]} onPress={() => toggleItem(item.id)} activeOpacity={0.7}>
                                                <View style={[
                                                    styles.checkbox,
                                                    isSelected && styles.checkboxSelected,
                                                    isSelected && { backgroundColor: primaryColor, borderColor: primaryColor },
                                                ]}>
                                                    {isSelected && <SvgXml xml={checkboxCheckedSvg} width={10} height={8} />}
                                                </View>
                                                <Text style={styles.checkboxLabel}>{t(item.label)}</Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </ScrollView>

                                <TouchableOpacity style={[styles.deleteButton, selectedItems.length === 0 && styles.deleteButtonDisabled]} onPress={handleContinue} activeOpacity={0.8} disabled={selectedItems.length === 0}>
                                    <Text style={styles.deleteButtonText}>{t('Delete Account')}</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <View style={styles.confirmationContainer}>
                                <Text style={styles.title}>{t('Delete Account')}</Text>
                                <Text style={styles.subtitle}>{t('Please enter your password to confirm deletion. This action cannot be undone.')}</Text>

                                <View style={styles.inputContainer}>
                                    <TextInput style={[styles.input, isRTL && styles.inputRTL]} placeholder={t('Enter Password')} placeholderTextColor="#859BAB" secureTextEntry={!isPasswordVisible} value={password} onChangeText={setPassword} />
                                    <TouchableOpacity style={styles.eyeIcon} onPress={() => setIsPasswordVisible(!isPasswordVisible)}>
                                        <SvgXml xml={isPasswordVisible ?
                                            `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#859BAB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>` :
                                            `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#859BAB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M1 1l22 22M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/></svg>`} width={20} height={20} />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.buttonRow}>
                                    <TouchableOpacity style={styles.cancelButton} onPress={() => setStep('reasons')}>
                                        <Text style={styles.cancelButtonText}>{t('Cancel')}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.deleteButton, styles.confirmDeleteButton, !password && styles.deleteButtonDisabled]} onPress={onConfirmDelete} disabled={!password}>
                                        <Text style={styles.deleteButtonText}>{t('Delete')}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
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
    contentContainer: { paddingHorizontal: 16, paddingBottom: 24 },
    title: { fontSize: 18, fontFamily: 'InstrumentSans-Bold', color: '#000000', textAlign: 'center', marginBottom: 16 },
    subtitle: { fontSize: 16, fontFamily: 'InstrumentSans-Regular', color: '#668091', textAlign: 'center', marginBottom: 32, lineHeight: 22 },
    listContainer: { marginBottom: 32 },
    checkboxRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 12 },
    rowReverse: { flexDirection: 'row-reverse' },
    checkbox: { width: 16, height: 16, borderRadius: 4, borderWidth: 1, borderColor: '#D5DDE2', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
    checkboxSelected: { backgroundColor: '#CBD5E1', borderColor: '#CBD5E1' },
    checkboxLabel: { fontSize: 16, fontFamily: 'InstrumentSans-Medium', color: '#000000', flex: 1 },
    deleteButton: { backgroundColor: '#E22023', borderRadius: 12, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
    deleteButtonDisabled: { opacity: 0.5 },
    deleteButtonText: { color: '#FFFFFF', fontSize: 16, fontFamily: 'InstrumentSans-Bold' },
    confirmationContainer: {},
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D5DDE2', borderRadius: 12, paddingHorizontal: 16, height: 52, marginBottom: 24 },
    input: { flex: 1, fontSize: 16, fontFamily: 'InstrumentSans-Medium', color: '#1D2939', height: '100%' },
    inputRTL: { textAlign: 'right' },
    eyeIcon: { padding: 4 },
    buttonRow: { flexDirection: 'row', gap: 12 },
    confirmDeleteButton: { flex: 1 },
    cancelButton: { flex: 1, backgroundColor: '#F2F4F7', borderRadius: 12, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
    cancelButtonText: { fontSize: 16, fontFamily: 'InstrumentSans-Bold', color: '#667085' },
});
