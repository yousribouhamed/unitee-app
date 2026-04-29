import React from 'react';
import { View, Text, StyleSheet, Image, ViewStyle, Dimensions, StyleProp } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';

/* ── SVG Icons ── */
const mapPinSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z" stroke="#6F8388" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 5C9.5 8.5 6 11.5 6 11.5C6 11.5 2.5 8.5 2.5 5C2.5 3.067 4.067 1.5 6 1.5C7.933 1.5 9.5 3.067 9.5 5Z" stroke="#6F8388" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const clipboardSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 1.5H8M4 3.5H8M2.5 2.5H2C1.72386 2.5 1.5 2.72386 1.5 3V10.5C1.5 10.7761 1.72386 11 2 11H10C10.2761 11 10.5 10.7761 10.5 10.5V3C10.5 2.72386 10.2761 2.5 10 2.5H9.5M4 1.5H8M4 1.5V3.5M4 3.5V3.5H8V1.5" stroke="#6F8388" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

interface GuestListCardProps {
    style?: StyleProp<ViewStyle>;
}

export default function GuestListCard({ style }: GuestListCardProps) {
    const { primaryColor } = useTheme();
    return (
        <View style={[styles.cardContainer, style]}>
            {/* Header Image Area */}
            <View style={styles.imageContainer}>
                {/* Placeholder/Actual Content Image */}
                <Image
                    source={require('../../assets/onboarding_bg.png')}
                    style={styles.headerImage}
                    resizeMode="cover"
                />

                {/* Overlay Text */}
                <View style={styles.textOverlay}>
                    <Text style={styles.overlayTitle}>YOU</Text>
                    <Text style={styles.overlayTitle}>ARE</Text>
                    <Text style={styles.overlayTitle}>ON</Text>
                    <Text style={styles.overlayTitle}>THE</Text>
                    <Text style={styles.overlayTitle}>GUEST</Text>
                    <Text style={styles.overlayTitle}>LIST*</Text>
                </View>
            </View>

            {/* Bottom Details Section */}
            <View style={styles.detailsContainer}>
                {/* Title Line Placeholder */}
                <View style={styles.titleLinePlaceholder} />

                {/* Badges Row */}
                <View style={styles.badgesRow}>
                    <View style={[styles.badge, styles.badgeDarkBlue]} />
                    <View style={[styles.badge, styles.badgePrimary, { backgroundColor: primaryColor }]} />
                    <View style={[styles.badge, styles.badgeGray]} />
                </View>

                {/* Info Rows */}
                <View style={styles.infoRowsContainer}>
                    {/* Location Row */}
                    <View style={styles.infoRow}>
                        <View style={styles.iconWrapper}>
                            <SvgXml xml={mapPinSvg} width={12} height={12} />
                        </View>
                        <View style={styles.infoLinePlaceholder} />
                    </View>

                    {/* Format Row */}
                    <View style={styles.infoRow}>
                        <View style={styles.iconWrapper}>
                            <SvgXml xml={clipboardSvg} width={12} height={12} />
                        </View>
                        <View style={[styles.infoLinePlaceholder, { width: 40 }]} />
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    cardContainer: {
        width: 200, // Reduced slightly to match Figma proportions relative to screen or adjusted
        // However original card was 220, let's stick to user provided width or adjust via props
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 9,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.25,
        shadowRadius: 34,
        elevation: 8,
    },
    imageContainer: {
        width: '100%',
        height: 112,
        borderRadius: 6,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: '#D9D9D9',
    },
    headerImage: {
        width: '100%',
        height: '100%',
        opacity: 0.8, // Darken slightly for text contrast if needed, or rely on image
    },
    textOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 10,
    },
    overlayTitle: {
        color: '#FDDA0D', // Specific yellow from screenshot
        fontSize: 20,
        fontFamily: 'InstrumentSans_700Bold',
        textAlign: 'center',
        lineHeight: 18,
        letterSpacing: 0.5,
    },
    detailsContainer: {
        marginTop: 12,
        gap: 12,
    },
    titleLinePlaceholder: {
        height: 10,
        backgroundColor: '#D5DDE2', // Gray 200 equivalent
        borderRadius: 7476, // Full pill radius
        width: '100%',
    },
    badgesRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    badge: {
        height: 10,
        borderRadius: 7476,
    },
    badgeDarkBlue: {
        width: 49,
        backgroundColor: '#11295A', // Secondary 950
    },
    badgePrimary: {
        width: 45,
        backgroundColor: '#CBD5E1',
    },
    badgeGray: {
        flex: 1, // Fill remaining space or specific width from Figma (102px)
        backgroundColor: '#D5DDE2',
    },
    infoRowsContainer: {
        gap: 6,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    iconWrapper: {
        width: 12,
        height: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoLinePlaceholder: {
        height: 10,
        backgroundColor: '#D5DDE2',
        borderRadius: 7476,
        width: 58, // Approx from Figma
    },
});
