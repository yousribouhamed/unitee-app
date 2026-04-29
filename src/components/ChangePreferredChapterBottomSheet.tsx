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

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ChangePreferredChapterBottomSheetProps {
    isVisible: boolean;
    onClose: () => void;
    onConfirm: () => void;
    chapterName: string;
}

// Custom hook to create animation values that work with Fast Refresh
function useBottomSheetAnimation(visible: boolean, onClose: () => void) {
    const [animationValues, setAnimationValues] = useState(() => ({
        translateY: new Animated.Value(SCREEN_HEIGHT),
        opacity: new Animated.Value(0),
    }));

    const scaleAnim = useMemo(() => {
        return animationValues.translateY.interpolate({
            inputRange: [0, SCREEN_HEIGHT * 0.5, SCREEN_HEIGHT],
            outputRange: [1, 0.98, 0.92],
            extrapolate: 'clamp',
        });
    }, [animationValues.translateY]);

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
                        duration: 450,
                        easing: (t) => 1 - Math.pow(1 - t, 4),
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
        // Create fresh animation values to avoid frozen object issues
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
                    duration: 500,
                    easing: (t) => 1 - Math.pow(1 - t, 4),
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 350,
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

    return { ...animationValues, scaleAnim, panResponder };
}

export const ChangePreferredChapterBottomSheet: React.FC<ChangePreferredChapterBottomSheetProps> = ({
    isVisible,
    onClose,
    onConfirm,
    chapterName,
}) => {
    const { translateY, opacity, scaleAnim, panResponder } = useBottomSheetAnimation(isVisible, onClose);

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

                <Animated.View style={[styles.container, { transform: [{ translateY }, { scale: scaleAnim }] }]} {...panResponder.panHandlers}>
                    <View style={styles.dragHandleContainer}>
                        <View style={styles.dragHandle} />
                    </View>

                    <View style={styles.content}>
                        <View style={styles.textContainer}>
                            <Text style={styles.title}>
                                <Text style={styles.titleGray}>Are you sure you want to replace your preferred chapter to </Text>
                                <Text style={styles.titleBlack}>“</Text>
                                <Text style={styles.titleBold}>{chapterName}</Text>
                                <Text style={styles.titleBlack}>”</Text>
                                <Text style={styles.titleBold}>?</Text>
                            </Text>
                        </View>

                        <View style={styles.buttonsRow}>
                            <TouchableOpacity style={styles.ghostButton} onPress={onClose} activeOpacity={0.7}>
                                <Text style={styles.ghostButtonText}>Dismiss</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.confirmButton} onPress={onConfirm} activeOpacity={0.8}>
                                <Text style={styles.confirmButtonText}>Yes</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'transparent' },
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: Platform.OS === 'ios' ? 37 : 24,
        gap: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 16,
    },
    dragHandleContainer: { alignItems: 'center', paddingVertical: 8 },
    dragHandle: { width: 36, height: 6, backgroundColor: '#C8CFD8', borderRadius: 16 },
    content: { alignItems: 'center', gap: 32, width: '100%' },
    textContainer: {
        width: 362,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        textAlign: 'center',
        lineHeight: 22,
    },
    titleGray: {
        fontFamily: 'InstrumentSans_600SemiBold',
        fontSize: 16,
        color: '#668091',
    },
    titleBlack: {
        fontFamily: 'InstrumentSans_600SemiBold',
        fontSize: 16,
        color: '#000000',
    },
    titleBold: {
        fontFamily: 'InstrumentSans_700Bold',
        fontSize: 16,
        color: '#000000',
    },
    buttonsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
    ghostButton: { width: 175, minHeight: 48, borderRadius: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: 'transparent' },
    ghostButtonText: { fontFamily: 'InstrumentSans_500Medium', fontSize: 16, color: '#22292F', textAlign: 'center' },
    confirmButton: { width: 175, minHeight: 48, borderRadius: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: '#3F52FF' },
    confirmButtonText: { fontFamily: 'InstrumentSans_600SemiBold', fontSize: 16, color: '#FFFFFF', textAlign: 'center' },
});

export default ChangePreferredChapterBottomSheet;
