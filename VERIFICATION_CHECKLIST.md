# ✅ Verification Checklist - Supabase Integration

Run through this checklist to verify everything is working correctly.

## 📋 Pre-Launch Checks

### Environment Setup
- [ ] `.env` file contains `EXPO_PUBLIC_SUPABASE_URL`
- [ ] `.env` file contains `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Both values are correct (not empty or truncated)

### Dependencies
- [ ] `@supabase/supabase-js` installed (`npm ls @supabase/supabase-js`)
- [ ] No TypeScript errors in IDE
- [ ] No build errors when running `npm start`

### App Structure
- [ ] `src/services/supabase.ts` exists
- [ ] `src/services/AuthContext.tsx` exists
- [ ] `src/services/SupabaseDataContext.tsx` exists
- [ ] `App.tsx` has `AuthProvider` wrapper
- [ ] `App.tsx` has `SupabaseDataProvider` wrapper

### Network
- [ ] Machine and simulator on same network (192.168.1.x)
- [ ] Backend server running on `192.168.1.7:3000`
- [ ] Can ping backend: `curl http://192.168.1.7:3000/api/events`

---

## 🧪 Functional Tests

### Test 1: App Launches
```
Steps:
1. Kill Expo: pkill -f "expo start"
2. Start fresh: expo start --clear
3. Open simulator

Expected: App loads without crashing
```
- [ ] App loads successfully
- [ ] No TypeScript errors in console
- [ ] No network errors in console

### Test 2: Authentication Flow
```
Steps:
1. Open app in simulator
2. If already logged in, log out first
3. Attempt login with valid credentials:
   - Email: test@example.com
   - Password: (ask your user)

Expected: User logs in successfully
```
- [ ] Login form visible
- [ ] Can enter email and password
- [ ] No "unauthorized" errors
- [ ] After login, navigates to home screen
- [ ] User info visible in state

### Test 3: Data Loading (Public Data)
```
Steps:
1. After logging in, navigate to HomeScreen
2. Events should load automatically

Expected: Events appear without manual refresh
```
- [ ] Events list visible
- [ ] Loading spinner showed briefly
- [ ] At least one event displayed
- [ ] Event shows: title, chapter, date, location
- [ ] No loading errors in console

### Test 4: Real-Time Event Creation
```
Steps:
1. Keep mobile app open on HomeScreen
2. In portal, create a new event
3. Watch mobile app

Expected: New event appears instantly
```
- [ ] New event appears in app list
- [ ] No manual refresh needed
- [ ] Event data is correct
- [ ] Console shows real-time subscription update

### Test 5: RSVP Functionality
```
Steps:
1. Find an event in the app
2. Tap RSVP button (if exists)
3. Confirm RSVP

Expected: RSVP recorded
```
- [ ] RSVP button clickable
- [ ] No errors on submit
- [ ] Attendee count increases
- [ ] Change persists after refresh

### Test 6: Authentication Persistence
```
Steps:
1. Log in to app
2. Force close app (swipe up in simulator)
3. Reopen app

Expected: Still logged in, no re-authentication
```
- [ ] App opens to home screen (not login)
- [ ] User data preserved
- [ ] No "unauthorized" errors

### Test 7: Notification Reception (If Applicable)
```
Steps:
1. Log in as user
2. Have admin send notification
3. Watch for notification in app

Expected: Notification appears instantly
```
- [ ] Notification appears in app
- [ ] Shows correct title and message
- [ ] Unread badge count increases
- [ ] No errors in console

### Test 8: Error Handling
```
Steps:
1. Kill backend server
2. Try to load events in app
3. Verify error message displays

Expected: Graceful error handling
```
- [ ] Error message shown (not blank)
- [ ] Error message is readable
- [ ] No console crashes
- [ ] Can still use app (try retry button)

### Test 9: Session Restoration
```
Steps:
1. Login to app
2. Kill Expo process: pkill -f "expo start"
3. Restart Expo: expo start
4. Reload app in simulator

Expected: Session preserved
```
- [ ] App opens to home (not login)
- [ ] Can see user profile
- [ ] Can see user's data

