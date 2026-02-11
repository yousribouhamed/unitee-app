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
import HomeScreen from '../screens/HomeScreen';
import MatchDetailScreen from '../screens/MatchDetailScreen';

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
                <Stack.Screen name="Home" component={HomeScreen} />
                <Stack.Screen name="MatchDetail" component={MatchDetailScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
