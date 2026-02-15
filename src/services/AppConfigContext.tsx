/**
 * App Config Context - Manages dynamic app configuration
 * Fetches and syncs branding, images, and settings from the portal
 */

import React, { createContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { supabase } from './supabase';
import apiService from './api';

export interface AppConfig {
  branding: {
    primaryColor: string;
    invertColor: string;
    splashLogo: string | null;
    splash_screen_logo: string | null;
    splashScreenLogo: string | null;
  };
  getstartedBackgroundImage: string | null;
  updatedAt: string | null;
}

interface AppConfigContextType {
  config: AppConfig | null;
  isLoading: boolean;
  error: string | null;
  fetchConfig: () => Promise<void>;
  subscribeToConfigChanges: () => () => void;
}

const AppConfigContext = createContext<AppConfigContextType | undefined>(undefined);

interface AppConfigProviderProps {
  children: ReactNode;
}

// Fallback: Fetch config directly from Supabase
async function fetchConfigFromSupabase(): Promise<AppConfig | null> {
  try {
    // Try with minimal columns first (branding column might not exist)
    const { data, error } = await supabase
      .from('business_profiles')
      .select('colors, updated_at')
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) {
      console.warn('[AppConfig] Supabase fallback failed:', error?.message);
      return null;
    }

    // Parse colors/config from various possible column names
    const colors = data.colors || {};
    const appConfig: any = {};

    return {
      branding: {
        primaryColor: colors.primary || colors.primaryColor || colors.primary_color || appConfig.primaryColor || '#F97A83',
        invertColor: colors.invert || colors.invertColor || colors.invert_color || appConfig.invertColor || '#1A1A1A',
        splashLogo: appConfig.splashLogo || appConfig.splash_screen_logo || null,
        splash_screen_logo: appConfig.splash_screen_logo || null,
        splashScreenLogo: appConfig.splashScreenLogo || appConfig.splash_screen_logo || null,
      },
      getstartedBackgroundImage: appConfig.getstartedBackgroundImage || appConfig.getstarted_background_image || null,
      updatedAt: data.updated_at || null,
    };
  } catch (err) {
    console.warn('[AppConfig] Supabase fallback error:', err);
    return null;
  }
}

export function AppConfigProvider({ children }: AppConfigProviderProps) {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch app configuration from backend
  const fetchConfig = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Use apiService which has proper URL handling with fallbacks
      const response = await apiService.getAppConfig();

      if (response.success && response.data) {
        const data = response.data;
        setConfig({
          branding: {
            primaryColor: data.branding?.primaryColor || data.branding?.primary_color || '#F97A83',
            invertColor: data.branding?.invertColor || data.branding?.invert_color || '#1A1A1A',
            splashLogo: data.branding?.splashLogo || data.branding?.splash_screen_logo || null,
            splash_screen_logo: data.branding?.splash_screen_logo || null,
            splashScreenLogo: data.branding?.splashScreenLogo || data.branding?.splash_screen_logo || null,
          },
          getstartedBackgroundImage: data.getstartedBackgroundImage || data.getstarted_background_image || null,
          updatedAt: data.updatedAt || data.updated_at || null,
        });
      } else {
        // Try Supabase fallback
        console.log('[AppConfig] API failed, trying Supabase fallback...');
        const fallbackConfig = await fetchConfigFromSupabase();
        if (fallbackConfig) {
          setConfig(fallbackConfig);
        } else {
          throw new Error(response.error || 'Failed to fetch app config');
        }
      }
    } catch (err) {
      console.warn('[AppConfig] API Fetch error (switching to fallback):', err);

      // Try Supabase fallback on error
      const fallbackConfig = await fetchConfigFromSupabase();
      if (fallbackConfig) {
        setConfig(fallbackConfig);
        setError(null); // Clear error since we have fallback data
      } else {
        // Set default config as last resort
        setConfig({
          branding: {
            primaryColor: '#F97A83',
            invertColor: '#1A1A1A',
            splashLogo: null,
            splash_screen_logo: null,
            splashScreenLogo: null,
          },
          getstartedBackgroundImage: null,
          updatedAt: null,
        });
        setError(null); // Don't show error, use defaults
      }
    } finally {
      setIsLoading(false);
    }
  }, [])

  // Subscribe to real-time configuration changes from Supabase
  const subscribeToConfigChanges = useCallback(() => {
    const subscription = supabase
      .channel('business_profiles_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'business_profiles',
        },
        async (payload) => {
          console.log('[AppConfig] Configuration updated, refreshing...');
          // Refresh config when business profile is updated
          await fetchConfig();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [fetchConfig]);

  // Fetch config on mount
  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  // Subscribe to real-time changes
  useEffect(() => {
    const unsubscribe = subscribeToConfigChanges();
    return unsubscribe;
  }, [subscribeToConfigChanges]);

  const value: AppConfigContextType = {
    config,
    isLoading,
    error,
    fetchConfig,
    subscribeToConfigChanges,
  };

  return (
    <AppConfigContext.Provider value={value}>{children}</AppConfigContext.Provider>
  );
}

export function useAppConfig(): AppConfigContextType {
  const context = React.useContext(AppConfigContext);
  if (!context) {
    throw new Error('useAppConfig must be used within an AppConfigProvider');
  }
  return context;
}
