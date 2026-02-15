# Logo Image Error Diagnostic Guide

## Error: "Error decoding image data"

This error means the app received data from the URL, but it's not a valid image. The data is likely an HTML error page instead of an image.

## Common Causes & Solutions

### 1. **Signed URL Expired** (Most Common)

When you upload an image to Supabase Storage and copy the URL, it might include a temporary token that expires.

**The Fix:**
The app now automatically strips expired tokens from Supabase Storage URLs. The URL will be converted to a public URL.

**To verify:**
1. Check the console logs for `[ThemeContext] Removing expired token from Supabase Storage URL`
2. If you see this message but it still fails, the bucket might not be public

### 2. **Bucket Not Public**

If the Supabase Storage bucket is not set to public, the public URL won't work.

**The Fix:**
1. Go to Supabase Dashboard > Storage
2. Click on the `branding` or `public` bucket
3. Go to "Policies" tab
4. Add a policy to allow public access:
   - Policy name: `Allow public access`
   - Allowed operation: `SELECT` (read)
   - Target: `public`
   - Policy definition: `true`

### 3. **Wrong URL Format**

The URL stored in the database might not be a direct image URL.

**To check:**
Open the URL in your browser. You should see the image directly. If you see:
- A login page → URL requires authentication
- A 404 page → URL is incorrect
- JSON error → URL is malformed

### 4. **CORS Issues**

The server hosting the image might not allow cross-origin requests from the app.

**The Fix:**
Configure CORS headers on your storage bucket or use a proxy.

## Debugging Steps

### Step 1: Check Console Logs

Look for these messages:
```
[ThemeContext] Starting theme refresh...
[ThemeContext] Get Started Logo URL: https://...
[OnboardingScreen] Raw Get Started Logo URL: https://...
[OnboardingScreen] Validated Logo URL: https://...
[OnboardingScreen] Image load error: Error decoding image data...
[OnboardingScreen] Failed URL: https://...
```

### Step 2: Test the URL

Copy the URL from the logs and:
1. Open it in a browser - should show the image directly
2. Run this curl command:
   ```bash
   curl -I "YOUR_URL_HERE"
   ```
   Should return `Content-Type: image/png` or similar

### Step 3: Check if it's a Supabase URL

If your URL looks like:
```
https://xxxxx.supabase.co/storage/v1/object/sign/...
```
→ It's a **signed URL** (temporary)

If your URL looks like:
```
https://xxxxx.supabase.co/storage/v1/object/public/...
```
→ It's a **public URL** (permanent)

**Signed URLs expire!** The app now automatically converts signed URLs to public URLs by removing the token.

## Quick Solutions

### Solution 1: Use Public URL

Update your database to store the public URL instead of signed URL:

```sql
-- Check current value
SELECT app_configuration FROM business_profiles LIMIT 1;

-- Update to use public URL (replace with your actual URL)
UPDATE business_profiles 
SET app_configuration = jsonb_set(
  COALESCE(app_configuration, '{}'::jsonb),
  '{getStartedLogo}',
  '"https://your-project.supabase.co/storage/v1/object/public/branding/get-started-logo.png"'::jsonb
)
WHERE id = 'your-profile-id';
```

### Solution 2: Make Bucket Public

1. Go to Supabase Dashboard > Storage > branding bucket
2. Click "Policies"
3. Add this policy:
   ```
   CREATE POLICY "Public Access"
   ON storage.objects FOR SELECT
   TO public
   USING (bucket_id = 'branding');
   ```

### Solution 3: Upload to Public Bucket

Upload your logo to the `public` bucket which is usually already public:
```
public/get-started-logo.png
```

## Testing After Fix

1. Clear app cache and restart
2. Check console logs for the URL
3. Verify the URL works in browser
4. The logo should now display

## Still Not Working?

Check if the image format is supported:
- ✅ PNG, JPEG, GIF, WebP - Supported
- ❌ SVG - Use `UniteeLogoSvg` component instead
- ❌ HEIC/HEIF - Not supported, convert to PNG/JPEG

Check if the image file is corrupted:
```bash
curl -o test-image.png "YOUR_URL_HERE"
file test-image.png
```
Should say: `test-image.png: PNG image data, ...`
