# Building and Submitting to TestFlight - Complete Guide

Since EAS Build requires interactive prompts that aren't accessible in this environment, here's how to build and submit to TestFlight directly using your local setup:

## Option 1: Build Using Expo CLI + Xcode (Recommended for First Time)

### Step 1: Generate Native iOS Project
```bash
cd /Users/mac/Unitee/unite\ app
npx expo prebuild --platform ios --clean
```

This creates an iOS project with all native dependencies properly configured.

### Step 2: Open in Xcode
```bash
open ios/UniteApp.xcworkspace
```

**Important:** Always open `.xcworkspace` NOT `.xcodeproj`

### Step 3: Configure Signing
1. Select the **"unite-app"** project in Xcode
2. Go to **Signing & Capabilities** tab
3. For "Unite App" target:
   - Select your team (your Apple Developer Account)
   - Bundle Identifier: `com.yousribouhamed.unite-app` (already set)
   - Check "Automatically manage signing"

### Step 4: Build for Archive
1. Select **Generic iOS Device** (not simulator)
2. Go to **Product** → **Build**
3. Once build completes: **Product** → **Archive**
4. Wait for archive to complete

### Step 5: Submit to TestFlight
1. When archive completes, **Organizer** window opens automatically
2. Select your archive
3. Click **Distribute App**
4. Select **TestFlight**
5. Follow the prompts:
   - Choose your team
   - Select the app (unite-app)
   - Add TestFlight beta testers (your email, etc.)
6. Submit for review

### Step 6: TestFlight Beta Review
- Apple reviews your build (usually 10-30 minutes)
- Once approved, you'll get notified
- Open TestFlight app on your iPhone
- Install the beta version
- Start testing!

---

## Option 2: Build Using EAS (If You Have More Time)

When EAS prompts ask "Configure this project?" - answer **YES** to link it to your account.

The prompt should appear in a browser window or in the terminal with clear instructions.

---

## Post-Build Testing Checklist

Once the app is on your iPhone via TestFlight:

✅ Launch the app
✅ Test Supabase authentication (login)
✅ Test real-time events sync from database
✅ Test GetStarted background image display
✅ Test message sending/receiving (if applicable)
✅ Test any other critical features

---

## Version Management

Current version: `1.0.1`

To increment for next builds, update in `app.json`:
```json
"version": "1.0.2"
```

---

## Common Issues

### "Cannot find provisioning profile"
- Check Xcode settings for correct team
- Update provisioning profile: Xcode → Preferences → Accounts → Download Manual Profiles

### Archive fails with "Build Failed"
- Check that you selected "Generic iOS Device" (not simulator)
- Run `npm install` to ensure all dependencies are installed
- Try `npx expo prebuild --platform ios --clean` again

### TestFlight submission rejected
- Check app icon (1024x1024 required)
- Ensure privacy policy URL is provided (if using network features)
- Check build number is incremented

---

## Next Steps

1. Complete the steps above to get your first TestFlight build
2. Install on your iPhone and test thoroughly
3. Document any bugs or improvements needed
4. Come back to fix issues or add features
5. Build version 1.0.2, 1.0.3, etc. for subsequent releases

Good luck with TestFlight! 🚀
