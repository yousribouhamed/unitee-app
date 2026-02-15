/**
 * Test script to verify Get Started Logo configuration
 * Run with: node test-logo-config.js
 */

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://peivwxqpbjoekruqjeys.supabase.co';
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlaXZ3eHFwYmpvZWtydXFqZXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1OTIxMDQsImV4cCI6MjA4NTE2ODEwNH0.7v9R6VE4DpXt1lLDZoKKbdIAzQTewJ7QAEMMk6it8-8';

const PORTAL_URL = process.env.EXPO_PUBLIC_PORTAL_URL || process.env.REACT_APP_PORTAL_URL || 'https://api.unitee.com';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function parseColorMap(raw) {
  if (!raw) return {};
  if (typeof raw === 'object' && !Array.isArray(raw)) return raw;
  if (typeof raw !== 'string') return {};

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    return {};
  }
  return {};
}

function deepFindString(input, targetKeys, depth = 0) {
  if (depth > 8 || !input || typeof input !== 'object') return null;

  const targetSet = new Set(targetKeys);
  const record = input;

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

async function testPortalAPI() {
  console.log('\n=== Testing Portal API ===');
  console.log('URL:', `${PORTAL_URL}/api/app-config`);

  try {
    const response = await fetch(`${PORTAL_URL}/api/app-config`);
    if (!response.ok) {
      console.log('❌ API returned error:', response.status, response.statusText);
      return null;
    }

    const data = await response.json();
    console.log('✅ API Response received');
    
    const payload = data.data || data;
    const branding = payload.branding || {};
    const appConfig = payload.app_configuration || payload.appConfig || {};

    console.log('\nBranding fields:', Object.keys(branding));
    console.log('AppConfig fields:', Object.keys(appConfig));

    // Check for logo in various locations
    const logoLocations = [
      { source: 'branding.getStartedLogo', value: branding.getStartedLogo },
      { source: 'branding.get_started_logo', value: branding.get_started_logo },
      { source: 'branding.logo', value: branding.logo },
      { source: 'app_configuration.getStartedLogo', value: appConfig.getStartedLogo },
      { source: 'app_configuration.logo', value: appConfig.logo },
      { source: 'payload.getStartedLogo', value: payload.getStartedLogo },
      { source: 'payload.logo', value: payload.logo },
    ];

    let foundLogo = null;
    for (const loc of logoLocations) {
      if (loc.value) {
        console.log(`✅ Found logo in ${loc.source}:`, loc.value);
        foundLogo = loc.value;
      }
    }

    if (!foundLogo) {
      console.log('❌ No logo found in API response');
    }

    return foundLogo;
  } catch (error) {
    console.log('❌ API request failed:', error.message);
    return null;
  }
}

async function testSupabase() {
  console.log('\n=== Testing Supabase ===');
  console.log('URL:', SUPABASE_URL);

  try {
    const { data: profileData, error } = await supabase
      .from('business_profiles')
      .select('colors, branding, web_login_image, updated_at, app_configuration, settings, config')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.log('❌ Supabase error:', error.message);
      return null;
    }

    if (!profileData) {
      console.log('❌ No business_profiles data found');
      return null;
    }

    console.log('✅ Found business_profiles data');
    console.log('Fields available:', Object.keys(profileData));

    // Parse JSON fields
    const parsedColors = parseColorMap(profileData.colors);
    const parsedBranding = parseColorMap(profileData.branding);
    const parsedSettings = parseColorMap(profileData.settings);
    const parsedConfig = parseColorMap(profileData.config);
    const appConfig = profileData.app_configuration || {};

    console.log('\nParsed colors keys:', Object.keys(parsedColors));
    console.log('Parsed branding keys:', Object.keys(parsedBranding));
    console.log('AppConfig keys:', Object.keys(appConfig));

    // Check for logo
    const logoLocations = [
      { source: 'app_configuration.getStartedLogo', value: appConfig.getStartedLogo },
      { source: 'app_configuration.get_started_logo', value: appConfig.get_started_logo },
      { source: 'app_configuration.logo', value: appConfig.logo },
      { source: 'colors (parsed).getStartedLogo', value: deepFindString(parsedColors, ['getStartedLogo', 'get_started_logo', 'logo']) },
      { source: 'branding (parsed).getStartedLogo', value: deepFindString(parsedBranding, ['getStartedLogo', 'get_started_logo', 'logo']) },
      { source: 'settings (parsed).getStartedLogo', value: deepFindString(parsedSettings, ['getStartedLogo', 'logo']) },
      { source: 'config (parsed).getStartedLogo', value: deepFindString(parsedConfig, ['getStartedLogo', 'logo']) },
    ];

    let foundLogo = null;
    for (const loc of logoLocations) {
      if (loc.value) {
        console.log(`✅ Found logo in ${loc.source}:`, loc.value);
        foundLogo = loc.value;
      }
    }

    if (!foundLogo) {
      console.log('❌ No logo found in Supabase business_profiles');
    }

    return foundLogo;
  } catch (error) {
    console.log('❌ Supabase request failed:', error.message);
    return null;
  }
}

async function testSupabaseStorage() {
  console.log('\n=== Testing Supabase Storage ===');

  const paths = [
    { bucket: 'branding', path: 'get-started-logo.png' },
    { bucket: 'branding', path: 'logo.png' },
    { bucket: 'public', path: 'get-started-logo.png' },
  ];

  for (const { bucket, path } of paths) {
    try {
      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      if (data?.publicUrl) {
        console.log(`✅ ${bucket}/${path}:`, data.publicUrl);
        
        // Try to fetch to verify it exists
        try {
          const response = await fetch(data.publicUrl, { method: 'HEAD' });
          if (response.ok) {
            console.log(`   ✅ File exists and is accessible`);
          } else {
            console.log(`   ⚠️ File returned status:`, response.status);
          }
        } catch (e) {
          console.log(`   ⚠️ Could not verify file (CORS or network issue)`);
        }
      }
    } catch (error) {
      console.log(`❌ ${bucket}/${path}:`, error.message);
    }
  }
}

async function main() {
  console.log('========================================');
  console.log('Get Started Logo Configuration Test');
  console.log('========================================');

  const portalLogo = await testPortalAPI();
  const supabaseLogo = await testSupabase();
  await testSupabaseStorage();

  console.log('\n========================================');
  console.log('SUMMARY');
  console.log('========================================');
  
  if (portalLogo) {
    console.log('✅ Logo found in Portal API:', portalLogo);
  } else {
    console.log('❌ Logo NOT found in Portal API');
  }

  if (supabaseLogo) {
    console.log('✅ Logo found in Supabase:', supabaseLogo);
  } else {
    console.log('❌ Logo NOT found in Supabase');
  }

  if (!portalLogo && !supabaseLogo) {
    console.log('\n⚠️  No logo configuration found!');
    console.log('   The app will show the default Unitee Social logo.');
    console.log('\n   To fix this, either:');
    console.log('   1. Update your Portal API to return branding.getStartedLogo');
    console.log('   2. Add getStartedLogo to business_profiles.app_configuration');
    console.log('   3. Upload logo to Supabase Storage: branding/get-started-logo.png');
  }

  console.log('\n========================================');
}

main().catch(console.error);
