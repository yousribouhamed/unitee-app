# 🧪 Integration Test Guide - Supabase Setup

This guide helps you test that the Supabase integration is working correctly.

## Prerequisites

- App running on Expo (port 8081)
- Backend running on 192.168.1.7:3000
- Supabase project active
- Test account in your Supabase auth

## Test 1: App Boots Without Errors

### Steps:
1. App should load with no crashes
2. Check Expo console for TypeScript errors related to Supabase

### Expected Result:
```
✓ App loads successfully
✓ No "cannot find module" errors
✓ No "useAuth must be used within AuthProvider" errors
✓ Navigation visible
```

### Troubleshooting:
If you see "Missing Supabase environment variables":
- Check `.env` file has `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- Restart Expo: `expo start --clear`

---

## Test 2: Authentication Flow

### Test 2a: Session Detection
```typescript
// In any component:
import { useAuth } from '../services/AuthContext';

export function TestComponent() {
  const { user, isSignedIn } = useAuth();

  return (
    <Text>{isSignedIn ? `Logged in as: ${user?.email}` : 'Not signed in'}</Text>
  );
}
```

**Steps:**
1. Add TestComponent to HomeScreen
2. Initially should show "Not signed in"
3. After login, should show "Logged in as: {email}"

**Expected Result:**
```
✓ useAuth hook works
✓ Auth state properly initialized
✓ User email displayed correctly
```

---

## Test 2b: Login Test

### Steps:
1. Find login screen in app
2. Enter valid Supabase credentials:
   - Email: (from your Supabase project)
   - Password: (from your Supabase project)
3. Tap login
4. Observe Expo console

### Expected Result:
```
✓ Login succeeds without errors
✓ No 401/unauthorized errors
✓ Session created in AsyncStorage
✓ User state updated in AuthProvider
✓ Navigation changes to authenticated state
```

### Check in Console:
```
[AUTH] Session created: user_id=xxx
[AUTH] Token: eyJhbGc...
```

---

## Test 3: Data Loading

### Test 3a: Events Load
```typescript
import { useSupabaseData } from '../services/SupabaseDataContext';

export function TestComponent() {
  const { events, isLoadingEvents, errorEvents } = useSupabaseData();

  if (isLoadingEvents) return <Text>Loading...</Text>;
  if (errorEvents) return <Text>Error: {errorEvents}</Text>;

  return (
    <FlatList
      data={events}
      renderItem={({ item }) => <Text>{item.title}</Text>}
    />
  );
}
```

**Steps:**
1. Add TestComponent to HomeScreen
2. Events should load automatically
3. Check console for real-time subscription

**Expected Result:**
```
✓ Events load within 2 seconds
✓ At least one event displayed
✓ No loading errors
✓ Events formatted correctly (title, date, location visible)
```

### Check in Console:
```
[RT] Subscribing to events
[DATA] Events: [{id: "xxx", title: "Event Name", ...}]
[DATA] Loading: false
```

---

## Test 3b: Real-Time Event Creation

### Steps:
1. Keep app open on HomeScreen
2. In browser, go to portal: http://192.168.1.7:3000
3. Create a new event with these details:
   - Title: "Real-Time Test Event"
   - Date: Tomorrow
   - Chapter: Any chapter
4. Don't refresh app - just watch
5. Check if new event appears in app within 2 seconds

**Expected Result:**
```
✓ New event appears in app list
✓ Title matches exactly
✓ No manual refresh needed
✓ Console shows subscription update
```

### Check in Console:
```
[RT] Received event update: INSERT
[DATA] Events: [..., {id: "new-id", title: "Real-Time Test Event", ...}]
```

---

## Test 4: Authentication Persistence

### Steps:
1. Log in to the app
2. Force close the app (swipe up in simulator)
3. Reopen app

**Expected Result:**
```
✓ App opens to authenticated state
✓ User session restored from AsyncStorage
✓ No re-login required
✓ Can immediately access data
```

### Check in Console:
```
[AUTH] Session restored: user_id=xxx
[DATA] Events loaded from cache
```

---

## Test 5: Logout

### Steps:
1. Logged into app with user
2. Find logout option (if implemented)
3. Tap logout
4. Observe app state

**Expected Result:**
```
✓ Session cleared
✓ User state reset to null
✓ Navigation returns to login screen
✓ Cannot access protected pages
```

---

## Test 6: Real-Time Notifications (Optional)

### Steps:
1. User logged in
2. Admin sends notification via portal
3. Watch app for notification

**Expected Result:**
```
✓ Notification appears in app
✓ Unread count increases
✓ Shows correct title and message
✓ Can mark as read
```

---

## Test 7: RSVP (Optional)

### Steps:
1. View an event
2. If RSVP button exists, tap it
3. Check local state and database

**Expected Result:**
```
✓ RSVP recorded
✓ Attendee count increases
✓ Change persists after refresh
✓ Can toggle RSVP on/off
```

---

## Debug Commands

### Check Supabase Client Connection
```typescript
// In browser console or component:
import { supabase } from '../services/supabase';

