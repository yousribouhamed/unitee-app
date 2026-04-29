import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Image,
    Platform,
    Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation';
import { useLocalization } from '../localization/LocalizationContext';
import { Host, ContextMenu, Button as SwiftUIButton } from '@expo/ui/swift-ui';
import DeleteAccountBottomSheet from '../components/DeleteAccountBottomSheet';
import LogoutBottomSheet from '../components/LogoutBottomSheet';
import { useTheme, withAlpha } from '../theme/ThemeContext';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../services/AuthContext';

const PREFERRED_CHAPTER_KEY = 'preferred_chapter';

const headerBgImage = require('../../assets/profile/header-bg.png');
const avatarImage = require('../../assets/profile/avatar.png');

/* ── SVG Icons (inline) ── */
const pencilIconSvg = `<svg viewBox="0 0 21.3 21.3" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.6499 3.65049L17.6499 7.65049M19.8239 5.46238C20.3526 4.9338 20.6497 4.21685 20.6498 3.46923C20.6499 2.72162 20.353 2.00459 19.8244 1.47588C19.2959 0.947172 18.5789 0.650094 17.8313 0.65C17.0837 0.649906 16.3666 0.946805 15.8379 1.47538L2.49193 14.8244C2.25975 15.0559 2.08805 15.3409 1.99193 15.6544L0.670934 20.0064C0.64509 20.0929 0.643138 20.1847 0.665286 20.2722C0.687433 20.3597 0.732855 20.4396 0.796731 20.5034C0.860607 20.5672 0.940555 20.6124 1.02809 20.6345C1.11563 20.6565 1.20749 20.6544 1.29393 20.6284L5.64693 19.3084C5.9601 19.2131 6.24511 19.0425 6.47693 18.8114L19.8239 5.46238Z" stroke="white" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const copyIconSvg = `<svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.5625 7.5625C1.0125 7.5625 0.5625 7.1125 0.5625 6.5625V1.5625C0.5625 1.0125 1.0125 0.5625 1.5625 0.5625H6.5625C7.1125 0.5625 7.5625 1.0125 7.5625 1.5625M4.5625 3.5625H9.5625C10.1148 3.5625 10.5625 4.01022 10.5625 4.5625V9.5625C10.5625 10.1148 10.1148 10.5625 9.5625 10.5625H4.5625C4.01022 10.5625 3.5625 10.1148 3.5625 9.5625V4.5625C3.5625 4.01022 4.01022 3.5625 4.5625 3.5625Z" stroke="#D5DDE2" stroke-width="1.125" stroke-linecap="round" stroke-linejoin="round"/></svg>`;


import { SvgXml } from 'react-native-svg';

interface MenuItem {
    id: string;
    title: string;
    icon: string;
    value?: string;
    hasArrow: boolean;
    route?: string;
}

const getSettingItems = (preferredChapter: string) => [
    { id: 'personal', title: 'Personal Informations', icon: 'settingUser', hasArrow: true },
    {
        id: '2',
        title: 'Password and Security',
        icon: 'settingLock',
        hasArrow: true,
        route: 'Security',
    },
    { id: 'notifications', title: 'Notifications', icon: 'settingBell', hasArrow: true, route: 'Notifications' },
    { id: 'chapters', title: 'Chapters', icon: 'settingTags', value: preferredChapter || undefined, hasArrow: true, route: 'Chapters' },
];

const APP_ITEMS = [
    { id: 'rate', title: 'Rate the app', icon: 'appStar', hasArrow: true },
    { id: 'language', title: 'Change Language', icon: 'appLanguages', value: 'English', hasArrow: false, hasDropdown: true },
    { id: 'privacy', title: 'Privacy Policy', icon: 'appPrivacy', hasArrow: true },
    { id: 'terms', title: 'Terms and conditions', icon: 'appTerms', hasArrow: true },
];