### Test 10: Logout
```
Steps:
1. Logged in with user
2. Navigate to settings/logout
3. Tap logout

Expected: Returns to login screen
```
- [ ] Returns to login screen
- [ ] Session cleared
- [ ] Cannot access protected pages
- [ ] Must re-login to continue

---

## 🐛 Common Issues & Fixes

### Issue: "Cannot find module '@supabase/supabase-js'"
```
Fix:
npm install @supabase/supabase-js
npm start
```

### Issue: "useSupabaseData must be used within SupabaseDataProvider"
```
Fix:
Verify App.tsx has:
<AuthProvider>
  <SupabaseDataProvider>
    ...
  </SupabaseDataProvider>
</AuthProvider>
```

### Issue: Events not loading
```
Fix:
1. Check .env file has Supabase URL and key
2. Verify backend is running: curl http://192.168.1.7:3000/api/events
3. Check network: ping 192.168.1.7
4. Check Supabase project is active
```

### Issue: "Network request failed"
```
Fix:
1. Verify IP address: ipconfig getifaddr en0
2. Update .env REACT_APP_PORTAL_URL with correct IP
3. Verify backend listening: lsof -i :3000
4. Restart both backend and Expo
```

### Issue: Real-time updates not working
```
Fix:
1. Check Supabase real-time enabled in project settings
2. Verify WebSocket connection: chrome://net-internals (DevTools)
3. Check console for subscription errors
4. Manually call fetchEvents() as fallback
```

### Issue: "Unauthorized" on notifications
```
Fix:
This is expected if user not logged in.
Notifications only load AFTER authentication.
Verify user is logged in before checking notifications.
```

---

## 📊 Performance Benchmarks

### Expected Performance
| Operation | Time | Notes |
|-----------|------|-------|
| App launch | < 3s | Includes session restore |
| Events load | < 1s | First load, cached after |
| Real-time update | < 500ms | From portal to app display |
| RSVP submission | < 2s | Includes DB write |
| Event search | < 500ms | Local filtering |

### Acceptable Ranges
- Real-time subscription latency: < 1000ms
- Database query time: < 500ms
- Local state update: < 100ms

---

## 🔍 Debug Commands

### Check Supabase Connection
```typescript
// In browser console or app debug screen
import { supabase } from './services/supabase';

supabase.auth.getSession().then(console.log);
```

### Monitor Real-Time Subscriptions
```typescript
// Add to useEffect in component
useEffect(() => {
  console.log('[RT] Subscribing to events');
  const unsub = subscribeToEvents();
  return () => {
    console.log('[RT] Unsubscribing from events');
    unsub();
  };
}, [subscribeToEvents]);
```

### Test Data Fetch
```typescript
// In component
useEffect(() => {
  console.log('[DATA] Events:', events);
  console.log('[DATA] Loading:', isLoadingEvents);
  console.log('[DATA] Error:', errorEvents);
}, [events, isLoadingEvents, errorEvents]);
```

### Check Auth State
```typescript
// In component
useEffect(() => {
  console.log('[AUTH] Signed in:', isSignedIn);
  console.log('[AUTH] User:', user?.email);
}, [isSignedIn, user]);
```

---

## ✅ Sign-Off

Once all tests pass:

- [ ] All 10 functional tests completed
- [ ] No critical errors in console
- [ ] Real-time updates working
- [ ] Authentication working
- [ ] Data persisting correctly
- [ ] Performance acceptable
- [ ] Error handling graceful

**Status**: Ready for production ✅

---

## 📞 Need Help?

Check these files in order:
1. `COMPLETE_SETUP_SUMMARY.md` - Architecture overview
2. `SUPABASE_SETUP.md` - Usage guide
3. `src/services/AuthContext.tsx` - Auth implementation
4. `src/services/SupabaseDataContext.tsx` - Data implementation
5. Supabase docs: https://supabase.com/docs