// Get current session
const { data } = await supabase.auth.getSession();
console.log('Current session:', data);

// Get user
const { data: { user } } = await supabase.auth.getUser();
console.log('Current user:', user);

// Test database connection
const { data, error } = await supabase.from('events').select('count');
console.log('Events count:', data, 'Error:', error);
```

### Monitor Real-Time Subscriptions
```typescript
// Add to component useEffect:
useEffect(() => {
  console.log('[RT] Subscribing to events');
  const unsub = subscribeToEvents();

  return () => {
    console.log('[RT] Unsubscribing from events');
    unsub();
  };
}, [subscribeToEvents]);
```

### Check Environment Variables
```typescript
import Constants from 'expo-constants';

console.log('EXPO_PUBLIC_SUPABASE_URL:',
  process.env.EXPO_PUBLIC_SUPABASE_URL);
console.log('EXPO_PUBLIC_SUPABASE_ANON_KEY:',
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20) + '...');
```

---

## Common Issues and Fixes

### Issue: "Missing Supabase environment variables"
**Cause:** .env file missing or incomplete
**Fix:**
```bash
# Verify .env has:
cat .env
# Should show EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY

# Restart Expo:
expo start --clear
```

### Issue: "Network request failed" on event load
**Cause:** Supabase not reachable
**Fix:**
```bash
# Verify Supabase is accessible:
curl -H "Authorization: Bearer YOUR_KEY" \
  https://peivwxqpbjoekruqjeys.supabase.co/rest/v1/events

# Check your Supabase project is active in dashboard
```

### Issue: Events not loading after login
**Cause:** RLS policies blocking queries
**Fix:**
1. Go to Supabase dashboard
2. Check RLS policies on `events` table
3. Ensure `SELECT` policy exists for authenticated users

### Issue: Real-time updates not working
**Cause:** Real-time not enabled or WebSocket blocked
**Fix:**
1. Supabase dashboard → Replication → Enable real-time
2. Check browser DevTools → Network → WebSocket connections
3. Verify no firewall blocking port 443 (WebSocket)

### Issue: Session not persisting
**Cause:** AsyncStorage not working
**Fix:**
1. Check that `@react-native-async-storage/async-storage` is installed
2. Verify app has permission to access device storage
3. Try clearing app cache: `expo start --clear`

---

## Performance Benchmarks

| Operation | Target | Acceptable |
|-----------|--------|-----------|
| App launch | < 3s | < 5s |
| Login | < 2s | < 3s |
| Events load | < 1s | < 2s |
| Real-time update | < 500ms | < 1000ms |
| RSVP submit | < 2s | < 3s |

---

## Sign-Off Checklist

After running all tests:

- [ ] Test 1: App boots without errors
- [ ] Test 2a: useAuth hook works
- [ ] Test 2b: Login succeeds
- [ ] Test 3a: Events load
- [ ] Test 3b: Real-time events appear
- [ ] Test 4: Session persists
- [ ] Test 5: Logout works
- [ ] Test 6: Notifications appear (if implemented)
- [ ] Test 7: RSVP works (if implemented)

**Status**: ✅ All tests passing

---

## Next Steps

1. **Hook up UI Components**
   - Connect HomeScreen to display events
   - Add RSVP buttons
   - Show notifications

2. **Error Handling**
   - Add error boundaries
   - Show user-friendly error messages
   - Implement retry logic

3. **Optimization**
   - Profile performance
   - Optimize database queries
   - Reduce unnecessary re-renders

4. **Production Ready**
   - Security audit
   - Load testing
   - User acceptance testing

