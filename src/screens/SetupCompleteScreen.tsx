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
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { useLocalization } from '../localization/LocalizationContext';
import { replacePrimaryColor, useTheme, withAlpha } from '../theme/ThemeContext';

const { width, height } = Dimensions.get('window');

type NavigationProp = StackNavigationProp<RootStackParamList, 'SetupComplete'>;

/* ── SVG Icon Strings (from Figma assets) ── */
const bellIconSvg = `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M20.536 42C20.8871 42.608 21.392 43.1129 22.0001 43.464C22.6082 43.815 23.2979 43.9998 24 43.9998C24.7021 43.9998 25.3919 43.815 25.9999 43.464C26.608 43.1129 27.1129 42.608 27.464 42" stroke="#3F52FF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M6.524 30.652C6.26273 30.9384 6.09031 31.2945 6.02771 31.677C5.96512 32.0596 6.01504 32.4521 6.17142 32.8068C6.32779 33.1615 6.58387 33.4631 6.90851 33.6749C7.23316 33.8868 7.61236 33.9997 8 34H40C40.3876 34.0001 40.7669 33.8876 41.0917 33.6762C41.4166 33.4648 41.673 33.1635 41.8298 32.809C41.9866 32.4546 42.037 32.0622 41.9749 31.6796C41.9128 31.297 41.7409 30.9407 41.48 30.654C38.82 27.912 36 24.998 36 16C36 12.8174 34.7357 9.76516 32.4853 7.51472C30.2349 5.26428 27.1826 4 24 4C20.8174 4 17.7652 5.26428 15.5147 7.51472C13.2643 9.76516 12 12.8174 12 16C12 24.998 9.178 27.912 6.524 30.652Z" stroke="#3F52FF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const chatIconSvg = `<svg viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M5.59583 14.1667C6.94774 14.8602 8.50289 15.048 9.98104 14.6964C11.4592 14.3447 12.7631 13.4767 13.6579 12.2487C14.5527 11.0207 14.9794 9.51345 14.8612 7.99865C14.7431 6.48384 14.0877 5.06105 13.0134 3.98667C11.939 2.91229 10.5162 2.25696 9.00139 2.13879C7.48658 2.02061 5.97938 2.44736 4.75137 3.34212C3.52337 4.23689 2.65532 5.54084 2.30366 7.01899C1.95199 8.49714 2.13983 10.0523 2.83333 11.4042L1.41667 15.5834L5.59583 14.1667Z" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const checkinIconSvg = `<svg viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0)">
<path d="M15.4424 7.08333C15.7659 8.67091 15.5354 10.3214 14.7893 11.7596C14.0431 13.1978 12.8265 14.3367 11.3423 14.9864C9.85804 15.6362 8.19593 15.7574 6.63312 15.33C5.0703 14.9026 3.70125 13.9523 2.75427 12.6377C1.80728 11.323 1.33962 9.72345 1.42925 8.10572C1.51888 6.488 2.1604 4.94989 3.24682 3.74791C4.33324 2.54592 5.7989 1.75271 7.39937 1.50056C8.99983 1.24841 10.6384 1.55256 12.0417 2.36228" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M6.375 7.79167L8.5 9.91667L15.5833 2.83333" stroke="white" stroke-width="1.41667" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<defs><clipPath id="clip0"><rect width="17" height="17" fill="white"/></clipPath></defs>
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

/* ── Background Image ── */
const bgImage = require('../assets/bg-setup-complete.png');

export default function SetupCompleteScreen() {
    const navigation = useNavigation<NavigationProp>();
    const insets = useSafeAreaInsets();
    const { t } = useLocalization();
    const { primaryColor } = useTheme();

    const handleAllow = () => {
        // TODO: Request notification permissions
        navigation.navigate('EnableGeoLocation');
    };

    const handleLater = () => {
        navigation.navigate('EnableGeoLocation');
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* ── Background Layer 1: Top Blue Gradient (147°) ── */}
            <LinearGradient
                colors={[withAlpha(primaryColor, 0), primaryColor]}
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
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.bottomGradient}
            />

            {/* ── Glassmorphic Content Card ── */}
            <View style={[styles.cardWrapper, { paddingTop: insets.top + 170 }]}>
                <View style={styles.card}>
                    {/* Top half: Icon + Title */}
                    <View style={styles.topHalf}>
                        <View style={styles.iconTitleGroup}>
                            {/* Bell Icon Circle + Badge */}
                            <View style={styles.iconCircleWrapper}>
                                <View style={styles.iconCircle}>
                                    <SvgXml xml={replacePrimaryColor(bellIconSvg, primaryColor)} width={48} height={48} />
                                </View>
                                {/* Red Badge */}
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>3</Text>
                                </View>
                            </View>

                            {/* Title */}
                            <Text style={styles.title}>{t('Enable Notifications')}</Text>
                        </View>
                    </View>

                    {/* Bottom half: Benefits + Buttons */}
                    <View style={styles.bottomHalf}>
                        {/* Benefits List */}
                        <View style={styles.benefitsList}>
                            <BenefitItem icon={chatIconSvg} text={t('Never miss a message - respond instantly')} />
                            <BenefitItem icon={checkinIconSvg} text={t('Auto check-ins without the hassle of showing IDs')} />
                            <BenefitItem icon={eventsIconSvg} text={t('Get instant updates about events happening near you')} />
                            <BenefitItem icon={friendsIconSvg} text={t('Know when friends are attending similar events or nearby')} />
                        </View>

                        {/* Buttons */}
                        <View style={styles.buttonGroup}>
                            <TouchableOpacity
                                style={[styles.primaryBtn, { backgroundColor: primaryColor }]}
                                activeOpacity={0.85}
                                onPress={handleAllow}
                            >
                                <Text style={styles.primaryBtnText}>{t('Allow Notifications')}</Text>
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
        left: (width - 1006) / 2, // Centered horizontally (wider than screen)
        width: 1006,
        height: 705,
    },
    bgImage: {
        width: '100%',
        height: '100%',
    },
    bottomGradient: {
        position: 'absolute',
        top: 170,
        left: 0,
        width: width,
        height: 682,
    },

    /* ── Card ── */
    cardWrapper: {
        flex: 1,
        paddingHorizontal: 16,
    },
    card: {
        height: 578,
        backgroundColor: 'rgba(255, 255, 255, 0.23)',
        borderRadius: 12,
        padding: 16,
        justifyContent: 'space-between',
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
        backgroundColor: 'rgba(255, 255, 255, 0.4)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    badge: {
        position: 'absolute',
        top: -2,
        right: -8,
        width: 32,
        height: 32,
        borderRadius: 9999,
        backgroundColor: '#FB2C36',
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontFamily: 'InstrumentSans_700Bold',
        lineHeight: 21,
        textAlign: 'center',
        letterSpacing: -0.15,
    },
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
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        borderBottomLeftRadius: 8,
        borderBottomRightRadius: 8,
        backgroundColor: 'rgba(219, 234, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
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
        backgroundColor: '#CBD5E1',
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
