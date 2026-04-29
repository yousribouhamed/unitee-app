import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    Image,
    ActivityIndicator,
    Alert,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

const { width, height } = Dimensions.get('window');

interface AvatarUploadModalProps {
    visible: boolean;
    onClose: () => void;
    onImageSelected: (imageUri: string) => void;
    currentImage?: string | null;
}

export default function AvatarUploadModal({
    visible,
    onClose,
    onImageSelected,
    currentImage,
}: AvatarUploadModalProps) {
    const insets = useSafeAreaInsets();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const [loading, setLoading] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(currentImage || null);

    const requestCameraPermissions = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        return status === 'granted';
    };

    const requestLibraryPermissions = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        return status === 'granted';
    };

    const compressImage = async (uri: string) => {
        try {
            const manipResult = await manipulateAsync(uri, [], {
                compress: 0.8,
                format: SaveFormat.JPEG,
            });
            return manipResult.uri;
        } catch (error) {
            console.error('Error compressing image:', error);
            return uri;
        }
    };

    const handleTakePhoto = async () => {
        const hasPermission = await requestCameraPermissions();
        if (!hasPermission) {
            Alert.alert(t('Permission Denied'), t('Camera permission is required to take a photo'));
            return;
        }

        setLoading(true);
        try {
            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                const compressedUri = await compressImage(result.assets[0].uri);
                setSelectedImage(compressedUri);
            }
        } catch (error) {
            Alert.alert(t('Error'), t('Failed to take photo. Please try again.'));
            console.error('Camera error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChooseFromLibrary = async () => {
        const hasPermission = await requestLibraryPermissions();
        if (!hasPermission) {
            Alert.alert(t('Permission Denied'), t('Photo library permission is required to select a photo'));
            return;
        }

        setLoading(true);
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                const compressedUri = await compressImage(result.assets[0].uri);
                setSelectedImage(compressedUri);
            }
        } catch (error) {
            Alert.alert(t('Error'), t('Failed to select photo. Please try again.'));
            console.error('Library error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRemovePhoto = () => {
        setSelectedImage(null);
    };

    const handleConfirm = () => {
        if (selectedImage) {
            onImageSelected(selectedImage);
            onClose();
        } else {
            Alert.alert(t('No Image'), t('Please select or take a photo'));
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={[styles.container, { paddingTop: insets.top }]}>
                {/* Header */}
                <View style={[styles.header, isRTL && styles.rowReverse]}>
                    <TouchableOpacity
                        style={styles.closeBtn}
                        onPress={onClose}
                    >
                        <Ionicons name="close" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{t('Upload Avatar')}</Text>
                    <View style={styles.closeBtn} />
                </View>

                {/* Content */}
                <View style={styles.content}>
                    {/* Image Preview */}
                    <View style={styles.previewContainer}>
                        {selectedImage ? (
                            <Image
                                source={{ uri: selectedImage }}
                                style={styles.previewImage}
                            />
                        ) : (
                            <View style={styles.placeholderImage}>
                                <Ionicons name="image" size={60} color="#CBD5E1" />
                                <Text style={styles.placeholderText}>{t('No image selected')}</Text>
                            </View>
                        )}
                    </View>

                    {/* Options */}
                    <View style={styles.optionsContainer}>
                        {/* Take Photo Button */}
                        <TouchableOpacity
                            style={[styles.optionButton, isRTL && styles.rowReverse]}
                            onPress={handleTakePhoto}
                            disabled={loading}
                        >
                            <View style={styles.optionIconContainer}>
                                <Ionicons name="camera" size={32} color={primaryColor} />
                            </View>
                            <View style={styles.optionTextContainer}>
                                <Text style={styles.optionTitle}>{t('Take a Photo')}</Text>
                                <Text style={styles.optionDescription}>
                                    {t('Use your camera to take a new photo')}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
                        </TouchableOpacity>

                        {/* Choose from Library Button */}
                        <TouchableOpacity
                            style={[styles.optionButton, isRTL && styles.rowReverse]}
                            onPress={handleChooseFromLibrary}
                            disabled={loading}
                        >
                            <View style={styles.optionIconContainer}>
                                <Ionicons name="images" size={32} color={primaryColor} />
                            </View>
                            <View style={styles.optionTextContainer}>
                                <Text style={styles.optionTitle}>{t('Choose from Library')}</Text>
                                <Text style={styles.optionDescription}>
                                    {t('Select a photo from your device')}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
                        </TouchableOpacity>

                        {/* Remove Photo Button (only show if image is selected) */}
                        {selectedImage && (
                            <TouchableOpacity
                                style={[styles.optionButton, styles.removeButton, isRTL && styles.rowReverse]}
                                onPress={handleRemovePhoto}
                                disabled={loading}
                            >
                                <View style={styles.optionIconContainer}>
                                    <Ionicons name="trash" size={32} color="#EF4444" />
                                </View>
                                <View style={styles.optionTextContainer}>
                                    <Text style={[styles.optionTitle, styles.removeText]}>
                                        {t('Remove Photo')}
                                    </Text>
                                    <Text style={styles.optionDescription}>
                                        {t('Delete the current selection')}
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Loading Indicator */}
                    {loading && (
                        <View style={styles.loadingOverlay}>
                            <ActivityIndicator size="large" color={primaryColor} />
                            <Text style={[styles.loadingText, { color: primaryColor }]}>{t('Processing image...')}</Text>
                        </View>
                    )}
                </View>

                {/* Footer Buttons */}
                <View style={[styles.footer, isRTL && styles.rowReverse, { paddingBottom: insets.bottom + 20 }]}>
                    <TouchableOpacity
                        style={[styles.cancelButton, { borderColor: primaryColor }]}
                        onPress={onClose}
                        disabled={loading}
                    >
                        <Text style={[styles.cancelButtonText, { color: primaryColor }]}>{t('Cancel')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.confirmButton,
                            { backgroundColor: primaryColor },
                            !selectedImage && styles.confirmButtonDisabled,
                        ]}
                        onPress={handleConfirm}
                        disabled={!selectedImage || loading}
                    >
                        <Text style={styles.confirmButtonText}>
                            {loading ? t('Processing...') : t('Confirm')}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    /* ── Header ── */
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    closeBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },

    /* ── Content ── */
    content: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 24,
    },

    /* ── Preview Container ── */
    previewContainer: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 32,
        backgroundColor: '#F8FAFC',
    },
    previewImage: {
        width: '100%',
        height: '100%',
    },
    placeholderImage: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
    },
    placeholderText: {
        marginTop: 12,
        fontSize: 14,
        color: '#94A3B8',
        textAlign: 'center',
    },

    /* ── Options Container ── */
    optionsContainer: {
        flex: 1,
    },
    optionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 12,
        marginBottom: 12,
        borderRadius: 10,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    removeButton: {
        backgroundColor: '#FEE2E2',
        borderColor: '#FECACA',
    },
    optionIconContainer: {
        width: 56,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        backgroundColor: '#EFF6FF',
        marginRight: 12,
    },
    optionTextContainer: {
        flex: 1,
    },
    optionTitle: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        marginBottom: 2,
    },
    removeText: {
        color: '#EF4444',
    },
    optionDescription: {
        fontSize: 13,
        color: '#64748B',
        lineHeight: 18,
    },

    /* ── Loading Overlay ── */
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 12,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#22292F',
    },

    /* ── Footer ── */
    footer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 16,
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: '#D5DDE2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelButtonText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#22292F',
    },
    confirmButton: {
        flex: 1,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 10,
        backgroundColor: '#CBD5E1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    confirmButtonDisabled: {
        backgroundColor: '#CBD5E1',
        opacity: 0.6,
    },
    confirmButtonText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },
});
