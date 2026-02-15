import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { useLocalization } from '../localization/LocalizationContext';
import { useTheme } from '../theme/ThemeContext';

const { width } = Dimensions.get('window');

type NavigationProp = StackNavigationProp<RootStackParamList, 'EnableGeoLocation'>;

/* ── SVG Icon Strings (from Figma assets) ── */
const locationMainIconSvg = `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M15.4271 26H8.00715C7.58781 26.0002 7.17913 26.1322 6.83889 26.3773C6.49866 26.6224 6.24408 26.9683 6.11115 27.366L2.10315 39.366C2.00267 39.6666 1.97508 39.9868 2.02266 40.3002C2.07024 40.6136 2.19162 40.9112 2.37679 41.1684C2.56197 41.4257 2.80564 41.6352 3.08771 41.7798C3.36978 41.9244 3.68218 41.9999 3.99915 42H39.9991C40.3159 41.9998 40.628 41.9243 40.9099 41.7798C41.1918 41.6353 41.4353 41.426 41.6204 41.169C41.8056 40.912 41.927 40.6147 41.9748 40.3016C42.0225 39.9885 41.9952 39.6685 41.8951 39.368L37.8951 27.368C37.7625 26.9696 37.5077 26.6231 37.167 26.3775C36.8264 26.132 36.4171 25.9999 35.9972 26H28.5731M33.999 14C33.999 21.226 26.261 28.858 23.213 31.59C22.8643 31.8563 22.4378 32.0006 21.999 32.0006C21.5603 32.0006 21.1337 31.8563 20.785 31.59C17.739 28.858 9.99902 21.226 9.99902 14C9.99902 10.8174 11.2633 7.76516 13.5137 5.51472C15.7642 3.26428 18.8164 2 21.999 2C25.1816 2 28.2339 3.26428 30.4843 5.51472C32.7347 7.76516 33.999 10.8174 33.999 14ZM25.999 14C25.999 16.2091 24.2082 18 21.999 18C19.7899 18 17.999 16.2091 17.999 14C17.999 11.7909 19.7899 10 21.999 10C24.2082 10 25.999 11.7909 25.999 14Z" stroke="#3F52FF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const eventsIconSvg = `<svg viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M5.66667 1.41667V4.25" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M11.3333 1.41667V4.25" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M13.4583 2.83333H3.54167C2.75926 2.83333 2.125 3.4676 2.125 4.25V14.1667C2.125 14.9491 2.75926 15.5833 3.54167 15.5833H13.4583C14.2407 15.5833 14.875 14.9491 14.875 14.1667V4.25C14.875 3.4676 14.2407 2.83333 13.4583 2.83333Z" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M2.125 7.08333H14.875" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const friendsIconSvg = `<svg viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M11.3333 14.875V13.4583C11.3333 12.7069 11.0348 11.9862 10.5035 11.4549C9.97212 10.9235 9.25145 10.625 8.5 10.625H4.25C3.49855 10.625 2.77788 10.9235 2.24653 11.4549C1.71518 11.9862 1.41667 12.7069 1.41667 13.4583V14.875" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M6.375 7.79167C7.93981 7.79167 9.20833 6.52314 9.20833 4.95833C9.20833 3.39353 7.93981 2.125 6.375 2.125C4.81019 2.125 3.54167 3.39353 3.54167 4.95833C3.54167 6.52314 4.81019 7.79167 6.375 7.79167Z" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M15.5833 14.875V13.4583C15.5829 12.8306 15.3739 12.2207 14.9893 11.7246C14.6047 11.2284 14.0662 10.874 13.4583 10.7171" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M11.3333 2.21709C11.9428 2.37313 12.483 2.72758 12.8687 3.22456C13.2545 3.72153 13.4639 4.33276 13.4639 4.96188C13.4639 5.591 13.2545 6.20223 12.8687 6.6992C12.483 7.19617 11.9428 7.55062 11.3333 7.70667" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const arrowNavIconSvg = `<svg viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M2.125 7.79167L15.5833 1.41667L9.20833 14.875L7.79167 9.20833L2.125 7.79167Z" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/* ── Background Image (Reused) ── */
const bgImage = require('../assets/bg-setup-complete.png');

