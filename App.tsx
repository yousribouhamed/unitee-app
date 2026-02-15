import React from 'react';
import { Text, TextInput, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Font from 'expo-font';
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
} from '@expo-google-fonts/instrument-sans';
import Navigation from './src/navigation';
import { LocalizationProvider, useLocalization } from './src/localization/LocalizationContext';
import { DataProvider } from './src/services/DataContext';
import { AuthProvider } from './src/services/AuthContext';
import { SupabaseDataProvider } from './src/services/SupabaseDataContext';
import { AppConfigProvider } from './src/services/AppConfigContext';
import { useRealtimeUpdates } from './src/services/useRealtimeUpdates';
import { AppLanguage } from './src/localization/translations';
import { ThemeProvider } from './src/theme/ThemeContext';

const TextWithDefaults = Text as typeof Text & {
  defaultProps?: { style?: unknown };
};

const TextInputWithDefaults = TextInput as typeof TextInput & {
  defaultProps?: { style?: unknown };
};

const FONT_ALIAS_KEYS = [
  'InstrumentSans_400Regular',
  'InstrumentSans_500Medium',
  'InstrumentSans_600SemiBold',
  'InstrumentSans_700Bold',
] as const;

const ENGLISH_FONT_ALIASES: Record<(typeof FONT_ALIAS_KEYS)[number], any> = {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
};

const ARABIC_FONT_ALIASES: Record<(typeof FONT_ALIAS_KEYS)[number], any> = {
  InstrumentSans_400Regular: require('./assets/fonts/KOSans-Regular.otf'),
  InstrumentSans_500Medium: require('./assets/fonts/KOSans-Medium.otf'),
  InstrumentSans_600SemiBold: require('./assets/fonts/KOSans-SemiBold.otf'),
  InstrumentSans_700Bold: require('./assets/fonts/KOSans-Bold.otf'),
};

const KO_SANS_SHARED_FONTS = {
  KOSans_400Regular: require('./assets/fonts/KOSans-Regular.otf'),
  KOSans_500Medium: require('./assets/fonts/KOSans-Medium.otf'),
  KOSans_600SemiBold: require('./assets/fonts/KOSans-SemiBold.otf'),
  KOSans_700Bold: require('./assets/fonts/KOSans-Bold.otf'),
};

async function applyLanguageFontAliases(language: AppLanguage) {
  await Promise.all(FONT_ALIAS_KEYS.map((fontKey) => Font.unloadAsync(fontKey).catch(() => undefined)));
  await Font.loadAsync({
    ...(language === 'ar' ? ARABIC_FONT_ALIASES : ENGLISH_FONT_ALIASES),
    ...KO_SANS_SHARED_FONTS,
  });
}

function AppContent() {
  const { ready, isRTL, language, arabicFontFamily } = useLocalization();
  const [fontsReady, setFontsReady] = React.useState(false);
  const hasBootstrappedFonts = React.useRef(false);
  const defaultTextStyle = React.useMemo(
    () =>
      ({
        fontFamily: language === 'ar' ? arabicFontFamily : 'InstrumentSans_400Regular',
        fontSize: language === 'ar' ? 13 : 14,
        writingDirection: isRTL ? 'rtl' : 'ltr',
        textAlign: isRTL ? 'right' : 'left',
      }) as const,
    [arabicFontFamily, isRTL, language]
  );

  React.useEffect(() => {
    if (!ready) {
      return;
    }

    let cancelled = false;

    const syncFonts = async () => {
      if (!hasBootstrappedFonts.current) {
        setFontsReady(false);
      }

      try {
        await applyLanguageFontAliases(language);
      } catch {
        // Keep app usable even if runtime font aliasing fails.
      }

      if (!cancelled) {
        setFontsReady(true);
        hasBootstrappedFonts.current = true;
      }
    };

    void syncFonts();

    return () => {
      cancelled = true;
    };
  }, [language, ready]);

  React.useEffect(() => {
    TextWithDefaults.defaultProps = TextWithDefaults.defaultProps || {};
    TextWithDefaults.defaultProps.style = defaultTextStyle;

    TextInputWithDefaults.defaultProps = TextInputWithDefaults.defaultProps || {};
    TextInputWithDefaults.defaultProps.style = defaultTextStyle;
  }, [defaultTextStyle]);

  if (!ready || (!fontsReady && !hasBootstrappedFonts.current)) {
    return null;
  }

  return (
    <AppConfigProvider>
      <AuthProvider>
        <SupabaseDataProvider>
          <DataProvider>
            <RealtimeBridge />
            <View style={{ flex: 1 }}>
              <Navigation />
            </View>
          </DataProvider>
        </SupabaseDataProvider>
      </AuthProvider>
    </AppConfigProvider>
  );
}

function RealtimeBridge() {
  useRealtimeUpdates();
  return null;
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LocalizationProvider>
          <ThemeProvider>
            <AppContent />
          </ThemeProvider>
        </LocalizationProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
