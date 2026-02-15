import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    Dimensions,
    Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { Host, Button } from '@expo/ui/swift-ui';
import { frame, clipShape } from '@expo/ui/swift-ui/modifiers';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

const { width } = Dimensions.get('window');

/* ── Assets (reused) ── */
const headerBgImage = require('../../assets/profile/header-bg.png');

/* ── SVG Icons ── */
const backArrowSvg = `<svg viewBox="0 0 5.5 9.5" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Vector" d="M4.75 8.75L0.75 4.75L4.75 0.75" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const mailIconSvg = `<svg viewBox="0 0 17.5002 14.3" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Vector" d="M16.7501 3.15L9.55729 7.7316C9.31321 7.87337 9.03596 7.94804 8.7537 7.94804C8.47143 7.94804 8.19418 7.87337 7.95009 7.7316L0.750095 3.15M2.35009 0.75H15.1501C16.0338 0.75 16.7501 1.46634 16.7501 2.35V11.95C16.7501 12.8337 16.0338 13.55 15.1501 13.55H2.35009C1.46644 13.55 0.750095 12.8337 0.750095 11.95V2.35C0.750095 1.46634 1.46644 0.75 2.35009 0.75Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const lockIconSvg = `<svg viewBox="0 0 15.9 17.5" fill="none" xmlns="http://www.w3.org/2000/svg">
<path id="Vector" d="M3.95 7.95V4.75C3.95 3.68913 4.37143 2.67172 5.12157 1.92157C5.87172 1.17143 6.88913 0.75 7.95 0.75C9.01087 0.75 10.0283 1.17143 10.7784 1.92157C11.5286 2.67172 11.95 3.68913 11.95 4.75V7.95M2.35 7.95H13.55C14.4337 7.95 15.15 8.66634 15.15 9.55V15.15C15.15 16.0337 14.4337 16.75 13.55 16.75H2.35C1.46634 16.75 0.75 16.0337 0.75 15.15V9.55C0.75 8.66634 1.46634 7.95 2.35 7.95Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const chevronRightSvg = `<svg viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 9L5 5L1 1" stroke="#B0BFC9" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const withPrimary = (xml: string, primaryColor: string) => xml.replace(/#3F52FF/gi, primaryColor);

