import React from 'react';
import apiService from '../services/api';
import { supabase } from '../services/supabase';

const DEFAULT_PRIMARY_COLOR = '#3F52FF';
const DEFAULT_CHAT_BACKGROUND_COLOR = '#FFFFFF';

interface ThemeContextValue {
  primaryColor: string;
  invertColor: string;
  chatBackgroundColor: string;
  splashLogoUrl: string | null;
  getStartedLogoUrl: string | null;
  getStartedBackgroundUrl: string | null;
  isThemeLoading: boolean;
  refreshTheme: () => Promise<void>;
}

const ThemeContext = React.createContext<ThemeContextValue | undefined>(undefined);

export function replacePrimaryColor(xml: string, primaryColor: string): string {
  return xml.replace(/#3F52FF/gi, primaryColor);
}

function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(value.trim());
}

function parseColorMap(raw: unknown): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === 'object' && !Array.isArray(raw)) return raw as Record<string, unknown>;
  if (typeof raw !== 'string') return {};

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return {};
  }

  return {};
}

function deepFindString(
  input: unknown,
  targetKeys: string[],
  depth = 0
): string | null {
  if (depth > 8 || !input || typeof input !== 'object') return null;

  const targetSet = new Set(targetKeys);
  const record = input as Record<string, unknown>;

  for (const [key, value] of Object.entries(record)) {
    if (targetSet.has(key) && typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  for (const value of Object.values(record)) {
    if (value && typeof value === 'object') {
      const nested = deepFindString(value, targetKeys, depth + 1);
      if (nested) return nested;
    } else if (typeof value === 'string' && value.trim().startsWith('{')) {
      const parsed = parseColorMap(value);
      const nested = deepFindString(parsed, targetKeys, depth + 1);
      if (nested) return nested;
    }
  }

  return null;
}

function deepFindHex(
  input: unknown,
  targetKeys: string[]
): string | null {
  const value = deepFindString(input, targetKeys);
  return isHexColor(value) ? value.trim() : null;
}

function resolvePortalRoot() {
  const portalBase =
    process.env.EXPO_PUBLIC_PORTAL_URL ||
    process.env.REACT_APP_PORTAL_URL ||
    'https://api.unitee.com';
  return portalBase.replace(/\/api\/?$/, '');
}

function isSupabaseStorageUrl(url: string): boolean {
  return url.includes('.supabase.co/storage/') ||
    url.includes('.supabase.in/storage/');
}

function cleanSupabaseStorageUrl(url: string): string {
  // If it's a Supabase Storage URL with a token, remove the token to use public URL
  // This handles cases where the stored URL is an expired signed URL
  if (!isSupabaseStorageUrl(url)) return url;

  try {
    const urlObj = new URL(url);
    const hasToken = urlObj.searchParams.has('token');

    if (hasToken) {
      console.log('[ThemeContext] Removing expired token from Supabase Storage URL');
      urlObj.searchParams.delete('token');
      urlObj.searchParams.delete('t'); // Sometimes 't' is used for timestamp
      return urlObj.toString();
    }
  } catch {
    // Invalid URL, return original
  }

  return url;
}

function resolveAbsoluteUrl(candidate: string) {
  const trimmed = candidate.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    // Clean up Supabase Storage URLs that might have expired tokens
    const cleanedUrl = cleanSupabaseStorageUrl(trimmed);
    return cleanedUrl;
  }
  const root = resolvePortalRoot();
  if (!root) return null;
  return `${root}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

function withCacheVersion(url: string, version: unknown) {
  if (!version) return url;
  const versionText = String(version);
  if (!versionText.trim()) return url;

  try {
    const parsed = new URL(url);
    parsed.searchParams.set('v', versionText);
    return parsed.toString();
  } catch {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}v=${encodeURIComponent(versionText)}`;
  }
}