/* ── Setting Section SVG Icons (from Figma node 1260:4065) ── */
const settingUserSvg = `<svg viewBox="0 0 12.7 15.9" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.95 15.15V13.55C11.95 12.7013 11.6129 11.8874 11.0127 11.2873C10.4126 10.6871 9.59869 10.35 8.75 10.35H3.95C3.10131 10.35 2.28737 10.6871 1.68726 11.2873C1.08714 11.8874 0.75 12.7013 0.75 13.55V15.15M9.55 3.95C9.55 5.71731 8.11731 7.15 6.35 7.15C4.58269 7.15 3.15 5.71731 3.15 3.95C3.15 2.18269 4.58269 0.75 6.35 0.75C8.11731 0.75 9.55 2.18269 9.55 3.95Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const settingLockSvg = `<svg viewBox="0 0 15.9 17.5" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.95 7.95V4.75C3.95 3.68913 4.37143 2.67172 5.12157 1.92157C5.87172 1.17143 6.88913 0.75 7.95 0.75C9.01087 0.75 10.0283 1.17143 10.7784 1.92157C11.5286 2.67172 11.95 3.68913 11.95 4.75V7.95M2.35 7.95H13.55C14.4337 7.95 15.15 8.66634 15.15 9.55V15.15C15.15 16.0337 14.4337 16.75 13.55 16.75H2.35C1.46634 16.75 0.75 16.0337 0.75 15.15V9.55C0.75 8.66634 1.46634 7.95 2.35 7.95Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const settingBellSvg = `<svg viewBox="0 0 15.9 17.5" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.56377 15.95C6.7042 16.1932 6.90618 16.3952 7.14941 16.5356C7.39263 16.676 7.66853 16.7499 7.94937 16.7499C8.23022 16.7499 8.50611 16.676 8.74934 16.5356C8.99256 16.3952 9.19454 16.1932 9.33497 15.95M0.959016 11.4108C0.854508 11.5253 0.785539 11.6678 0.7605 11.8208C0.735461 11.9738 0.755431 12.1308 0.817981 12.2727C0.880531 12.4146 0.982964 12.5352 1.11282 12.62C1.24268 12.7047 1.39436 12.7499 1.54942 12.75H14.3494C14.5045 12.7501 14.6562 12.7051 14.7861 12.6205C14.916 12.5359 15.0186 12.4154 15.0813 12.2736C15.144 12.1318 15.1642 11.9749 15.1394 11.8218C15.1145 11.6688 15.0458 11.5263 14.9414 11.4116C13.8774 10.3148 12.7494 9.1492 12.7494 5.55C12.7494 4.27696 12.2437 3.05606 11.3435 2.15589C10.4434 1.25571 9.22246 0.75 7.94942 0.75C6.67638 0.75 5.45548 1.25571 4.5553 2.15589C3.65513 3.05606 3.14942 4.27696 3.14942 5.55C3.14942 9.1492 2.02062 10.3148 0.959016 11.4108Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const settingTagsSvg = `<svg viewBox="0 0 17.5 17.5" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.55 4.75C7.77091 4.75 7.95 4.57091 7.95 4.35C7.95 4.12909 7.77091 3.95 7.55 3.95C7.32909 3.95 7.15 4.12909 7.15 4.35C7.15 4.57091 7.32909 4.75 7.55 4.75Z" fill="black"/><path d="M0.75 4.75V9.6876C0.750091 10.1119 0.918721 10.5188 1.2188 10.8188L6.5868 16.1868C6.91905 16.5216 7.36292 16.7224 7.83375 16.7509C8.30458 16.7794 8.76942 16.6335 9.1396 16.3412M9.6876 0.75C10.1119 0.750091 10.5188 0.918721 10.8188 1.2188L16.1868 6.5868C16.3668 6.76529 16.5096 6.97764 16.6071 7.21161C16.7045 7.44558 16.7547 7.69654 16.7547 7.95C16.7547 8.20346 16.7045 8.45442 16.6071 8.68839C16.5096 8.92236 16.3668 9.13471 16.1868 9.3132L12.5132 12.9868C12.3347 13.1668 12.1224 13.3096 11.8884 13.4071C11.6544 13.5045 11.4035 13.5547 11.15 13.5547C10.8965 13.5547 10.6456 13.5045 10.4116 13.4071C10.1776 13.3096 9.96529 13.1668 9.7868 12.9868L4.4188 7.6188C4.11872 7.31881 3.95009 6.91191 3.95 6.4876V1.55C3.95 1.33783 4.03429 1.13434 4.18431 0.984315C4.33434 0.834285 4.53783 0.75 4.75 0.75H9.6876ZM7.95 4.35C7.95 4.57091 7.77091 4.75 7.55 4.75C7.32909 4.75 7.15 4.57091 7.15 4.35C7.15 4.12909 7.32909 3.95 7.55 3.95C7.77091 3.95 7.95 4.12909 7.95 4.35Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const settingChevronRightSvg = `<svg viewBox="0 0 7 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L6 6L1 11" stroke="#B0BFC9" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── App Section SVG Icons (from Figma node 1260:4090) ── */
const appStarSvg = `<svg viewBox="0 0 17.5 16.76" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.37144 0.985915C8.4065 0.915084 8.46066 0.855461 8.5278 0.813775C8.59495 0.772089 8.67241 0.75 8.75144 0.75C8.83047 0.75 8.90793 0.772089 8.97508 0.813775C9.04222 0.855461 9.09638 0.915084 9.13144 0.985915L10.9794 4.72911C11.1012 4.97549 11.2809 5.18864 11.5031 5.35028C11.7254 5.51191 11.9835 5.61721 12.2554 5.65711L16.3882 6.26192C16.4665 6.27326 16.5401 6.30629 16.6006 6.35727C16.6611 6.40826 16.7062 6.47515 16.7307 6.5504C16.7551 6.62565 16.7581 6.70624 16.7391 6.78306C16.7202 6.85989 16.6801 6.92988 16.6234 6.98511L13.6346 9.89552C13.4375 10.0876 13.2901 10.3247 13.2049 10.5864C13.1198 10.8481 13.0995 11.1266 13.1458 11.3979L13.8514 15.5099C13.8653 15.5882 13.8568 15.6688 13.827 15.7425C13.7973 15.8162 13.7474 15.88 13.6831 15.9267C13.6188 15.9734 13.5426 16.0011 13.4633 16.0066C13.384 16.0121 13.3048 15.9953 13.2346 15.9579L9.54024 14.0155C9.29681 13.8877 9.02598 13.8209 8.75104 13.8209C8.4761 13.8209 8.20527 13.8877 7.96184 14.0155L4.26824 15.9579C4.1981 15.995 4.11896 16.0117 4.0398 16.0061C3.96064 16.0005 3.88465 15.9728 3.82048 15.9261C3.7563 15.8794 3.70651 15.8157 3.67676 15.7421C3.64702 15.6685 3.63853 15.5881 3.65224 15.5099L4.35704 11.3987C4.4036 11.1273 4.38343 10.8486 4.29827 10.5868C4.21311 10.3249 4.06553 10.0876 3.86824 9.89552L0.87944 6.98592C0.822315 6.93074 0.781834 6.86063 0.76261 6.78357C0.743385 6.70652 0.746189 6.62561 0.770703 6.55007C0.795216 6.47453 0.840453 6.40739 0.901261 6.3563C0.962069 6.30521 1.036 6.27223 1.11464 6.26111L5.24664 5.65711C5.51885 5.61751 5.77735 5.51236 5.99991 5.3507C6.22246 5.18905 6.4024 4.97573 6.52424 4.72911L8.37144 0.985915Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const appLanguagesSvg = `<svg viewBox="0 0 17.5 17.5" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.15 5.55L7.95 10.35M2.35 10.35L7.15 5.55L8.75 3.15M0.75 3.15H10.35M4.75 0.75H5.55M16.75 16.75L12.75 8.75L8.75 16.75M10.35 13.55H15.15" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const appPrivacySvg = `<svg viewBox="0 0 15.9 15.9" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.59 10.35H3.95C3.10131 10.35 2.28737 10.6871 1.68726 11.2873C1.08714 11.8874 0.75 12.7013 0.75 13.55V15.15M10.35 10.75V9.55C10.35 9.12565 10.5186 8.71869 10.8186 8.41863C11.1187 8.11857 11.5257 7.95 11.95 7.95C12.3743 7.95 12.7813 8.11857 13.0814 8.41863C13.3814 8.71869 13.55 9.12565 13.55 9.55V10.75M9.55 3.95C9.55 5.71731 8.11731 7.15 6.35 7.15C4.58269 7.15 3.15 5.71731 3.15 3.95C3.15 2.18269 4.58269 0.75 6.35 0.75C8.11731 0.75 9.55 2.18269 9.55 3.95ZM9.4692 11.15H14.4308C14.828 11.15 15.15 11.472 15.15 11.8692V14.4308C15.15 14.828 14.828 15.15 14.4308 15.15H9.4692C9.072 15.15 8.75 14.828 8.75 14.4308V11.8692C8.75 11.472 9.072 11.15 9.4692 11.15Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const appTermsSvg = `<svg viewBox="0 0 14.3 17.5" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.75 0.75V3.95C8.75 4.37435 8.91857 4.78131 9.21863 5.08137C9.51869 5.38143 9.92565 5.55 10.35 5.55H13.55M5.55 6.35H3.95M10.35 9.55H3.95M10.35 12.75H3.95M9.55 0.75H2.35C1.92565 0.75 1.51869 0.918571 1.21863 1.21863C0.918571 1.51869 0.75 1.92565 0.75 2.35V15.15C0.75 15.5743 0.918571 15.9813 1.21863 16.2814C1.51869 16.5814 1.92565 16.75 2.35 16.75H11.95C12.3743 16.75 12.7813 16.5814 13.0814 16.2814C13.3814 15.9813 13.55 15.5743 13.55 15.15V4.75L9.55 0.75Z" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const chevronDownSvg = `<svg viewBox="0 0 12 7" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L6 6L11 1" stroke="#B0BFC9" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const trashIconSvg = `<svg viewBox="0 0 15.9 17.5" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.35 7.95V12.75M9.55 7.95V12.75M13.55 3.95V15.15C13.55 15.5743 13.3814 15.9813 13.0814 16.2814C12.7813 16.5814 12.3743 16.75 11.95 16.75H3.95C3.52565 16.75 3.11869 16.5814 2.81863 16.2814C2.51857 15.9813 2.35 15.5743 2.35 15.15V3.95M0.75 3.95H15.15M4.75 3.95V2.35C4.75 1.92565 4.91857 1.51869 5.21863 1.21863C5.51869 0.918571 5.92565 0.75 6.35 0.75H9.55C9.97435 0.75 10.3813 0.918571 10.6814 1.21863C10.9814 1.51869 11.15 1.92565 11.15 2.35V3.95" stroke="#3F52FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const avatarUploadIconSvg = `<svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="34" height="34" rx="17" fill="#3F52FF"/><rect x="1" y="1" width="34" height="34" rx="17" stroke="white" stroke-width="2"/><path fill-rule="evenodd" clip-rule="evenodd" d="M18 10.25H17.958C16.589 10.25 15.504 10.25 14.638 10.338C13.75 10.428 13.009 10.618 12.361 11.051C11.8434 11.3985 11.3985 11.8434 11.051 12.361C10.617 13.009 10.428 13.751 10.338 14.638C10.25 15.504 10.25 16.589 10.25 17.958V18.042C10.25 19.411 10.25 20.496 10.338 21.362C10.428 22.25 10.618 22.991 11.051 23.639C11.397 24.158 11.842 24.603 12.361 24.949C13.009 25.383 13.751 25.572 14.638 25.662C15.504 25.75 16.589 25.75 17.958 25.75H18.042C19.411 25.75 20.496 25.75 21.362 25.662C22.25 25.572 22.991 25.382 23.639 24.95C24.1567 24.6023 24.6016 24.157 24.949 23.639C25.383 22.991 25.572 22.249 25.662 21.362C25.75 20.496 25.75 19.411 25.75 18.042V17.958C25.75 16.589 25.75 15.504 25.662 14.638C25.572 13.75 25.382 13.009 24.95 12.361C24.6023 11.8433 24.157 11.3984 23.639 11.051C22.991 10.617 22.249 10.428 21.362 10.338C20.496 10.25 19.411 10.25 18.042 10.25H18ZM20.32 18.785C20.476 18.575 21.055 17.917 21.806 18.385C22.284 18.68 22.686 19.079 23.116 19.505C23.28 19.669 23.396 19.855 23.475 20.054C23.709 20.654 23.587 21.377 23.337 21.972C23.1956 22.3182 22.9808 22.6297 22.7076 22.885C22.4343 23.1403 22.109 23.3334 21.754 23.451C21.4358 23.5517 21.1038 23.602 20.77 23.6H14.87C14.283 23.6 13.764 23.46 13.338 23.197C13.071 23.032 13.024 22.652 13.222 22.406C13.5513 21.9947 13.88 21.5807 14.208 21.164C14.836 20.367 15.259 20.135 15.73 20.338C15.92 20.422 16.112 20.548 16.309 20.681C16.834 21.038 17.564 21.528 18.525 20.996C19.183 20.627 19.565 19.996 19.897 19.445L19.903 19.435L19.973 19.32C20.0805 19.1365 20.1963 18.958 20.32 18.785ZM13.8 15.55C13.8 14.585 14.584 13.8 15.55 13.8C16.0141 13.8 16.4592 13.9844 16.7874 14.3126C17.1156 14.6408 17.3 15.0859 17.3 15.55C17.3 16.0141 17.1156 16.4592 16.7874 16.7874C16.4592 17.1156 16.0141 17.3 15.55 17.3C14.584 17.3 13.8 16.515 13.8 15.55Z" fill="white"/></svg>`;