export default function SecurityScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const canUseSwiftUiBackButton = Platform.OS === 'ios';
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Header */}
            <View style={styles.headerContainer}>
                <Image
                    source={headerBgImage}
                    style={styles.headerBgImage}
                    resizeMode="cover"
                />
                <View style={[styles.headerOverlay, { backgroundColor: primaryColor }]} />

                <View style={[styles.headerContentWrapper, { paddingTop: insets.top }]}>
                    <View style={styles.headerTopRow}>
                        <View style={styles.headerSideSlot}>
                            {canUseSwiftUiBackButton ? (
                                <Host style={styles.swiftUiBackHost}>
                                    <Button
                                        variant="glass"
                                        systemImage={isRTL ? 'chevron.right' : 'chevron.left'}
                                        modifiers={[
                                            frame({ width: 44, height: 44 }),
                                            clipShape('circle'),
                                        ]}
                                        onPress={() => navigation.goBack()}
                                    />
                                </Host>
                            ) : (
                                <TouchableOpacity
                                    style={styles.backButtonFallback}
                                    onPress={() => navigation.goBack()}
                                    activeOpacity={0.75}
                                >
                                    <SvgXml
                                        xml={backArrowSvg}
                                        width={6}
                                        height={10}
                                        style={isRTL ? { transform: [{ rotate: '180deg' }] } : undefined}
                                    />
                                </TouchableOpacity>
                            )}
                        </View>
                        <Text style={styles.headerTitle}>{t('Security')}</Text>
                        <View style={styles.headerSideSlot} />
                    </View>
                </View>
            </View>

            {/* Content */}
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
                showsVerticalScrollIndicator={false}
            >
                {/* Account Security Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('Account Security')}</Text>
                    <LinearGradient
                        colors={['#faf5ff', '#eff6ff']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.cardGradient}
                    >
                        {/* Change Email */}
                        <TouchableOpacity
                            style={[styles.row, isRTL && styles.rowReverse]}
                            activeOpacity={0.7}
                            onPress={() => {
                                // @ts-ignore
                                navigation.navigate('ChangeEmail');
                            }}
                        >
                            <View style={[styles.rowLeft, isRTL && styles.rowReverse]}>
                                <View style={styles.iconWrapper}>
                                    <SvgXml xml={withPrimary(mailIconSvg, primaryColor)} width={18} height={15} />
                                </View>
                                <View style={styles.textWrapper}>
                                    <Text style={styles.rowTitle}>{t('Change Email Address')}</Text>
                                    <Text style={styles.rowSubtitle}>yybouhamed@gmail.com</Text>
                                </View>
                            </View>
                            <SvgXml
                                xml={chevronRightSvg}
                                width={6}
                                height={10}
                                style={isRTL ? { transform: [{ rotate: '180deg' }] } : undefined}
                            />
                        </TouchableOpacity>

                        <View style={styles.divider} />

                        {/* Change Password */}
                        <TouchableOpacity
                            style={[styles.row, isRTL && styles.rowReverse]}
                            activeOpacity={0.7}
                            onPress={() => {
                                // @ts-ignore
                                navigation.navigate('ChangePassword');
                            }}
                        >
                            <View style={[styles.rowLeft, isRTL && styles.rowReverse]}>
                                <View style={styles.iconWrapper}>
                                    <SvgXml xml={withPrimary(lockIconSvg, primaryColor)} width={16} height={18} />
                                </View>
                                <View style={styles.textWrapper}>
                                    <Text style={styles.rowTitle}>{t('Change Password')}</Text>
                                </View>
                            </View>
                            <SvgXml
                                xml={chevronRightSvg}
                                width={6}
                                height={10}
                                style={isRTL ? { transform: [{ rotate: '180deg' }] } : undefined}
                            />
                        </TouchableOpacity>
                    </LinearGradient>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    /* Header */
    headerContainer: {
        height: 132,
        width: '100%',
        position: 'relative',
        marginBottom: 24,
    },
    headerBgImage: {
        ...StyleSheet.absoluteFillObject,
        width: undefined,
        height: undefined,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    headerOverlay: {
        ...StyleSheet.absoluteFillObject,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        opacity: 0.78,
    },
    headerContentWrapper: {
        flex: 1,
        justifyContent: 'flex-start',
    },
    headerTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 10,
    },
    headerSideSlot: {
        width: 44, // Increased to fit button
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    swiftUiBackHost: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    backButtonFallback: {
        width: 34,
        height: 34,
        borderRadius: 9999,
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderColor: 'rgba(255,255,255,0.45)',
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },

    /* Scroll Content */
    scrollContent: {
        paddingHorizontal: 16,
    },
    section: {
        gap: 8,
    },
    sectionTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#859BAB',
    },
    cardGradient: {
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ECEFF2',
        padding: 16,
        gap: 16,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    rowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12, // Gap between icon and text
    },
    iconWrapper: {
        width: 19.2, // Visual width of icon container
        height: 19.2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textWrapper: {
        gap: 0,
    },
    rowTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    rowSubtitle: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#859BAB',
        marginTop: 4, // Visual spacing
    },
    divider: {
        // No visible divider in screenshot, but usually lists have them? 
        // Oh, wait, the design shows items separated by gap, no divider line visible in the screenshot snippet in step 1291?
        // Actually, looking at the code context in step 1296:
        // Divs have "gap-16px" in the parent container. No divider line div.
        // So I'll remove the divider line and rely on gap.
        // But wait, "Change Email" and "Change Password" are in the same card.
        // I'll stick to gap.
        display: 'none',
    },
});