export default function EnableGeoLocationScreen() {
    const navigation = useNavigation<NavigationProp>();
    const insets = useSafeAreaInsets();
    const { t } = useLocalization();
    const { primaryColor } = useTheme();

    const handleTurnOn = () => {
        // TODO: Request location permissions
        navigation.navigate('Welcome');
    };

    const handleLater = () => {
        navigation.navigate('Welcome');
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* ── Background Layer 1: Top Blue Gradient ── */}
            <LinearGradient
                colors={['rgba(63, 82, 255, 0)', '#3F52FF']}
                locations={[0.39, 1.0]}
                start={{ x: 0.25, y: 0 }}
                end={{ x: 0.75, y: 1 }}
                style={styles.topGradient}
            />

            {/* ── Background Layer 2: Abstract Image ── */}
            <View style={styles.bgImageContainer}>
                <Image
                    source={bgImage}
                    style={styles.bgImage}
                    resizeMode="cover"
                />
            </View>

            {/* ── Background Layer 3: Bottom Dark Gradient ── */}
            <LinearGradient
                colors={['rgba(0, 0, 0, 0)', '#000000']}
                locations={[0.18, 1.0]}
                style={styles.bottomGradient}
            />

            {/* ── Glassmorphic Content Card with Blur ── */}
            <View style={[styles.cardWrapper, { paddingTop: insets.top + 170 }]}>
                <BlurView intensity={85} tint="light" style={styles.blurContainer}>
                    <View style={styles.card}>
                        {/* Top half: Icon + Title */}
                        <View style={styles.topHalf}>
                            <View style={styles.iconTitleGroup}>
                                {/* Location Icon Circle */}
                                <View style={styles.iconCircleWrapper}>
                                    <View style={styles.iconCircle}>
                                        <SvgXml xml={locationMainIconSvg} width={48} height={48} />
                                    </View>
                                </View>

                                {/* Title */}
                                <Text style={styles.title}>{t('Enable Geolocation')}</Text>
                            </View>
                        </View>

                        {/* Bottom half: Benefits + Buttons */}
                        <View style={styles.bottomHalf}>
                            {/* Benefits List */}
                            <View style={styles.benefitsList}>
                                <BenefitItem icon={eventsIconSvg} text={t('Stay notified 24/7 about new events happening near you')} />
                                <BenefitItem icon={friendsIconSvg} text={t('See when friends are attending similar events or nearby')} />
                                <BenefitItem icon={arrowNavIconSvg} text={t('Auto check-ins and check-outs without manual ID verification')} />
                            </View>

                            {/* Buttons */}
                            <View style={styles.buttonGroup}>
                                <TouchableOpacity
                                    style={[styles.primaryBtn, { backgroundColor: primaryColor }]}
                                    activeOpacity={0.85}
                                    onPress={handleTurnOn}
                                >
                                    <Text style={styles.primaryBtnText}>{t('Enable Location')}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.ghostBtn}
                                    activeOpacity={0.7}
                                    onPress={handleLater}
                                >
                                    <Text style={styles.ghostBtnText}>{t('Maybe Later')}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </BlurView>
            </View>

            {/* ── Home Indicator ── */}
            <View style={[styles.homeIndicatorArea, { bottom: insets.bottom > 0 ? insets.bottom - 13 : 8 }]}>
                <View style={styles.homeIndicator} />
            </View>
        </View>
    );
}

/* ── Benefit Item Component ── */
function BenefitItem({ icon, text }: { icon: string; text: string }) {
    const { isRTL } = useLocalization();
    return (
        <View style={[styles.benefitItem, isRTL && styles.rowReverse]}>
            <View style={styles.benefitIconBox}>
                <SvgXml xml={icon} width={17} height={17} />
            </View>
            <Text style={styles.benefitText}>{text}</Text>
        </View>
    );
}

/* ── Styles ── */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    /* ── Background Layers ── */
    topGradient: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: width,
        height: 610,
    },
    bgImageContainer: {
        position: 'absolute',
        bottom: 0,
        left: (width - 1006) / 2, // Centered horizontally
        width: 1006,
        height: 705,
    },
    bgImage: {
        width: '100%',
        height: '100%',
    },
    bottomGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50%',
    },

    /* ── Card ── */
    cardWrapper: {
        flex: 1,
        paddingHorizontal: 16,
    },
    blurContainer: {
        height: 578,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
    },
    card: {
        height: 578,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 12,
        padding: 16,
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.35)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 5,
    },

    /* ── Top: Icon + Title ── */
    topHalf: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconTitleGroup: {
        alignItems: 'center',
        gap: 48,
    },
    iconCircleWrapper: {
        position: 'relative',
    },
    iconCircle: {
        width: 96,
        height: 96,
        borderRadius: 9999,
        backgroundColor: 'rgba(255, 255, 255, 0.35)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.5)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 3,
    },
    // No badge for this screen
    title: {
        fontSize: 24,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#FFFFFF',
        textAlign: 'center',
        lineHeight: 42,
        letterSpacing: -0.12,
    },

    /* ── Bottom: Benefits + Buttons ── */
    bottomHalf: {
        gap: 16,
    },
    benefitsList: {
        gap: 16,
    },
    benefitItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    benefitIconBox: {
        width: 34,
        height: 34,
        borderRadius: 8,
        backgroundColor: 'rgba(219, 234, 255, 0.25)',
        borderWidth: 0.5,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },
    benefitText: {
        flex: 1,
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: 'rgba(255, 255, 255, 0.9)',
        lineHeight: 20,
    },

    /* ── Buttons ── */
    buttonGroup: {
        gap: 0,
    },
    primaryBtn: {
        height: 48,
        backgroundColor: '#3F52FF',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        lineHeight: 20,
    },
    ghostBtn: {
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    ghostBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        lineHeight: 20,
    },

    /* ── Home Indicator ── */
    homeIndicatorArea: {
        position: 'absolute',
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    homeIndicator: {
        width: 135,
        height: 5,
        borderRadius: 100,
        backgroundColor: '#FFFFFF',
    },
});