const SETTING_ICON_MAP: Record<string, string> = {
    settingUser: settingUserSvg,
    settingLock: settingLockSvg,
    settingBell: settingBellSvg,
    settingTags: settingTagsSvg,
};

const APP_ICON_MAP: Record<string, string> = {
    appStar: appStarSvg,
    appLanguages: appLanguagesSvg,
    appPrivacy: appPrivacySvg,
    appTerms: appTermsSvg,
};

const withPrimary = (xml: string, primaryColor: string) => xml.replace(/#3F52FF/gi, primaryColor);

export default function ProfileScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [isEditProfileVisible, setIsEditProfileVisible] = useState(false);
    const [isDeleteAccountVisible, setIsDeleteAccountVisible] = useState(false);
    const [isLogoutVisible, setIsLogoutVisible] = useState(false);
    const [avatarUri, setAvatarUri] = useState<string | null>(null);
    const [preferredChapterName, setPreferredChapterName] = useState<string>('');
    const { t, language, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const { logout } = useAuth();
    const canUseSwiftUiContextMenu = Platform.OS === 'ios';

    // Load preferred chapter from AsyncStorage when screen gains focus
    useFocusEffect(
        useCallback(() => {
            const loadPreferred = async () => {
                try {
                    const stored = await AsyncStorage.getItem(PREFERRED_CHAPTER_KEY);
                    if (stored) {
                        const parsed = JSON.parse(stored);
                        setPreferredChapterName(parsed.name || '');
                    } else {
                        setPreferredChapterName('');
                    }
                } catch {
                    setPreferredChapterName('');
                }
            };
            loadPreferred();
        }, [])
    );

    const compressImage = async (uri: string) => {
        try {
            const result = await manipulateAsync(uri, [], {
                compress: 0.8,
                format: SaveFormat.JPEG,
            });
            return result.uri;
        } catch {
            return uri;
        }
    };

    const pickFromCamera = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(t('Permission Denied'), t('Camera permission is required to take a photo'));
            return;
        }
        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
            setAvatarUri(await compressImage(result.assets[0].uri));
        }
    };

    const pickFromLibrary = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(t('Permission Denied'), t('Photo library permission is required to select a photo'));
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
            setAvatarUri(await compressImage(result.assets[0].uri));
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Scrollable Content */}
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 96 + insets.bottom }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header Background Image */}
                <View style={styles.headerContainer}>
                    <Image
                        source={headerBgImage}
                        style={styles.headerBgImage}
                        resizeMode="cover"
                    />
                    <View
                        style={[
                            styles.headerTintOverlay,
                            { backgroundColor: withAlpha(primaryColor, 0.8) },
                        ]}
                    />

                    <View style={[styles.headerContentWrapper, { paddingTop: insets.top }]}>
                        {/* Top Row: Title and Edit Button */}
                        <View style={[styles.headerTopRow, isRTL && styles.rowReverse]}>
                            <Text style={styles.headerTitle}>{t('Profile')}</Text>
                            <TouchableOpacity
                                style={[styles.editButton, isRTL && styles.rowReverse]}
                                onPress={() => setIsEditProfileVisible(!isEditProfileVisible)}
                                activeOpacity={0.8}
                            >
                                <SvgXml xml={pencilIconSvg} width={14} height={14} />
                                <Text style={styles.editButtonText}>{t('Edit Profile')}</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Profile Info */}
                        <View style={styles.profileInfoContainer}>
                            {/* Avatar */}
                            <View style={styles.avatarContainer}>
                                {avatarUri ? (
                                    <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
                                ) : (
                                    <Image source={avatarImage} style={styles.avatarImage} />
                                )}
                                {canUseSwiftUiContextMenu ? (
                                    <Host style={styles.avatarUploadButton}>
                                        <ContextMenu activationMethod="singlePress">
                                            <ContextMenu.Items>
                                                <SwiftUIButton systemImage="camera" onPress={pickFromCamera}>
                                                    {t('Take a Photo')}
                                                </SwiftUIButton>
                                                <SwiftUIButton systemImage="photo.on.rectangle" onPress={pickFromLibrary}>
                                                    {t('Choose from Library')}
                                                </SwiftUIButton>
                                                {avatarUri ? (
                                                    <SwiftUIButton role="destructive" systemImage="trash" onPress={() => setAvatarUri(null)}>
                                                        {t('Remove Photo')}
                                                    </SwiftUIButton>
                                                ) : null}
                                            </ContextMenu.Items>
                                            <ContextMenu.Trigger>
                                                <SvgXml
                                                    xml={withPrimary(avatarUploadIconSvg, primaryColor)}
                                                    width={36}
                                                    height={36}
                                                />
                                            </ContextMenu.Trigger>
                                        </ContextMenu>
                                    </Host>
                                ) : (
                                    <TouchableOpacity
                                        style={styles.avatarUploadButton}
                                        activeOpacity={0.8}
                                        onPress={pickFromLibrary}
                                    >
                                        <SvgXml
                                            xml={withPrimary(avatarUploadIconSvg, primaryColor)}
                                            width={36}
                                            height={36}
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>

                            {/* Name and ID */}
                            <View style={styles.nameIdContainer}>
                                <Text style={styles.userName}>Mohamed Boumaaraf</Text>
                                <View style={[styles.memberIdRow, isRTL && styles.rowReverse]}>
                                    <Text style={styles.memberId}>{`${t('Member ID:')} 188491`}</Text>
                                    <SvgXml xml={copyIconSvg} width={12} height={12} />
                                </View>
                            </View>

                            {/* Bio */}
                            <Text style={styles.bio}>
                                {t('Passionate about technology and community building. Love attending tech meetups and networking events.')}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.contentInset}>
                    {/* SETTING Section with Gradient Background */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{t('Setting')}</Text>
                        <LinearGradient
                            colors={['#FFFFFF', '#FFFFFF']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.menuContainerGradient}
                        >
                            {getSettingItems(preferredChapterName).map((item, index) => (
                                <MenuItemRowGradient
                                    key={item.id}
                                    item={item}
                                    isLast={index === getSettingItems(preferredChapterName).length - 1}
                                    primaryColor={primaryColor}
                                />
                            ))}
                        </LinearGradient>
                    </View>

                    {/* APP Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{t('App')}</Text>
                        <LinearGradient
                            colors={['#FFFFFF', '#FFFFFF']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.menuContainerGradient}
                        >
                            {APP_ITEMS.map((item, index) => (
                                <MenuItemRowApp
                                    key={item.id}
                                    item={item}
                                    isLast={index === APP_ITEMS.length - 1}
                                    canUseSwiftUiContextMenu={canUseSwiftUiContextMenu}
                                    primaryColor={primaryColor}
                                />
                            ))}
                        </LinearGradient>
                    </View>

                    {/* Delete Account */}
                    <View style={styles.section}>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={() => setIsDeleteAccountVisible(true)}
                        >
                            <LinearGradient
                                colors={['#FFFFFF', '#FFFFFF']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.deleteAccountGradient}
                            >
                                <View style={[styles.deleteAccountRow, isRTL && styles.rowReverse]}>
                                    <SvgXml xml={withPrimary(trashIconSvg, primaryColor)} width={19.2} height={19.2} />
                                    <Text style={styles.deleteAccountTextGradient}>{t('Delete Account')}</Text>
                                </View>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>

                    {/* Logout Button */}
                    <TouchableOpacity 
                        style={[styles.logoutButton, isRTL && styles.rowReverse]} 
                        activeOpacity={0.7}
                        onPress={() => setIsLogoutVisible(true)}
                    >
                        <Ionicons name="log-out-outline" size={20} color="#E22023" />
                        <Text style={styles.logoutText}>{t('Log out')}</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Delete Account Bottom Sheet */}
            <DeleteAccountBottomSheet
                visible={isDeleteAccountVisible}
                onClose={() => setIsDeleteAccountVisible(false)}
                onConfirmDelete={() => {
                    // TODO: Call API to delete account
                    console.log('Account deletion confirmed');
                }}
            />

            {/* Logout Bottom Sheet */}
            <LogoutBottomSheet
                isVisible={isLogoutVisible}
                onClose={() => setIsLogoutVisible(false)}
                onLogout={() => {
                    void (async () => {
                        try {
                            await logout();
                            setIsLogoutVisible(false);
                            navigation.reset({
                                index: 0,
                                routes: [{ name: 'Login' }],
                            });
                        } catch (error) {
                            console.error('Logout failed:', error);
                            Alert.alert(t('Error'), t('Unable to log out. Please try again.'));
                        }
                    })();
                }}
                onKeepLoggedIn={() => setIsLogoutVisible(false)}
            />
        </View>
    );
}