export function withAlpha(hex: string, alpha: number) {
  const normalized = hex.replace('#', '');
  const safe = normalized.length === 3
    ? normalized.split('').map((ch) => `${ch}${ch}`).join('')
    : normalized;
  const int = Number.parseInt(safe, 16);
  if (Number.isNaN(int)) return `rgba(63, 82, 255, ${alpha})`;
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function invertHexColor(hex: string) {
  const normalized = hex.replace('#', '');
  const safe = normalized.length === 3
    ? normalized.split('').map((ch) => `${ch}${ch}`).join('')
    : normalized;
  const int = Number.parseInt(safe, 16);
  if (Number.isNaN(int)) return '#131953';
  const r = 255 - ((int >> 16) & 255);
  const g = 255 - ((int >> 8) & 255);
  const b = 255 - (int & 255);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

// Debug logger
function logDebug(stage: string, data: unknown) {
  console.log(`[ThemeContext] ${stage}:`, JSON.stringify(data, null, 2));
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [primaryColor, setPrimaryColor] = React.useState(DEFAULT_PRIMARY_COLOR);
  const [invertColor, setInvertColor] = React.useState(invertHexColor(DEFAULT_PRIMARY_COLOR));
  const [chatBackgroundColor, setChatBackgroundColor] = React.useState(DEFAULT_CHAT_BACKGROUND_COLOR);
  const [splashLogoUrl, setSplashLogoUrl] = React.useState<string | null>(null);
  const [getStartedLogoUrl, setGetStartedLogoUrl] = React.useState<string | null>(null);
  const [getStartedBackgroundUrl, setGetStartedBackgroundUrl] = React.useState<string | null>(null);
  const [isThemeLoading, setIsThemeLoading] = React.useState(false);

  const refreshTheme = React.useCallback(async () => {
    setIsThemeLoading(true);
    try {
      console.log('[ThemeContext] Starting theme refresh...');

      const response = await apiService.getAppConfig();
      logDebug('API Response', { success: response.success, hasData: !!response.data });

      const payload = (response.data as any) || {};
      const branding = payload?.branding || {};
      let updatedAt: unknown =
        branding?.updatedAt ||
        branding?.updated_at ||
        payload?.updatedAt ||
        payload?.updated_at ||
        null;

      const appConfig = payload?.app_configuration || payload?.appConfig || {};

      logDebug('API Branding', branding);
      logDebug('API AppConfig', appConfig);

      let candidate: unknown = branding?.primaryColor;
      let invertCandidate: unknown =
        branding?.invertColor ||
        branding?.inverseColor ||
        branding?.invertedColor ||
        branding?.invertColors ||
        branding?.secondaryColor ||
        null;

      let splashCandidate: unknown =
        branding?.splashLogo ||
        branding?.splash_logo ||
        branding?.splashScreenLogo ||
        branding?.splash_screen_logo ||
        payload?.splashLogo ||
        payload?.splash_screen_logo ||
        payload?.splashScreenLogo ||
        payload?.web_login_image ||
        null;

      // Get Started Logo - check ALL possible locations
      let getStartedCandidate: unknown =
        branding?.getStartedLogo ||
        branding?.get_started_logo ||
        branding?.getStarted ||
        branding?.get_started ||
        branding?.appLogo ||
        branding?.app_logo ||
        branding?.logo ||
        appConfig?.getStartedLogo ||
        appConfig?.get_started_logo ||
        appConfig?.getStarted ||
        appConfig?.get_started ||
        appConfig?.logo ||
        payload?.getStartedLogo ||
        payload?.get_started_logo ||
        payload?.getStarted ||
        payload?.get_started ||
        payload?.logo ||
        null;

      let getStartedBgCandidate: unknown =
        branding?.getStartedBackground ||
        branding?.get_started_background ||
        branding?.getStartedBg ||
        branding?.get_started_bg ||
        branding?.backgroundImage ||
        branding?.background_image ||
        appConfig?.getStartedBackground ||
        appConfig?.get_started_background ||
        appConfig?.backgroundImage ||
        appConfig?.background_image ||
        payload?.getStartedBackground ||
        payload?.get_started_background ||
        payload?.backgroundImage ||
        payload?.background_image ||
        null;

      let chatBackgroundCandidate: unknown =
        branding?.chatBackgroundScreenColor ||
        branding?.chat_background_screen_color ||
        branding?.chatBackgroundColor ||
        branding?.chat_background_color ||
        branding?.chatScreenBackgroundColor ||
        branding?.chat_screen_background_color ||
        branding?.chatBackground ||
        branding?.chat_background ||
        appConfig?.chatBackgroundScreenColor ||
        appConfig?.chat_background_screen_color ||
        appConfig?.chatBackgroundColor ||
        appConfig?.chat_background_color ||
        appConfig?.chatScreenBackgroundColor ||
        appConfig?.chat_screen_background_color ||
        appConfig?.chatBackground ||
        appConfig?.chat_background ||
        payload?.chatBackgroundScreenColor ||
        payload?.chat_background_screen_color ||
        payload?.chatBackgroundColor ||
        payload?.chat_background_color ||
        payload?.chatScreenBackgroundColor ||
        payload?.chat_screen_background_color ||
        payload?.chatBackground ||
        payload?.chat_background ||
        deepFindHex(branding, [
          'chatBackgroundScreenColor',
          'chat_background_screen_color',
          'chatBackgroundColor',
          'chat_background_color',
          'chatScreenBackgroundColor',
          'chat_screen_background_color',
        ]) ||
        deepFindHex(appConfig, [
          'chatBackgroundScreenColor',
          'chat_background_screen_color',
          'chatBackgroundColor',
          'chat_background_color',
          'chatScreenBackgroundColor',
          'chat_screen_background_color',
        ]) ||
        deepFindHex(payload, [
          'chatBackgroundScreenColor',
          'chat_background_screen_color',
          'chatBackgroundColor',
          'chat_background_color',
          'chatScreenBackgroundColor',
          'chat_screen_background_color',
        ]) ||
        null;

      logDebug('Initial candidates', {
        primary: candidate,
        splash: splashCandidate,
        getStarted: getStartedCandidate,
        getStartedBg: getStartedBgCandidate,
        chatBackground: chatBackgroundCandidate,
      });

      // Only fallback to Supabase if API completely failed OR critical branding is missing
      const needsFallback = !response.success || (!candidate && !getStartedCandidate);

      if (needsFallback) {
        console.log('[ThemeContext] Falling back to Supabase...');

        // Fetch from business_profiles - only select columns that exist
        let profileData: any = null;

        try {
          const { data, error } = await supabase
            .from('business_profiles')
            .select('colors, web_login_image, updated_at')
            .order('updated_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (error) {
            console.error('[ThemeContext] Supabase error:', error);
            // Try with minimal columns
            const { data: minimalData } = await supabase
              .from('business_profiles')
              .select('colors, updated_at')
              .order('updated_at', { ascending: false })
              .limit(1)
              .maybeSingle();
            profileData = minimalData;
          } else {
            profileData = data;
          }
        } catch (e) {
          console.error('[ThemeContext] Error fetching business_profiles:', e);
        }

        logDebug('Supabase Profile Data', profileData);

        if (profileData) {
          const parsedColors = parseColorMap(profileData.colors);
          const parsedSettings = {};
          const parsedConfig = {};

          logDebug('Parsed Colors', parsedColors);

          // Primary color fallback
          candidate = candidate ||
            deepFindHex(parsedColors, ['primary', 'primaryColor', 'primary_color']);

          // Invert color fallback
          invertCandidate = invertCandidate ||
            deepFindHex(parsedColors, ['invert', 'inverseColor', 'invertedColor', 'secondary']);

          // Splash logo fallback
          splashCandidate = splashCandidate ||
            deepFindString(parsedColors, ['splash_logo', 'splashLogo', 'splash_screen_logo', 'web_login_image']) ||
            profileData.web_login_image;

          const profileAppConfig: any = {};

          logDebug('Profile AppConfig', profileAppConfig);

          // Get Started Logo - check all possible locations in Supabase
          getStartedCandidate = getStartedCandidate ||
            // Direct app_configuration fields
            profileAppConfig.getStartedLogo ||
            profileAppConfig.get_started_logo ||
            profileAppConfig.getStarted ||
            profileAppConfig.get_started ||
            profileAppConfig.logo ||
            profileAppConfig.appLogo ||
            profileAppConfig.app_logo ||
            // Nested in colors
            deepFindString(parsedColors, ['getStartedLogo', 'get_started_logo', 'getStarted', 'logo', 'appLogo']) ||
            // Nested in settings
            deepFindString(parsedSettings, ['getStartedLogo', 'get_started_logo', 'getStarted', 'logo']) ||
            // Nested in config
            deepFindString(parsedConfig, ['getStartedLogo', 'get_started_logo', 'getStarted', 'logo']);

          // Get Started Background
          getStartedBgCandidate = getStartedBgCandidate ||
            profileAppConfig.getStartedBackground ||
            profileAppConfig.get_started_background ||
            profileAppConfig.backgroundImage ||
            profileAppConfig.background_image ||
            profileAppConfig.background ||
            deepFindString(parsedColors, ['getStartedBackground', 'get_started_background', 'background']) ||
            deepFindString(parsedSettings, ['getStartedBackground', 'background']) ||
            deepFindString(parsedConfig, ['getStartedBackground', 'background']);

          chatBackgroundCandidate = chatBackgroundCandidate ||
            profileAppConfig.chatBackgroundScreenColor ||
            profileAppConfig.chat_background_screen_color ||
            profileAppConfig.chatBackgroundColor ||
            profileAppConfig.chat_background_color ||
            profileAppConfig.chatScreenBackgroundColor ||
            profileAppConfig.chat_screen_background_color ||
            deepFindHex(parsedColors, [
              'chatBackgroundScreenColor',
              'chat_background_screen_color',
              'chatBackgroundColor',
              'chat_background_color',
              'chatScreenBackgroundColor',
              'chat_screen_background_color',
            ]) ||
            deepFindHex(parsedSettings, [
              'chatBackgroundScreenColor',
              'chat_background_screen_color',
              'chatBackgroundColor',
              'chat_background_color',
              'chatScreenBackgroundColor',
              'chat_screen_background_color',
            ]) ||
            deepFindHex(parsedConfig, [
              'chatBackgroundScreenColor',
              'chat_background_screen_color',
              'chatBackgroundColor',
              'chat_background_color',
              'chatScreenBackgroundColor',
              'chat_screen_background_color',
            ]);

          updatedAt = updatedAt || profileData.updated_at;

          logDebug('After Supabase fallback', {
            primary: candidate,
            splash: splashCandidate,
            getStarted: getStartedCandidate,
            getStartedBg: getStartedBgCandidate,
            chatBackground: chatBackgroundCandidate,
          });
        }
      }

      // Also check Supabase Storage for branding assets
      if (!getStartedCandidate) {
        console.log('[ThemeContext] Checking Supabase Storage for logo...');

        // Try to create a signed URL from branding bucket (more reliable than public URL)
        const { data: signedLogoData, error: signedError } = await supabase
          .storage
          .from('branding')
          .createSignedUrl('get-started-logo.png', 60 * 60 * 24); // 24 hours

        if (signedLogoData?.signedUrl) {
          console.log('[ThemeContext] Found logo in branding bucket (signed URL)');
          getStartedCandidate = signedLogoData.signedUrl;
        } else if (signedError) {
          console.log('[ThemeContext] Could not create signed URL for get-started-logo.png:', signedError.message);

          // Try public URL as fallback
          const { data: logoData } = await supabase
            .storage
            .from('branding')
            .getPublicUrl('get-started-logo.png');

          if (logoData?.publicUrl) {
            console.log('[ThemeContext] Using public URL for branding bucket');
            getStartedCandidate = logoData.publicUrl;
          }
        }

        // Try alternative paths if still not found
        if (!getStartedCandidate) {
          const { data: signedLogoData2 } = await supabase
            .storage
            .from('branding')
            .createSignedUrl('logo.png', 60 * 60 * 24);

          if (signedLogoData2?.signedUrl) {
            console.log('[ThemeContext] Found logo.png in branding bucket (signed URL)');
            getStartedCandidate = signedLogoData2.signedUrl;
          } else {
            const { data: logoData2 } = await supabase
              .storage
              .from('branding')
              .getPublicUrl('logo.png');

            if (logoData2?.publicUrl) {
              console.log('[ThemeContext] Using public URL for logo.png');
              getStartedCandidate = logoData2.publicUrl;
            }
          }
        }

        // Check public bucket
        if (!getStartedCandidate) {
          const { data: signedPublicLogo } = await supabase
            .storage
            .from('public')
            .createSignedUrl('get-started-logo.png', 60 * 60 * 24);

          if (signedPublicLogo?.signedUrl) {
            console.log('[ThemeContext] Found logo in public bucket (signed URL)');
            getStartedCandidate = signedPublicLogo.signedUrl;
          } else {
            const { data: publicLogo } = await supabase
              .storage
              .from('public')
              .getPublicUrl('get-started-logo.png');

            if (publicLogo?.publicUrl) {
              console.log('[ThemeContext] Using public URL for public bucket');
              getStartedCandidate = publicLogo.publicUrl;
            }
          }
        }
      }

      const nextPrimary = isHexColor(candidate) ? candidate.trim() : DEFAULT_PRIMARY_COLOR;
      const nextInvert = isHexColor(invertCandidate)
        ? invertCandidate.trim()
        : invertHexColor(nextPrimary);
      const nextChatBackground = isHexColor(chatBackgroundCandidate)
        ? chatBackgroundCandidate.trim()
        : DEFAULT_CHAT_BACKGROUND_COLOR;

      setPrimaryColor(nextPrimary);
      setInvertColor(nextInvert);
      setChatBackgroundColor(nextChatBackground);

      // Handle splash logo
      if (typeof splashCandidate === 'string' && splashCandidate.trim().length > 0) {
        const absoluteUrl = resolveAbsoluteUrl(splashCandidate);
        const finalUrl = absoluteUrl ? withCacheVersion(absoluteUrl, updatedAt) : null;
        console.log('[ThemeContext] Splash Logo URL:', finalUrl);
        setSplashLogoUrl(finalUrl);
      } else {
        setSplashLogoUrl(null);
      }

      // Handle get started logo
      if (typeof getStartedCandidate === 'string' && getStartedCandidate.trim().length > 0) {
        const absoluteUrl = resolveAbsoluteUrl(getStartedCandidate);
        const finalUrl = absoluteUrl ? withCacheVersion(absoluteUrl, updatedAt) : null;
        console.log('[ThemeContext] Get Started Logo URL:', finalUrl);
        setGetStartedLogoUrl(finalUrl);
      } else {
        console.log('[ThemeContext] No Get Started Logo found');
        setGetStartedLogoUrl(null);
      }

      // Handle get started background
      if (typeof getStartedBgCandidate === 'string' && getStartedBgCandidate.trim().length > 0) {
        const absoluteUrl = resolveAbsoluteUrl(getStartedBgCandidate);
        const finalUrl = absoluteUrl ? withCacheVersion(absoluteUrl, updatedAt) : null;
        console.log('[ThemeContext] Get Started Background URL:', finalUrl);
        setGetStartedBackgroundUrl(finalUrl);
      } else {
        setGetStartedBackgroundUrl(null);
      }

      console.log('[ThemeContext] Theme refresh complete');
    } catch (error) {
      console.error('[ThemeContext] Error refreshing theme:', error);
      setPrimaryColor((prev) => prev || DEFAULT_PRIMARY_COLOR);
      setInvertColor((prev) => prev || invertHexColor(DEFAULT_PRIMARY_COLOR));
      setChatBackgroundColor((prev) => prev || DEFAULT_CHAT_BACKGROUND_COLOR);
      setSplashLogoUrl((prev) => prev || null);
      setGetStartedLogoUrl((prev) => prev || null);
      setGetStartedBackgroundUrl((prev) => prev || null);
    } finally {
      setIsThemeLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void refreshTheme();

    // Subscribe to real-time changes
    const subscription = supabase
      .channel('theme_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'business_profiles',
        },
        () => {
          console.log('[ThemeContext] Real-time theme update received');
          void refreshTheme();
        }
      )
      .subscribe();

    // Keep polling as backup
    const interval = setInterval(() => {
      void refreshTheme();
    }, 30 * 1000);

    return () => {
      supabase.removeChannel(subscription);
      clearInterval(interval);
    };
  }, [refreshTheme]);

  const value = React.useMemo(
    () => ({
      primaryColor,
      invertColor,
      chatBackgroundColor,
      splashLogoUrl,
      getStartedLogoUrl,
      getStartedBackgroundUrl,
      isThemeLoading,
      refreshTheme,
    }),
    [chatBackgroundColor, getStartedBackgroundUrl, getStartedLogoUrl, invertColor, isThemeLoading, primaryColor, refreshTheme, splashLogoUrl]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
