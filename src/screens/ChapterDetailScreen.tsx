import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ImageBackground,
    TouchableOpacity,
    Platform,
    Linking,
    ActivityIndicator,
    RefreshControl,
    Share,
    Animated,
    Image,
} from 'react-native';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView, SFSymbol } from 'expo-symbols';
import { Ionicons } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ChangePreferredChapterBottomSheet from '../components/ChangePreferredChapterBottomSheet';

// Liquid Glass imports - only available on iOS 26+
let LiquidGlassView: any = null;
let isLiquidGlassSupported = false;
if (Platform.OS === 'ios') {
    try {
        const liquidGlass = require('@callstack/liquid-glass');
        LiquidGlassView = liquidGlass.LiquidGlassView;
        isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
    } catch (e) {
        // Liquid Glass not available
    }
}

import { useLocalization } from '../localization/LocalizationContext';
import { RootStackParamList } from '../navigation';
import { replacePrimaryColor, useTheme } from '../theme/ThemeContext';
import { RouteProp } from '@react-navigation/native';
import ChapterMembersGrid from '../components/ChapterMembersGrid';
import ChapterActivitiesList from '../components/ChapterActivitiesList';
import { useData } from '../services/DataContext';
import { apiService, type ChapterMember } from '../services/api';
import ProgressiveBlurOverlay from '../components/ProgressiveBlurOverlay';

