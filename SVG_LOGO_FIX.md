# SVG Logo Support Fix

## The Problem

React Native's `<Image>` component **does not support SVG files**. When you upload an SVG logo, the app tries to load it as a regular image and fails with:
```
Error decoding image data
```

## The Solution

Created a new `RemoteImage` component that automatically detects the file type and renders it correctly:
- **SVG files**: Fetches the SVG content and renders using `react-native-svg` (`SvgXml`)
- **PNG/JPEG/WebP files**: Uses the standard React Native `Image` component

## Changes Made

### 1. New Component: `src/components/RemoteImage.tsx`

This component:
- Detects if the URL is an SVG (by checking `.svg` extension or content type)
- For SVGs: Fetches the SVG XML content and renders it using `SvgXml`
- For other images: Uses standard `Image` component
- Provides fallback support when image fails to load

### 2. Updated `LandingScreen.tsx`
- Replaces `Image` with `RemoteImage` for the logo
- Removes the `useValidatedImage` hook (no longer needed)

### 3. Updated `OnboardingScreen.tsx`
- Replaces `Image` with `RemoteImage` for the logo
- Removes the `useValidatedImage` hook (no longer needed)

## How It Works

```tsx
// Before (fails with SVG):
<Image source={{ uri: 'https://.../logo.svg' }} />

// After (works with any format):
<RemoteImage 
  uri={getStartedLogoUrl}
  fallback={<UniteeLogoSvg />}
/>
```

## Supported Formats

| Format | Support | Notes |
|--------|---------|-------|
| PNG | ✅ | Full support |
| JPEG/JPG | ✅ | Full support |
| WebP | ✅ | Full support |
| GIF | ✅ | Full support (static) |
| SVG | ✅ | **NEW** - Now supported via RemoteImage |
| HEIC/HEIF | ❌ | Not supported, convert to PNG |

## For Admins

When uploading a logo in the admin portal:

1. **SVG** (Recommended for logos)
   - Best quality at any size
   - Small file size
   - ✅ Now fully supported!

2. **PNG** (Alternative)
   - Good for complex graphics
   - Supports transparency
   - ✅ Supported

3. **JPEG** (Not recommended for logos)
   - No transparency support
   - Lossy compression
   - ✅ Supported but not ideal

## Testing

After the fix:
1. Upload an SVG logo in your admin portal
2. The app will now correctly display it
3. Check console logs: `[RemoteImage] Detected SVG, fetching content`

## Troubleshooting

If SVG still doesn't load:

1. **Check the SVG content is valid:**
   ```bash
   curl "YOUR_SVG_URL" | head -20
   ```
   Should show XML starting with `<svg`

2. **Ensure CORS is enabled** on your storage bucket for the SVG fetch to work

3. **Check the SVG doesn't have external references** (like external CSS or fonts)

4. **For complex SVGs**, consider converting to PNG if rendering issues occur
