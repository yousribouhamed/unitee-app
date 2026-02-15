# Debug Get Started Logo

This guide helps you troubleshoot issues with the dynamic "Get Started Logo" not appearing.

## How It Works

The app fetches the "Get Started Logo" from multiple sources in this order:

1. **Portal API** (`/api/app-config`)
   - Checks `branding.getStartedLogo`
   - Checks `app_configuration.getStartedLogo`
   - Checks various other field names

2. **Supabase Fallback** (`business_profiles` table)
   - Checks `app_configuration.getStartedLogo`
   - Checks `colors` JSON field (parsed)
   - Checks `branding` JSON field (parsed)
   - Checks `settings` and `config` JSON fields

3. **Supabase Storage**
   - Checks `branding/get-started-logo.png`
   - Checks `branding/logo.png`
   - Checks `public/get-started-logo.png`

## Debugging Steps

### 1. Check Console Logs

When the app starts, look for these logs in your console:

```
[ThemeContext] Starting theme refresh...
[ThemeContext] API Response: { "success": true, "hasData": true }
[ThemeContext] API Branding: { ... }
[ThemeContext] Get Started Logo URL: https://...
```

If you see `Get Started Logo URL: null`, the logo wasn't found.

### 2. Verify Portal API Response

Make a request to your portal API:

```bash
curl https://your-portal.com/api/app-config
```

Expected response structure:
```json
{
  "success": true,
  "data": {
    "branding": {
      "primaryColor": "#3F52FF",
      "getStartedLogo": "https://.../logo.png"
    },
    "app_configuration": {
      "getStartedLogo": "https://.../logo.png"
    }
  }
}
```

### 3. Check Supabase Directly

Run this SQL in Supabase SQL Editor:

```sql
SELECT 
  id,
  colors,
  branding,
  app_configuration,
  settings,
  config,
  updated_at
FROM business_profiles
ORDER BY updated_at DESC
LIMIT 1;
```

Look for `getStartedLogo` or `get_started_logo` in any of these fields.

### 4. Check Supabase Storage

Go to Supabase Dashboard > Storage and verify:
- `branding` bucket exists with `get-started-logo.png`
- OR `public` bucket with the logo file
- File is publicly accessible

### 5. Common Issues

#### Issue: API returns 404 or fails
**Fix**: Check `REACT_APP_PORTAL_URL` or `EXPO_PUBLIC_PORTAL_URL` in your `.env` file

#### Issue: Logo URL is relative path
**Fix**: The app automatically resolves relative URLs. Make sure the path is correct.

#### Issue: Logo not in expected field
**Fix**: The app checks many field names. Add your field name to the list in `ThemeContext.tsx`

#### Issue: CORS errors when loading image
**Fix**: Configure CORS on your storage bucket or use a proxy

## Field Names Checked

The app looks for the logo in these fields (in order):

### API Response:
- `branding.getStartedLogo`
- `branding.get_started_logo`
- `branding.getStarted`
- `branding.appLogo`
- `branding.logo`
- `app_configuration.getStartedLogo`
- `app_configuration.logo`
- `payload.getStartedLogo`
- `payload.logo`

### Supabase business_profiles:
- `app_configuration.getStartedLogo`
- `colors.getStartedLogo` (parsed JSON)
- `branding.getStartedLogo` (parsed JSON)
- `settings.getStartedLogo` (parsed JSON)
- `config.getStartedLogo` (parsed JSON)

### Supabase Storage:
- `branding/get-started-logo.png`
- `branding/logo.png`
- `public/get-started-logo.png`

## Quick Fix

If you need to quickly set the logo, upload it to Supabase Storage:

1. Go to Supabase Dashboard > Storage
2. Create a bucket called `branding` (if not exists)
3. Upload your logo as `get-started-logo.png`
4. Make the bucket public
5. The app will automatically find it on next refresh

## Testing

After making changes:

1. Kill and restart the app
2. Check console logs for `[ThemeContext]` messages
3. Look for `Get Started Logo URL:` with a valid URL
4. If URL is valid but image doesn't show, check network tab for image loading errors