function MenuItemRow({ item, isLast }: { item: MenuItem; isLast: boolean }) {
    const { primaryColor } = useTheme();
    return (
        <TouchableOpacity
            style={[styles.menuItem, isLast && styles.menuItemLast]}
            activeOpacity={0.7}
        >
            <View style={styles.menuItemLeft}>
                <View style={styles.iconWrapper}>
                    <Ionicons name={item.icon as any} size={20} color={primaryColor} />
                </View>
                <Text style={styles.menuItemTitle}>{item.title}</Text>
            </View>
            <View style={styles.menuItemRight}>
                {item.value && <Text style={styles.menuItemValue}>{item.value}</Text>}
                {item.hasArrow && (
                    <Ionicons name="chevron-forward" size={20} color="#B0BFC9" />
                )}
            </View>
        </TouchableOpacity>
    );
}

function MenuItemRowGradient({ item, isLast, primaryColor }: { item: MenuItem; isLast: boolean; primaryColor: string }) {
    const iconSvg = SETTING_ICON_MAP[item.icon];
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { t, isRTL } = useLocalization();

    const handlePress = () => {
        if (item.route) {
            // @ts-ignore - straightforward navigation
            navigation.navigate(item.route);
        }
    };

    return (
        <TouchableOpacity
            style={[styles.menuItemGradient, isRTL && styles.rowReverse]}
            activeOpacity={0.7}
            onPress={handlePress}
            disabled={!item.route}
        >
            <View style={[styles.menuItemLeftGradient, isRTL && styles.rowReverse]}>
                <View style={styles.iconWrapperGradient}>
                    {iconSvg && <SvgXml xml={withPrimary(iconSvg, primaryColor)} width={18} height={18} />}
                </View>
                <Text style={styles.menuItemTitleGradient}>{t(item.title)}</Text>
            </View>
            <View style={[styles.menuItemRightGradient, isRTL && styles.rowReverse]}>
                {item.value && <Text style={styles.menuItemValueGradient}>{t(item.value)}</Text>}
                {item.hasArrow && (
                    <SvgXml
                        xml={chevronDownSvg}
                        width={12}
                        height={7}
                        style={{ transform: [{ rotate: isRTL ? '90deg' : '-90deg' }] }}
                    />
                )}
            </View>
        </TouchableOpacity>
    );
}