// SVGs (only ones not replaced by SF Symbols)
const usersIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14.1667 17.5V15.8333C14.1667 14.9493 13.8155 14.1014 13.1904 13.4763C12.5652 12.8512 11.7174 12.5 10.8333 12.5H5.83333C4.94928 12.5 4.10143 12.8512 3.47631 13.4763C2.85119 14.1014 2.5 14.9493 2.5 15.8333V17.5" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 5.83333C10 8.13452 8.13452 10 5.83333 10C3.53215 10 1.66667 8.13452 1.66667 5.83333C1.66667 3.53215 3.53215 1.66667 5.83333 1.66667C8.13452 1.66667 10 3.53215 10 5.83333Z" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.3333 17.5V15.8333C18.3328 15.0951 18.0895 14.3792 17.6397 13.7919C17.1899 13.2047 16.5579 12.7774 15.8333 12.5725" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.3333 2.60742C14.0624 2.81432 14.7001 3.24719 15.1519 3.84179C15.6037 4.43639 15.8455 5.16094 15.8455 5.90758C15.8455 6.65422 15.6037 7.37877 15.1519 7.97337C14.7001 8.56797 14.0624 9.00084 13.3333 9.20774" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const heartIconBlackSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.3666 3.84166C16.941 3.41585 16.4355 3.07804 15.8791 2.84758C15.3227 2.61711 14.7265 2.49847 14.1249 2.49847C13.5233 2.49847 12.9271 2.61711 12.3707 2.84758C11.8143 3.07804 11.3088 3.41585 10.8833 3.84166L10.0083 4.71666L9.13325 3.84166C8.2733 2.98171 7.1069 2.49862 5.89075 2.49862C4.67461 2.49862 3.5082 2.98171 2.64825 3.84166C1.7883 4.70161 1.30521 5.86801 1.30521 7.08416C1.30521 8.30031 1.7883 9.46671 2.64825 10.3267L3.52325 11.2017L10.0083 17.6867L16.4933 11.2017L17.3683 10.3267C17.7941 9.90105 18.1319 9.3956 18.3623 8.83916C18.5928 8.28272 18.7115 7.68652 18.7115 7.08416C18.7115 6.4818 18.5928 5.8856 18.3623 5.32916C18.1319 4.77272 17.7941 4.26727 17.3683 3.84166H17.3666Z" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const calendarIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15.8333 3.33334H4.16667C3.24619 3.33334 2.5 4.07953 2.5 5V16.6667C2.5 17.5872 3.24619 18.3333 4.16667 18.3333H15.8333C16.7538 18.3333 17.5 17.5872 17.5 16.6667V5C17.5 4.07953 16.7538 3.33334 15.8333 3.33334Z" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.3333 1.66666V5" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.66667 1.66666V5" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 8.33334H17.5" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const trophyIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 18.3333C14.6024 18.3333 18.3333 14.6024 18.3333 10C18.3333 5.39763 14.6024 1.66667 10 1.66667C5.39763 1.66667 1.66667 5.39763 1.66667 10C1.66667 14.6024 5.39763 18.3333 10 18.3333Z" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.3333 10H1.66667" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 1.66667C12.0844 3.9686 13.2558 6.94639 13.2558 10.0263C13.2558 13.0645 12.1129 16.0028 10.0833 18.3075" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 1.66667C7.91563 3.9686 6.74418 6.94639 6.74418 10.0263C6.74418 13.0645 7.88708 16.0028 9.91667 18.3075" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.5417 3.65082C15.0039 5.86566 13.6828 7.80947 11.7583 9.21582" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.45833 3.65082C4.99611 5.86566 6.31718 7.80947 8.24167 9.21582" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.5417 16.3492C15.0039 14.1343 13.6828 12.1905 11.7583 10.7842" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.45833 16.3492C4.99611 14.1343 6.31718 12.1905 8.24167 10.7842" stroke="#22292F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const locationPinSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16.6667 8.33333C16.6667 14.1667 10 19.1667 10 19.1667C10 19.1667 3.33334 14.1667 3.33334 8.33333C3.33334 6.56522 4.03572 4.86953 5.28596 3.61929C6.5362 2.36905 8.23189 1.66667 10 1.66667C11.7681 1.66667 13.4638 2.36905 14.7141 3.61929C15.9643 4.86953 16.6667 6.56522 16.6667 8.33333Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 10.8333C11.3807 10.8333 12.5 9.71405 12.5 8.33333C12.5 6.95262 11.3807 5.83333 10 5.83333C8.61929 5.83333 7.5 6.95262 7.5 8.33333C7.5 9.71405 8.61929 10.8333 10 10.8333Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const externalLinkSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 2H3C2.45 2 2 2.45 2 3V13C2 13.55 2.45 14 3 14H13C13.55 14 14 13.55 14 13V10M10 2H14V6M14 2L7 9" stroke="#668091" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const starIconSvg = `<svg width="16" height="16" viewBox="0 0 21 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.1768 0.944894C10.2206 0.856355 10.2883 0.781826 10.3723 0.729719C10.4562 0.677612 10.553 0.65 10.6518 0.65C10.7506 0.65 10.8474 0.677612 10.9313 0.729719C11.0153 0.781826 11.083 0.856355 11.1268 0.944894L13.4368 5.62389C13.589 5.93186 13.8136 6.1983 14.0914 6.40035C14.3692 6.60239 14.6919 6.73401 15.0318 6.78389L20.1978 7.53989C20.2957 7.55408 20.3876 7.59537 20.4633 7.65909C20.5389 7.72282 20.5952 7.80644 20.6258 7.9005C20.6564 7.99456 20.6601 8.0953 20.6364 8.19133C20.6127 8.28736 20.5626 8.37485 20.4918 8.44389L16.7558 12.0819C16.5094 12.322 16.3251 12.6184 16.2186 12.9455C16.1122 13.2727 16.0869 13.6208 16.1448 13.9599L17.0268 19.0999C17.0441 19.1977 17.0335 19.2985 16.9963 19.3906C16.9591 19.4827 16.8967 19.5625 16.8163 19.6209C16.736 19.6793 16.6408 19.7139 16.5417 19.7208C16.4426 19.7277 16.3435 19.7066 16.2558 19.6599L11.6378 17.2319C11.3335 17.0721 10.995 16.9886 10.6513 16.9886C10.3076 16.9886 9.96908 17.0721 9.6648 17.2319L5.0478 19.6599C4.96013 19.7063 4.8612 19.7272 4.76225 19.7201C4.6633 19.7131 4.56832 19.6785 4.48809 19.6201C4.40787 19.5618 4.34563 19.4821 4.30846 19.3901C4.27128 19.2982 4.26066 19.1976 4.2778 19.0999L5.1588 13.9609C5.217 13.6216 5.19178 13.2733 5.08534 12.9459C4.97889 12.6186 4.79441 12.322 4.5478 12.0819L0.8118 8.44489C0.740394 8.37593 0.689793 8.28829 0.665762 8.19197C0.641731 8.09565 0.645237 7.99451 0.675878 7.90008C0.70652 7.80566 0.763067 7.72174 0.839076 7.65788C0.915086 7.59402 1.0075 7.55279 1.1058 7.53889L6.2708 6.78389C6.61106 6.73439 6.93419 6.60295 7.21238 6.40088C7.49058 6.19881 7.7155 5.93216 7.8678 5.62389L10.1768 0.944894Z" fill="#FAC115"/></svg>`;
const starIconOutlineSvg = `<svg width="16" height="16" viewBox="0 0 21 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.1768 0.944894C10.2206 0.856355 10.2883 0.781826 10.3723 0.729719C10.4562 0.677612 10.553 0.65 10.6518 0.65C10.7506 0.65 10.8474 0.677612 10.9313 0.729719C11.0153 0.781826 11.083 0.856355 11.1268 0.944894L13.4368 5.62389C13.589 5.93186 13.8136 6.1983 14.0914 6.40035C14.3692 6.60239 14.6919 6.73401 15.0318 6.78389L20.1978 7.53989C20.2957 7.55408 20.3876 7.59537 20.4633 7.65909C20.5389 7.72282 20.5952 7.80644 20.6258 7.9005C20.6564 7.99456 20.6601 8.0953 20.6364 8.19133C20.6127 8.28736 20.5626 8.37485 20.4918 8.44389L16.7558 12.0819C16.5094 12.322 16.3251 12.6184 16.2186 12.9455C16.1122 13.2727 16.0869 13.6208 16.1448 13.9599L17.0268 19.0999C17.0441 19.1977 17.0335 19.2985 16.9963 19.3906C16.9591 19.4827 16.8967 19.5625 16.8163 19.6209C16.736 19.6793 16.6408 19.7139 16.5417 19.7208C16.4426 19.7277 16.3435 19.7066 16.2558 19.6599L11.6378 17.2319C11.3335 17.0721 10.995 16.9886 10.6513 16.9886C10.3076 16.9886 9.96908 17.0721 9.6648 17.2319L5.0478 19.6599C4.96013 19.7063 4.8612 19.7272 4.76225 19.7201C4.6633 19.7131 4.56832 19.6785 4.48809 19.6201C4.40787 19.5618 4.34563 19.4821 4.30846 19.3901C4.27128 19.2982 4.26066 19.1976 4.2778 19.0999L5.1588 13.9609C5.217 13.6216 5.19178 13.2733 5.08534 12.9459C4.97889 12.6186 4.79441 12.322 4.5478 12.0819L0.8118 8.44489C0.740394 8.37593 0.689793 8.28829 0.665762 8.19197C0.641731 8.09565 0.645237 7.99451 0.675878 7.90008C0.70652 7.80566 0.763067 7.72174 0.839076 7.65788C0.915086 7.59402 1.0075 7.55279 1.1058 7.53889L6.2708 6.78389C6.61106 6.73439 6.93419 6.60295 7.21238 6.40088C7.49058 6.19881 7.7155 5.93216 7.8678 5.62389L10.1768 0.944894Z" stroke="#FFFFFF" stroke-width="1.3" fill="none"/></svg>`;
const locationPinWhiteSvg = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 4.99988C10 7.49638 7.2305 10.0964 6.3005 10.8994C6.21386 10.9645 6.1084 10.9998 6 10.9998C5.8916 10.9998 5.78614 10.9645 5.6995 10.8994C4.7695 10.0964 2 7.49638 2 4.99988C2 3.93901 2.42143 2.9216 3.17157 2.17145C3.92172 1.42131 4.93913 0.999878 6 0.999878C7.06087 0.999878 8.07828 1.42131 8.82843 2.17145C9.57857 2.9216 10 3.93901 10 4.99988Z" stroke="white" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z" stroke="white" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const chatIconSvg = `<svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 17.5L14.1667 14.1667H5.83333C4.94928 14.1667 4.10143 13.8155 3.47631 13.1904C2.85119 12.5652 2.5 11.7174 2.5 10.8333V5.83333C2.5 4.94928 2.85119 4.10143 3.47631 3.47631C4.10143 2.85119 4.94928 2.5 5.83333 2.5H14.1667C15.0507 2.5 15.8986 2.85119 16.5237 3.47631C17.1488 4.10143 17.5 4.94928 17.5 5.83333V17.5Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.83334 6.66666H14.1667" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.83334 10H10.8333" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

type ChapterDetailRouteProp = RouteProp<RootStackParamList, 'ChapterDetail'>;

const defaultChapterImage = require('../../assets/onboarding_bg.png');
const defaultAvatar = require('../../assets/profile/avatar.png');

const PREFERRED_CHAPTER_KEY = 'preferred_chapter';

// AsyncStorage key for preferred chapter
async function getPreferredChapter(): Promise<{ id: string; name: string } | null> {
    try {
        const stored = await AsyncStorage.getItem(PREFERRED_CHAPTER_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
}

async function setPreferredChapter(chapter: { id: string; name: string } | null): Promise<void> {
    try {
        if (chapter) {
            await AsyncStorage.setItem(PREFERRED_CHAPTER_KEY, JSON.stringify(chapter));
        } else {
            await AsyncStorage.removeItem(PREFERRED_CHAPTER_KEY);
        }
    } catch (e) {
        console.error('Error saving preferred chapter:', e);
    }
}

// Glass Icon Button Component with Liquid Glass effect on iOS
interface GlassIconButtonProps {
    onPress?: () => void;
    iosSymbol?: SFSymbol;
    androidIcon?: keyof typeof Ionicons.glyphMap;
    size?: number;
    style?: any;
}

const GlassIconButton = ({ onPress, iosSymbol, androidIcon, size = 22, style }: GlassIconButtonProps) => {
    const canUseLiquidGlass = Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView;

    const iconContent = Platform.OS === 'ios' && iosSymbol ? (
        <SymbolView
            name={iosSymbol}
            size={size}
            type="monochrome"
            tintColor="#FFFFFF"
            style={{ width: size, height: size }}
        />
    ) : androidIcon ? (
        <Ionicons name={androidIcon} size={size} color="#FFFFFF" />
    ) : null;

    if (canUseLiquidGlass) {
        return (
            <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={style}>
                <LiquidGlassView
                    style={styles.circleButton}
                    effect="clear"
                    interactive
                >
                    {iconContent}
                </LiquidGlassView>
            </TouchableOpacity>
        );
    }

    // Fallback: translucent circular button
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={style}>
            <View style={styles.circleButton}>
                {iconContent}
            </View>
        </TouchableOpacity>
    );
};

interface GlassActionGroupProps {
    onLikePress: () => void;
    onSharePress: () => void;
    isLiked: boolean;
}

const GlassActionGroup = ({ onLikePress, onSharePress, isLiked }: GlassActionGroupProps) => {
    const canUseLiquidGlass = Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView;

    const likeIcon = Platform.OS === 'ios' ? (
        <SymbolView
            name={isLiked ? 'heart.fill' : 'heart'}
            size={22}
            type="monochrome"
            tintColor="#FFFFFF"
            style={{ width: 22, height: 22 }}
        />
    ) : (
        <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={22} color="#FFFFFF" />
    );

    const shareIcon = Platform.OS === 'ios' ? (
        <SymbolView
            name="square.and.arrow.up"
            size={22}
            type="monochrome"
            tintColor="#FFFFFF"
            style={{ width: 22, height: 22 }}
        />
    ) : (
        <Ionicons name="share-outline" size={22} color="#FFFFFF" />
    );

    const groupContent = (
        <View style={styles.iconGroupContent}>
            <TouchableOpacity style={styles.iconGroupButton} activeOpacity={0.75} onPress={onLikePress}>
                {likeIcon}
            </TouchableOpacity>
            <View style={styles.iconGroupDivider} />
            <TouchableOpacity style={styles.iconGroupButton} activeOpacity={0.75} onPress={onSharePress}>
                {shareIcon}
            </TouchableOpacity>
        </View>
    );

    if (canUseLiquidGlass) {
        return (
            <LiquidGlassView style={styles.iconGroupContainer} effect="clear" interactive>
                {groupContent}
            </LiquidGlassView>
        );
    }

    return <View style={[styles.iconGroupContainer, styles.iconGroupFallback]}>{groupContent}</View>;
};

export default function ChapterDetailScreen() {
    const route = useRoute<ChapterDetailRouteProp>();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const insets = useSafeAreaInsets();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const scrollY = React.useRef(new Animated.Value(0)).current;
    const compactHeaderOpacity = React.useRef(new Animated.Value(0)).current;
    const compactHeaderTranslateY = React.useRef(new Animated.Value(-10)).current;
    const [isCompactHeaderVisible, setIsCompactHeaderVisible] = useState(false);
    const stickyBlurOpacity = scrollY.interpolate({
        inputRange: [0, 16, 110],
        outputRange: [0, 0.35, 1],
        extrapolate: 'clamp',
    });
    const blurGradientOpacity = scrollY.interpolate({
        inputRange: [0, 20, 120],
        outputRange: [0, 0.35, 1],
        extrapolate: 'clamp',
    });
    const materialRevealOpacity = scrollY.interpolate({
        inputRange: [0, 26, 130],
        outputRange: [0, 0.2, 0.6],
        extrapolate: 'clamp',
    });
    const heroContentOpacity = scrollY.interpolate({
        inputRange: [0, 50, 140],
        outputRange: [1, 0.5, 0],
        extrapolate: 'clamp',
    });
    const heroContentTranslateY = scrollY.interpolate({
        inputRange: [0, 140],
        outputRange: [0, -12],
        extrapolate: 'clamp',
    });

    // Get data from DataContext for real data
    const { chapters, fetchChapters, isLoadingChapters } = useData();

    const {
        id,
        chapterName,
        image,
        localImage,
    } = route.params;

    // Find the real chapter data from DataContext (live from Supabase)
    const chapterData = chapters.find(c => c.id === id);

    // Use live data from context, fallback to route params
    const memberCount = chapterData?.memberCount ?? route.params.memberCount ?? 0;
    const followerCount = chapterData?.followerCount ?? route.params.followerCount ?? 0;
    const eventCount = chapterData?.eventCount ?? route.params.eventCount ?? 0;
    const matchCount = chapterData?.matchCount ?? route.params.matchCount ?? 0;
    const description = chapterData?.description ?? route.params.description ?? '';
    const city = chapterData?.city ?? route.params.city ?? '';
    const country = chapterData?.country ?? route.params.country ?? '';
    const location = city && country ? `${city}, ${country}` : city || country || '';
    const displayName = chapterData?.chapterName ?? chapterName;

    const imageSource = localImage || (image ? { uri: image } : (chapterData?.image ? { uri: chapterData.image } : defaultChapterImage));
    const toAbsoluteImageUrl = useCallback((value?: string) => {
        if (!value) return '';
        const trimmed = value.trim();
        if (!trimmed) return '';
        if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
        const portalBase = process.env.EXPO_PUBLIC_PORTAL_URL || process.env.REACT_APP_PORTAL_URL || '';
        const root = portalBase.replace(/\/api\/?$/, '');
        if (!root) return trimmed;
        return `${root}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
    }, []);

    // State
    const [activeTab, setActiveTab] = useState<'About' | 'Activities' | 'Members'>('About');
    const [isPreferred, setIsPreferred] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showChangePreferredSheet, setShowChangePreferredSheet] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const [likeOffset, setLikeOffset] = useState(0); // +1 when liked, 0 when not
    const [chapterMembers, setChapterMembers] = useState<Array<{ id: string; name: string; avatar: any }>>([]);
    const [isLoadingMembers, setIsLoadingMembers] = useState(false);
    const [chapterActivities, setChapterActivities] = useState<any[]>([]);
    const [isLoadingActivities, setIsLoadingActivities] = useState(false);
    const effectiveMemberCount = Math.max(memberCount, chapterMembers.length);
    const computedEventCount = chapterActivities.filter((activity) => String(activity?.event_category || '').toLowerCase() !== 'match').length;
    const computedMatchCount = chapterActivities.filter((activity) => String(activity?.event_category || '').toLowerCase() === 'match').length;

    // Formatted counts (after state so likeOffset is available)
    const displayFollowerCount = followerCount + likeOffset;
    const formattedMembers = effectiveMemberCount >= 1000
        ? (effectiveMemberCount / 1000).toFixed(1) + 'K'
        : String(effectiveMemberCount);
    const formattedFollowers = displayFollowerCount >= 1000 ? (displayFollowerCount / 1000).toFixed(1) + 'K' : String(displayFollowerCount);

    const displayedMemberCount = effectiveMemberCount;
    const displayedEventCount = Math.max(eventCount, computedEventCount);
    const displayedMatchCount = Math.max(matchCount, computedMatchCount);

    // Check if this chapter is preferred on mount
    useEffect(() => {
        getPreferredChapter().then((preferred) => {
            if (preferred && preferred.id === id) {
                setIsPreferred(true);
            }
        });
    }, [id]);

    // Check if this chapter is liked on mount
    useEffect(() => {
        apiService.hasLikedChapter(id).then((liked) => {
            if (liked) {
                setIsLiked(true);
                // Don't add offset on mount - the followerCount from DB already includes this user's like
            }
        });
    }, [id]);

    const fetchChapterMembers = useCallback(async () => {
        setIsLoadingMembers(true);
        try {
            const response = await apiService.getChapterMembers(id);
            if (!response.success || !Array.isArray(response.data)) {
                setChapterMembers([]);
                return;
            }

            const normalizedMembers = response.data.map((member: ChapterMember, index: number) => {
                const avatarUrl = toAbsoluteImageUrl(typeof member.avatar === 'string' ? member.avatar : '');
                const avatarSource = avatarUrl ? { uri: avatarUrl } : defaultAvatar;
                return {
                    id: member.id || `member-${index + 1}`,
                    name: member.name || `Member ${index + 1}`,
                    avatar: avatarSource,
                };
            });

            setChapterMembers(normalizedMembers);
        } catch (error) {
            console.error('Error fetching chapter members:', error);
            setChapterMembers([]);
        } finally {
            setIsLoadingMembers(false);
        }
    }, [id, toAbsoluteImageUrl]);

    const fetchChapterActivities = useCallback(async () => {
        setIsLoadingActivities(true);
        try {
            const response = await apiService.getEvents({ limit: 500 });
            if (!response.success || !Array.isArray(response.data)) {
                setChapterActivities([]);
                return;
            }
            const chapterNames = [displayName, chapterName, chapterData?.chapterName]
                .filter((value): value is string => Boolean(value && value.trim()))
                .map((value) => value.trim().toLowerCase());
            const filtered = response.data.filter((item: any) => {
                const itemChapter = String(item?.chapter || item?.chapter_name || '').trim().toLowerCase();
                return chapterNames.includes(itemChapter);
            });
            const sorted = [...filtered].sort((a: any, b: any) => {
                const aTime = new Date(a?.event_date || a?.start_date || a?.startDate || a?.created_at || '').getTime();
                const bTime = new Date(b?.event_date || b?.start_date || b?.startDate || b?.created_at || '').getTime();
                return (Number.isNaN(bTime) ? 0 : bTime) - (Number.isNaN(aTime) ? 0 : aTime);
            });
            setChapterActivities(sorted);
        } catch {
            setChapterActivities([]);
        } finally {
            setIsLoadingActivities(false);
        }
    }, [chapterData?.chapterName, chapterName, displayName]);

    useFocusEffect(
        useCallback(() => {
            void fetchChapterMembers();
            void fetchChapterActivities();
        }, [fetchChapterActivities, fetchChapterMembers])
    );

    useEffect(() => {
        const id = scrollY.addListener(({ value }) => {
            const nextVisible = value > 82;
            setIsCompactHeaderVisible((prev) => (prev === nextVisible ? prev : nextVisible));
        });

        return () => {
            scrollY.removeListener(id);
        };
    }, [scrollY]);

    useEffect(() => {
        Animated.parallel([
            Animated.spring(compactHeaderTranslateY, {
                toValue: isCompactHeaderVisible ? 0 : -10,
                damping: 16,
                mass: 0.8,
                stiffness: 160,
                useNativeDriver: true,
            }),
            Animated.timing(compactHeaderOpacity, {
                toValue: isCompactHeaderVisible ? 1 : 0,
                duration: isCompactHeaderVisible ? 220 : 150,
                useNativeDriver: true,
            }),
        ]).start();
    }, [compactHeaderOpacity, compactHeaderTranslateY, isCompactHeaderVisible]);

    // Toggle heart/like
    const handleToggleLike = useCallback(async () => {
        const newLiked = !isLiked;
        setIsLiked(newLiked);
        setLikeOffset(newLiked ? 1 : 0);
        try {
            await apiService.likeChapter(id, newLiked);
            // Refresh chapters to get updated follower count from server
            await fetchChapters();
            setLikeOffset(0); // Reset offset since server count is now up to date
        } catch (error) {
            // Revert on failure
            setIsLiked(!newLiked);
            setLikeOffset(!newLiked ? 1 : 0);
        }
    }, [isLiked, id, fetchChapters]);

    // Native share
    const handleShare = useCallback(async () => {
        try {
            await Share.share({
                message: `Check out ${displayName} chapter on Unitee!`,
                title: displayName,
            });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    }, [displayName]);

    // Toggle preferred status
    const handleTogglePreferred = useCallback(async () => {
        if (isPreferred) {
            // Un-prefer: remove
            await setPreferredChapter(null);
            setIsPreferred(false);
        } else {
            // Check if there is already a preferred chapter
            const currentPreferred = await getPreferredChapter();
            if (currentPreferred && currentPreferred.id !== id) {
                // If exists and different, show confirmation sheet
                setShowChangePreferredSheet(true);
            } else {
                // Set as preferred immediately
                await setPreferredChapter({ id, name: displayName });
                setIsPreferred(true);
            }
        }
    }, [isPreferred, id, displayName]);

    const confirmChangePreferred = useCallback(async () => {
        await setPreferredChapter({ id, name: displayName });
        setIsPreferred(true);
        setShowChangePreferredSheet(false);
    }, [id, displayName]);

    // Pull to refresh
    const handleRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await Promise.all([fetchChapters(), fetchChapterMembers(), fetchChapterActivities()]);
        setIsRefreshing(false);
    }, [fetchChapters, fetchChapterActivities, fetchChapterMembers]);

    // Navigate to event/match detail on activity press
    const handleActivityPress = useCallback((activity: any) => {
        const isMatchType = String(activity?.event_category || '').toLowerCase() === 'match';
        const rawDate = activity?.event_date || activity?.start_date || activity?.startDate || '';
        let formattedDate = rawDate;
        try {
            const d = new Date(rawDate);
            if (!Number.isNaN(d.getTime())) {
                formattedDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            }
        } catch { /* keep raw */ }

        if (isMatchType) {
            navigation.navigate('MatchDetail', {
                id: activity?.id,
                title: activity?.title,
                description: activity?.description,
                teamA: activity?.teamA || activity?.team1Name,
                teamB: activity?.teamB || activity?.team2Name,
                teamALogo: activity?.teamALogo || activity?.team1Logo,
                teamBLogo: activity?.teamBLogo || activity?.team2Logo,
                chapter: activity?.chapter || activity?.chapter_name || displayName,
                league: activity?.league || activity?.chapter || displayName,
                startDateISO: rawDate,
                date: formattedDate,
                time: activity?.time,
                location: activity?.location,
                image: activity?.image,
                attendees: activity?.attendees,
                maxSignups: activity?.maxSignups || 500,
                isAttending: activity?.isAttending,
            });
            return;
        }

        navigation.navigate('GeneralEventDetails', {
            title: activity?.title || 'Event',
            description: activity?.description,
            dateLabel: formattedDate,
            time: activity?.time,
            location: activity?.location,
            attendees: activity?.attendees || 0,
            maxSignups: activity?.maxSignups || 100,
            isAttending: activity?.isAttending,
            id: activity?.id,
            image: activity?.image,
            chapter: activity?.chapter || activity?.chapter_name || displayName,
        });
    }, [navigation, displayName]);

    // Empty state: still loading and no chapter data
    const isLoading = isLoadingChapters && !chapterData;

    return (
        <View style={styles.container}>
            <Animated.ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        tintColor={primaryColor}
                    />
                }
            >
                {/* Header Section (Hero) */}
                <View style={[styles.headerContainer, { height: 271 + insets.top }]}>
                    <ImageBackground source={imageSource} style={styles.headerImage} resizeMode="cover">
                        <LinearGradient
                            colors={['transparent', 'transparent', 'rgba(0,0,0,1)']}
                            style={styles.headerGradient}
                        >
                            <Animated.View
                                style={[
                                    styles.heroContent,
                                    {
                                        opacity: heroContentOpacity,
                                        transform: [{ translateY: heroContentTranslateY }],
                                    },
                                ]}
                            >
                                <Text style={styles.chapterName}>{displayName}</Text>
                                {location ? (
                                    <View style={styles.locationContainer}>
                                        <SvgXml xml={locationPinWhiteSvg} width={12} height={12} />
                                        <Text style={styles.locationText}>{location}</Text>
                                    </View>
                                ) : null}

                                <View style={styles.actionButtons}>
                                    <TouchableOpacity
                                        style={[
                                            styles.preferredButton,
                                            { backgroundColor: primaryColor },
                                            isPreferred && styles.preferredButtonActive,
                                            isPreferred && { backgroundColor: primaryColor },
                                        ]}
                                        activeOpacity={0.8}
                                        onPress={handleTogglePreferred}
                                    >
                                        {isPreferred ? (
                                            // When preferred: show filled star
                                            <SvgXml xml={starIconSvg} width={16} height={16} />
                                        ) : (
                                            // When not preferred: show outline star
                                            <SvgXml xml={starIconOutlineSvg} width={16} height={16} />
                                        )}
                                        <Text style={styles.preferredButtonText}>
                                            {isPreferred ? t('Preferred') : t('Set Preferred')}
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.chatButton} activeOpacity={0.8}>
                                        <SvgXml xml={replacePrimaryColor(chatIconSvg, primaryColor)} width={16} height={16} />
                                        <Text style={[styles.chatButtonText, { color: primaryColor }]}>{t('Chat')}</Text>
                                    </TouchableOpacity>
                                </View>
                            </Animated.View>
                        </LinearGradient>
                    </ImageBackground>
                </View>

                {/* Content Body */}
                <View style={styles.bodyContainer}>
                    {/* Stats Row */}
                    <View style={styles.statsRow}>
                        <View style={styles.statCard}>
                            <View style={styles.statValueRow}>
                                <SvgXml xml={usersIconSvg} width={16} height={16} />
                                <Text style={styles.statValue}>{formattedMembers}</Text>
                            </View>
                            <Text style={styles.statLabel}>{t('Members')}</Text>
                        </View>
                        <View style={styles.statCard}>
                            <View style={styles.statValueRow}>
                                <SvgXml xml={heartIconBlackSvg} width={16} height={16} />
                                <Text style={styles.statValue}>{formattedFollowers}</Text>
                            </View>
                            <Text style={styles.statLabel}>{t('Followers')}</Text>
                        </View>
                        <View style={styles.statCard}>
                            <View style={styles.statValueRow}>
                                <SvgXml xml={calendarIconSvg} width={16} height={16} />
                                <Text style={styles.statValue}>{displayedEventCount}</Text>
                            </View>
                            <Text style={styles.statLabel}>{t('Events')}</Text>
                        </View>
                        <View style={styles.statCard}>
                            <View style={styles.statValueRow}>
                                <SvgXml xml={trophyIconSvg} width={16} height={16} />
                                <Text style={styles.statValue}>{displayedMatchCount}</Text>
                            </View>
                            <Text style={styles.statLabel}>{t('Matches')}</Text>
                        </View>
                    </View>

                    {/* Tab List */}
                    <View style={styles.tabListContainer}>
                        <View style={styles.tabList}>
                            {(['About', 'Activities', 'Members'] as const).map((tab) => (
                                <TouchableOpacity
                                    key={tab}
                                    style={styles.tabItem}
                                    onPress={() => setActiveTab(tab)}
                                    activeOpacity={0.7}
                                >
                                    <Text
                                        style={[
                                            styles.tabText,
                                            activeTab === tab && styles.tabTextActive,
                                            activeTab === tab && { color: primaryColor },
                                        ]}
                                    >
                                        {t(tab)}
                                    </Text>
                                    {activeTab === tab && (
                                        <View style={styles.activeIndicator} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Loading state */}
                    {isLoading && (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={primaryColor} />
                        </View>
                    )}

                    {/* Content Based on Active Tab */}
                    {!isLoading && activeTab === 'About' && (
                        <>
                            {/* About Section */}
                            {description ? (
                                <View style={styles.section}>
                                    <Text style={styles.sectionLabel}>{t('About Chapter')}</Text>
                                    <Text style={styles.descriptionText}>
                                        {description}
                                        <Text style={[styles.readMoreText, { color: primaryColor }]}> {t('Read More')}</Text>
                                    </Text>
                                </View>
                            ) : (
                                <View style={styles.section}>
                                    <Text style={styles.sectionLabel}>{t('About Chapter')}</Text>
                                    <Text style={styles.emptyStateText}>{t('No description available yet.')}</Text>
                                </View>
                            )}

                            {/* Location Card */}
                            {location ? (
                                <View style={styles.section}>
                                    <View style={styles.sectionHeader}>
                                        <Text style={styles.sectionLabel}>{t('Chapter Venue Location')}</Text>
                                    </View>
                                    <LinearGradient
                                        colors={['#faf5ff', '#eff6ff']}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.locationCard}
                                    >
                                        <View style={styles.locationIconContainer}>
                                            <SvgXml xml={replacePrimaryColor(locationPinSvg, primaryColor)} width={20} height={20} />
                                        </View>
                                        <View style={styles.locationInfo}>
                                            <Text style={styles.venueName}>{location}</Text>
                                            <TouchableOpacity
                                                style={styles.viewMapButton}
                                                activeOpacity={0.6}
                                                onPress={() => Linking.openURL(`https://maps.google.com/?q=${location}`)}
                                            >
                                                <Text style={styles.viewMapText}>{t('View on Map')}</Text>
                                                <SvgXml xml={externalLinkSvg} width={12} height={12} />
                                            </TouchableOpacity>
                                        </View>
                                    </LinearGradient>
                                </View>
                            ) : null}
                        </>
                    )}

                    {!isLoading && activeTab === 'Activities' && (
                        isLoadingActivities ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="small" color={primaryColor} />
                            </View>
                        ) : chapterActivities.length > 0 ? (
                            <ChapterActivitiesList
                                activities={chapterActivities}
                                onActivityPress={handleActivityPress}
                                showToggleButton={false}
                            />
                        ) : (
                            <View style={styles.section}>
                                <Text style={styles.emptyStateText}>{t('Activities will appear here when available.')}</Text>
                            </View>
                        )
                    )}

                    {!isLoading && activeTab === 'Members' && (
                        <View style={styles.section}>
                            {isLoadingMembers ? (
                                <View style={styles.loadingContainer}>
                                    <ActivityIndicator size="small" color={primaryColor} />
                                </View>
                            ) : chapterMembers.length > 0 ? (
                                <ChapterMembersGrid
                                    members={chapterMembers}
                                    totalCount={displayedMemberCount}
                                    onMemberPress={(member) => {
                                        console.log('Member pressed:', member.name);
                                    }}
                                />
                            ) : displayedMemberCount > 0 ? (
                                <View style={styles.emptyMembersContainer}>
                                    <Text style={styles.emptyStateText}>
                                        {t('Members are syncing. Pull to refresh.')}
                                    </Text>
                                </View>
                            ) : (
                                <View style={styles.emptyMembersContainer}>
                                    <Text style={styles.emptyStateText}>{t('No members yet.')}</Text>
                                </View>
                            )}
                        </View>
                    )}
                </View>
            </Animated.ScrollView>
            <Animated.View pointerEvents="none" style={[styles.stickyTopBlur, { opacity: stickyBlurOpacity }]}>
                <ProgressiveBlurOverlay height={120 + insets.top} />
                <Animated.View style={[styles.progressiveTintOverlay, { opacity: blurGradientOpacity }]}>
                    <LinearGradient
                        colors={['rgba(255,255,255,0.28)', 'rgba(255,255,255,0.12)', 'rgba(255,255,255,0)']}
                        locations={[0, 0.45, 1]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                        style={StyleSheet.absoluteFillObject}
                    />
                </Animated.View>
                <Animated.View style={[styles.materialRevealLayer, { opacity: materialRevealOpacity }]} />
            </Animated.View>
            <View pointerEvents="none" style={[styles.navContrastOverlay, { paddingTop: insets.top }]}>
                <LinearGradient
                    colors={['rgba(0,0,0,0.78)', 'rgba(0,0,0,0.44)', 'rgba(0,0,0,0.16)', 'rgba(0,0,0,0)']}
                    locations={[0, 0.3, 0.62, 1]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={StyleSheet.absoluteFillObject}
                />
            </View>
            <View style={[styles.stickyTopNav, { paddingTop: insets.top + 8 }]}>
                <View style={styles.navLeft}>
                    <GlassIconButton
                        onPress={() => navigation.goBack()}
                        iosSymbol="chevron.left"
                        androidIcon="chevron-back"
                        size={20}
                    />
                </View>
                <View style={styles.navMiddle}>
                    <Animated.View
                        pointerEvents="none"
                        style={[
                            styles.compactHeaderTitleWrap,
                            {
                                opacity: compactHeaderOpacity,
                                transform: [{ translateY: compactHeaderTranslateY }],
                            },
                        ]}
                    >
                        <Text style={styles.compactHeaderTitle} numberOfLines={1}>
                            {displayName}
                        </Text>
                    </Animated.View>
                </View>
                <View style={styles.navBarRight}>
                    <GlassActionGroup
                        onLikePress={handleToggleLike}
                        onSharePress={handleShare}
                        isLiked={isLiked}
                    />
                </View>
            </View>
            <TouchableOpacity style={styles.floatingIndicator} activeOpacity={0.9}>
                <View style={styles.indicatorBar} />
            </TouchableOpacity>

            <ChangePreferredChapterBottomSheet
                isVisible={showChangePreferredSheet}
                onClose={() => setShowChangePreferredSheet(false)}
                onConfirm={confirmChangePreferred}
                chapterName={displayName}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        paddingBottom: 40,
    },
    headerContainer: {
        width: '100%',
    },
    headerImage: {
        width: '100%',
        height: '100%',
    },
    headerGradient: {
        flex: 1,
        justifyContent: 'flex-end',
        paddingHorizontal: 20,
        paddingBottom: 32,
    },
    navBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    navBarRight: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    stickyTopBlur: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 4,
    },
    stickyTopNav: {
        position: 'absolute',
        top: 0,
        left: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 8,
    },
    navContrastOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 168,
        zIndex: 7,
    },
    navLeft: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    navMiddle: {
        flex: 1,
        height: 44,
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingLeft: 8,
    },
    compactHeaderTitleWrap: {
        alignItems: 'flex-start',
        justifyContent: 'center',
        width: '100%',
    },
    compactHeaderTitle: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
        textAlign: 'left',
    },
    circleButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    iconGroupContainer: {
        width: 98,
        height: 44,
        borderRadius: 22,
        overflow: 'hidden',
    },
    iconGroupFallback: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    iconGroupContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconGroupButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
    },
    iconGroupDivider: {
        width: StyleSheet.hairlineWidth,
        height: 22,
        backgroundColor: 'rgba(255,255,255,0.45)',
    },
    progressiveTintOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    materialRevealLayer: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    heroContent: {
        gap: 8,
    },
    chapterName: {
        fontSize: 20,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
        letterSpacing: -0.5,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    locationText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#FFFFFF',
        opacity: 0.9,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    preferredButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    preferredButtonActive: {
        // color comes from theme primaryColor at render-time
    },
    preferredButtonText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },
    chatButton: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    chatButtonText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
    },
    bodyContainer: {
        backgroundColor: '#FFFFFF',
        paddingTop: 24,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        marginTop: -24,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 8,
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#ECEFF2',
        borderRadius: 8,
        paddingVertical: 13,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    statValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    statValue: {
        fontSize: 15,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#22292F',
    },
    statLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    tabListContainer: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    tabList: {
        flexDirection: 'row',
        backgroundColor: '#F2F4F7',
        borderRadius: 12,
        padding: 4,
        justifyContent: 'space-between',
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 10,
        borderRadius: 10,
    },
    activeIndicator: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        zIndex: -1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
        elevation: 1,
    },
    tabText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#667085',
        zIndex: 1,
    },
    tabTextActive: {
        fontFamily: 'InstrumentSans_600SemiBold',
        // color comes from theme primaryColor at render-time
    },
    section: {
        marginBottom: 32,
        paddingHorizontal: 20,
    },
    activityCard: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#ECEFF2',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginBottom: 10,
        gap: 4,
    },
    activityTitleText: {
        fontSize: 15,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#22292F',
    },
    activityMetaText: {
        fontSize: 13,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
        marginBottom: 8,
    },
    descriptionText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#101828',
        lineHeight: 24,
    },
    readMoreText: {
        fontFamily: 'InstrumentSans_500Medium',
    },
    locationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        gap: 8,
        borderWidth: 1,
        borderColor: '#eceff2',
    },
    locationIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 7,
        backgroundColor: '#bed7ff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    locationInfo: {
        flex: 1,
        gap: 4,
    },
    venueName: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
        lineHeight: 14,
    },
    viewMapButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    viewMapText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
        lineHeight: 12,
    },
    seeAllText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
    },
    loadingContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyStateText: {
        fontSize: 15,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#668091',
        textAlign: 'center',
        paddingVertical: 24,
    },
    emptyMembersContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    floatingIndicator: {
        position: 'absolute',
        bottom: 8,
        alignSelf: 'center',
        height: 5,
        width: 134,
        backgroundColor: '#000000',
        borderRadius: 100,
        opacity: 0,
    },
    indicatorBar: {
        flex: 1,
        borderRadius: 100,
    },
});
