# Quick TestFlight Submission - Manual Steps

Since command-line building is hitting some module linking issues, here's the **fastest way** to get your app on TestFlight using Xcode directly:

## Step 1: Open Xcode GUI
```bash
open /Users/mac/Unitee/unite\ app/ios/UniteApp.xcworkspace
```

Wait for it to fully load (5-10 seconds).

## Step 2: Configure Signing (Visual Steps)
1. **Left sidebar**: Click "uniteapp" (the blue folder icon)
2. **Center panel**: Click "uniteapp" under TARGETS
3. **Top tabs**: Click "Signing & Capabilities"
4. **Team dropdown**: Select "Ahoy dmcc - 2J36KMHNM9"
5. **Verify Bundle ID**: Should show `com.yousribouhamed.unite-app`
6. **Check "Automatically manage signing"**

## Step 3: Build & Archive
1. **Top menu bar**: Change from "iPhone Simulator" to **"Generic iOS Device"**
2. **Menu**: Product → Build (wait ~2-3 min)
3. **Menu**: Product → Archive (wait ~1-2 min)
4. When done, **Organizer window opens automatically**

## Step 4: Submit to TestFlight
1. In the **Organizer window**, select your build
2. Click **"Distribute App"**
3. Choose **"TestFlight"**
4. Select your team (**Ahoy dmcc**)
5. Select app (**unite-app**)
6. **Add Your Email** as a beta tester
7. Review and **Submit**

## Step 5: Wait for Apple Review
- Usually 10-30 minutes
- You'll get an email when approved
- Then open TestFlight app on your iPhone

---

## Troubleshooting If You Get Errors

**"Can't find provisioning profile"**
→ Go to Xcode Preferences → Accounts → Download Manual Profiles

**"Build failed with module errors"**
→ In Xcode: Menu → File → Close, then close the whole Xcode
→ Run: `cd /Users/mac/Unitee/unite\ app/ios && rm -rf Pods && pod install`
→ Reopen: `open UniteApp.xcworkspace`

**"Device not registered"**
→ This is OK! We're building for App Store, not device testing
→ Just make sure you selected "Generic iOS Device" (not simulator)

---

## Why This Works

The native iOS project is already generated and ready. Xcode's GUI handles all the complex signing, provisioning, and submission automatically. This is the **official Apple way** and bypasses all CLI issues.

Total time: **~20 minutes from now until your app is on TestFlight**

Let me know once you submit the archive! 🚀