function MenuItemRowApp({
    item,
    isLast,
    canUseSwiftUiContextMenu,
    primaryColor,
}: {
    item: any;
    isLast: boolean;
    canUseSwiftUiContextMenu: boolean;
    primaryColor: string;
}) {
    const iconSvg = APP_ICON_MAP[item.icon];
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { t, isRTL, language, setLanguage } = useLocalization();
    const languageValue = language === 'ar' ? t('العربية') : t('English');
    const value = item.id === 'language' ? languageValue : item.value ? t(item.value) : undefined;

    const handleAppItemPress = async () => {
        if (item.id === 'rate') {
            try {
                // Lazy load the module only when needed
                const StoreReview = await import('expo-store-review');
                const isAvailable = await StoreReview.isAvailableAsync();
                if (isAvailable) {
                    await StoreReview.requestReview();
                } else {
                    console.log('App Store Review is not available on this platform');
                }
            } catch (error) {
                console.log('Error requesting review:', error);
            }
        } else if (item.id === 'privacy') {
            navigation.navigate('PrivacyPolicy');
        }
    };

    const rowContent = (
        <View style={[styles.menuItemGradient, isRTL && styles.rowReverse]}>
            <View style={[styles.menuItemLeftGradient, isRTL && styles.rowReverse]}>
                {iconSvg && <SvgXml xml={withPrimary(iconSvg, primaryColor)} width={19.2} height={19.2} />}
                <Text style={styles.menuItemTitleGradient}>{t(item.title)}</Text>
            </View>
            <View style={[styles.menuItemRightGradient, isRTL && styles.rowReverse]}>
                {value && <Text style={styles.menuItemValueGradient}>{value}</Text>}
                {item.hasArrow && (
                    <SvgXml
                        xml={settingChevronRightSvg}
                        width={7}
                        height={12}
                        style={isRTL ? { transform: [{ rotate: '180deg' }] } : undefined}
                    />
                )}
                {item.hasDropdown && <SvgXml xml={chevronDownSvg} width={12} height={7} />}
            </View>
        </View>
    );

    if (item.id === 'language' && canUseSwiftUiContextMenu) {
        return (
            <Host>
                <ContextMenu activationMethod="singlePress">
                    <ContextMenu.Items>
                        <SwiftUIButton
                            onPress={() => setLanguage('en')}
                            systemImage={language === 'en' ? 'checkmark' : undefined}
                        >
                            {t('English')}
                        </SwiftUIButton>
                        <SwiftUIButton
                            onPress={() => setLanguage('ar')}
                            systemImage={language === 'ar' ? 'checkmark' : undefined}
                        >
                            {t('العربية')}
                        </SwiftUIButton>
                    </ContextMenu.Items>
                    <ContextMenu.Trigger>{rowContent}</ContextMenu.Trigger>
                </ContextMenu>
            </Host>
        );
    }

    if (item.id === 'language') {
        return (
            <TouchableOpacity
                style={[styles.menuItemGradient, isRTL && styles.rowReverse]}
                activeOpacity={0.7}
                onPress={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            >
                <View style={[styles.menuItemLeftGradient, isRTL && styles.rowReverse]}>
                    {iconSvg && <SvgXml xml={withPrimary(iconSvg, primaryColor)} width={19.2} height={19.2} />}
                    <Text style={styles.menuItemTitleGradient}>{t(item.title)}</Text>
                </View>
                <View style={[styles.menuItemRightGradient, isRTL && styles.rowReverse]}>
                    <Text style={styles.menuItemValueGradient}>{languageValue}</Text>
                    <SvgXml xml={chevronDownSvg} width={12} height={7} />
                </View>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            style={[styles.menuItemGradient, isRTL && styles.rowReverse]}
            activeOpacity={0.7}
            onPress={handleAppItemPress}
        >
            {rowContent}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    /* ── Header ── */
    headerContainer: {
        width: '100%',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        overflow: 'hidden',
        backgroundColor: '#CBD5E1', // Fallback
    },
    headerBgImage: {
        ...StyleSheet.absoluteFillObject,
        width: '100%',
        height: '100%',
    },
    headerTintOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    headerContentWrapper: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        gap: 16,
    },
    headerTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
        paddingHorizontal: 8, // Adjust based on visual alignment
    },
    rowReverse: {
        flexDirection: 'row-reverse',
    },
    headerTitle: {
        fontSize: 24,
        color: '#FFFFFF',
        fontFamily: 'InstrumentSans_600SemiBold',
    },

    /* ── Edit Button ── */
    editButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#1D2939', // Dark background from Figma
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    editButtonText: {
        fontSize: 14,
        color: '#FFFFFF',
        fontFamily: 'InstrumentSans_600SemiBold',
    },

    /* ── Profile Info ── */
    profileInfoContainer: {
        alignItems: 'center',
        gap: 12,
        marginTop: 4,
    },
    avatarContainer: {
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    avatarImage: {
        width: 100, // Slightly larger than design context due to container? Or stick to 99px
        height: 100,
        borderRadius: 24, // Matches Figma design context
    },
    avatarUploadButton: {
        position: 'absolute',
        right: -6,
        bottom: -6,
    },
    nameIdContainer: {
        alignItems: 'center',
        gap: 4,
    },
    userName: {
        fontSize: 16, // From Figma context (16px bold)
        color: '#FFFFFF',
        fontFamily: 'InstrumentSans_700Bold',
    },
    memberIdRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    memberId: {
        fontSize: 12,
        color: '#D5DDE2', // Light gray from Figma
        fontFamily: 'InstrumentSans_500Medium',
    },
    bio: {
        fontSize: 14,
        color: '#D5DDE2',
        textAlign: 'center',
        lineHeight: 20,
        maxWidth: 300,
        fontFamily: 'InstrumentSans_400Regular',
    },

    /* ── Scroll Content ── */
    contentInset: {
        paddingHorizontal: 16,
        paddingTop: 24,
        gap: 24,
    },

    /* ── Sections ── */
    section: {
        gap: 8,
    },
    sectionTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#859BAB',
        marginBottom: 0,
    },
    menuContainer: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        overflow: 'hidden',
    },
    menuContainerGradient: {
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ECEFF2',
        padding: 16,
        gap: 16,
        overflow: 'hidden',
    },

    /* ── Menu Items ── */
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E8E8E8',
    },
    menuItemLast: {
        borderBottomWidth: 0,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    iconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(63, 82, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuItemTitle: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    menuItemRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    menuItemValue: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#B0BFC9',
    },

    /* ── Menu Items Gradient Version (Figma 1260:4065) ── */
    menuItemGradient: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    menuItemLeftGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
    },
    iconWrapperGradient: {
        width: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuItemTitleGradient: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000',
    },
    menuItemRightGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    menuItemValueGradient: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_400Regular',
        color: '#859BAB',
    },

    /* ── Buttons ── */
    deleteAccountGradient: {
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ECEFF2',
        padding: 16,
    },
    deleteAccountRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    deleteAccountTextGradient: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#000000', // Black text per design
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: '#FDEAEA',
    },
    logoutText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#E22023',
    },

});
