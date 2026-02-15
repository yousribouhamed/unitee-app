import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LandingScreen from '../screens/LandingScreen';
import LoginScreen from '../screens/LoginScreen';
import GetStartedScreen from '../screens/GetStartedScreen';
import PhoneSignInScreen from '../screens/PhoneSignInScreen';
import PhoneVerificationScreen from '../screens/PhoneVerificationScreen';
import EmailOTPVerificationScreen from '../screens/EmailOTPVerificationScreen';
import SetupProfileScreen from '../screens/SetupProfileScreen';
import SetupCompleteScreen from '../screens/SetupCompleteScreen';
import EnableGeoLocationScreen from '../screens/EnableGeoLocationScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import HomeTabsNavigator from './HomeTabs';
import MatchDetailScreen from '../screens/MatchDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';

import SecurityScreen from '../screens/SecurityScreen';
import ChangeEmailScreen from '../screens/ChangeEmailScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import ChaptersScreen from '../screens/ChaptersScreen';
import GeneralEventDetailsScreen from '../screens/GeneralEventDetailsScreen';
import MatchEventScreen from '../screens/MatchEventScreen';
import ChatDetailScreen from '../screens/ChatDetailScreen';
import ChatProfileScreen from '../screens/ChatProfileScreen';
import ChapterDetailScreen from '../screens/ChapterDetailScreen';

export type RootStackParamList = {
    Splash: undefined;
    Onboarding: undefined;
    Landing: undefined;
    Login: undefined;
    GetStarted: undefined;
    PhoneSignIn: undefined;
    PhoneVerification: { phoneNumber?: string } | undefined;
    EmailOTPVerification: { email?: string } | undefined;
    SetupProfile: { email?: string } | undefined;
    SetupComplete: undefined;
    EnableGeoLocation: undefined;
    Welcome: undefined;
    Home: undefined;
    MatchDetail: undefined;
    MatchEvent: {
        id?: string;
        title?: string;
        teamA?: string;
        teamB?: string;
        chapter?: string;
        date?: string;
        time?: string;
        location?: string;
        image?: any;
        attendees?: number;
        maxSignups?: number;
        isAttending?: boolean;
    };
    Profile: undefined;
    Security: undefined;
    ChangeEmail: undefined;
    ChangePassword: undefined;
    Notifications: undefined;
    Chapters: undefined;
    GeneralEventDetails: {
        id?: string;
        title: string;
        description?: string;
        dateLabel?: string;
        time?: string;
        location?: string;
        image?: any;
        chapter?: string;
        attendees?: number;
        isAttending?: boolean;
        maxSignups?: number;
    };
    ChatDetail: {
        id?: string;
        name: string;
        avatarUrl?: string;
        isOnline?: boolean;
    };
    ChatProfile: {
        id?: string;
        name: string;
        avatarUrl?: string;
        isOnline?: boolean;
        userId?: string;
        phone?: string;
    };
    ChapterDetail: {
        id: string;
        chapterName: string;
        image?: string;
        localImage?: any;
        memberCount?: number;
        followerCount?: number;
        eventCount?: number;
        matchCount?: number;
        description?: string;
    };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function Navigation() {
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Splash" component={SplashScreen} />
                <Stack.Screen name="Onboarding" component={OnboardingScreen} />
                <Stack.Screen name="Landing" component={LandingScreen} />
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="GetStarted" component={GetStartedScreen} />
                <Stack.Screen name="PhoneSignIn" component={PhoneSignInScreen} />
                <Stack.Screen name="PhoneVerification" component={PhoneVerificationScreen} />
                <Stack.Screen name="EmailOTPVerification" component={EmailOTPVerificationScreen} />
                <Stack.Screen name="SetupProfile" component={SetupProfileScreen} />
                <Stack.Screen name="SetupComplete" component={SetupCompleteScreen} />
                <Stack.Screen name="EnableGeoLocation" component={EnableGeoLocationScreen} />
                <Stack.Screen name="Welcome" component={WelcomeScreen} />
                <Stack.Screen name="Home" component={HomeTabsNavigator} />
                <Stack.Screen name="MatchDetail" component={MatchDetailScreen} />
                <Stack.Screen name="Profile" component={ProfileScreen} />
                <Stack.Screen name="Security" component={SecurityScreen} />
                <Stack.Screen name="ChangeEmail" component={ChangeEmailScreen} />
                <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
                <Stack.Screen name="Notifications" component={NotificationsScreen} />
                <Stack.Screen name="Chapters" component={ChaptersScreen} />
                <Stack.Screen name="GeneralEventDetails" component={GeneralEventDetailsScreen} />
                <Stack.Screen name="MatchEvent" component={MatchEventScreen} />
                <Stack.Screen name="ChatDetail" component={ChatDetailScreen} />
                <Stack.Screen name="ChatProfile" component={ChatProfileScreen} />
                <Stack.Screen name="ChapterDetail" component={ChapterDetailScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
