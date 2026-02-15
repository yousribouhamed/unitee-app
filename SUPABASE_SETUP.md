# Supabase Setup Guide - Unite App

## Overview

Your mobile app is now fully integrated with Supabase for real-time data synchronization. This eliminates the need for REST API polling and enables instant updates across devices.

## ✅ What's Been Set Up

### 1. **Dependencies Installed**
```bash
npm install @supabase/supabase-js
```

### 2. **Environment Configuration** (`.env`)
```
EXPO_PUBLIC_SUPABASE_URL=https://peivwxqpbjoekruqjeys.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. **New Services Created**

#### **`src/services/supabase.ts`**
- Initializes Supabase client
- Configures authentication storage with AsyncStorage
- Sets up real-time subscriptions

#### **`src/services/AuthContext.tsx`**
- Manages user authentication state
- Provides: `login()`, `register()`, `logout()`
- Syncs with Supabase Auth automatically
- Usage:
```typescript
const { isSignedIn, user, login, logout } = useAuth();
```

#### **`src/services/SupabaseDataContext.tsx`**
- Manages all data (events, announcements, chapters, notifications)
- **Real-time subscriptions** for instant updates
- RSVP management
- Usage:
```typescript
const { events, announcements, chapters, notifications, rsvpEvent } = useSupabaseData();
```

### 4. **Updated App Structure** (`App.tsx`)
```
GestureHandlerRootView
  └── SafeAreaProvider
      └── LocalizationProvider
          └── AuthProvider (NEW)
              └── SupabaseDataProvider (NEW)
                  └── DataProvider (OLD - legacy)
                      └── Navigation
```

## 🚀 Usage Examples

### Authentication

```typescript
import { useAuth } from '../services/AuthContext';

export function LoginScreen() {
  const { login, isSignedIn, error } = useAuth();

  const handleLogin = async (email: string, password: string) => {
    try {
      await login(email, password);
      // User is now logged in, redirect to home
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  return (
    // Your login UI
  );
}
```

### Fetching Events (With Real-time Updates)

```typescript
import { useSupabaseData } from '../services/SupabaseDataContext';

export function HomeScreen() {
  const { events, isLoadingEvents, errorEvents } = useSupabaseData();

  if (isLoadingEvents) return <Text>Loading events...</Text>;
  if (errorEvents) return <Text>Error: {errorEvents}</Text>;

  return (
    <FlatList
      data={events}
      keyExtractor={(e) => e.id}
      renderItem={({ item }) => <EventCard event={item} />}
    />
  );
  // Events update in real-time as they're created/modified in the portal!
}
```

### RSVP to Event

```typescript
const { rsvpEvent } = useSupabaseData();

const handleRsvp = async (eventId: string) => {
  try {
    await rsvpEvent(eventId, true); // true = attending, false = not attending
    // Local state updates immediately
  } catch (err) {
    console.error('RSVP failed:', err);
  }
};
```

### Accessing Notifications (After Login)

```typescript
const { notifications, unreadNotificationCount, markNotificationAsRead } = useSupabaseData();

// Notifications only load AFTER user is authenticated
// Use unreadNotificationCount for badge
```

## 🔄 Real-time Features

### Automatic Subscriptions
The app automatically subscribes to real-time changes for:
- **Events**: New events, updates, deletions
- **Notifications**: Instant delivery to user inbox

Example: When an admin creates a new event in the portal:
1. Event is saved to Supabase `events` table
2. Real-time webhook triggers
3. App receives notification instantly
4. UI updates without page refresh

### Manual Subscription Control
```typescript
const { subscribeToEvents, subscribeToNotifications } = useSupabaseData();

// Get unsubscribe functions
const unsubscribeEvents = subscribeToEvents();
const unsubscribeNotifications = subscribeToNotifications();

// Clean up when component unmounts
return () => {
  unsubscribeEvents();
  unsubscribeNotifications();
};
```

## 📊 Data Transformations

The app automatically maps Supabase database fields to app interfaces:

### Event Transformation
```
Database (Supabase)        →        App Interface
event_id                   →        id
title                      →        title
description                →        description
event_date                 →        startDate, endDate
location                   →        location
chapter                    →        chapter
signups                    →        attendees
cover_image                →        image
rsvps (related)            →        isAttending
```

### Notification Transformation
```
Database                   →        App
id                         →        id
title                      →        title
message                    →        message
type                       →        type
read                       →        read
created_at                 →        createdAt
related_id                 →        relatedId
```

## 🔐 Authentication Flow

1. **App Launch**
   - AuthProvider checks if user has active session
   - If yes, automatically restores session
   - If no, user sees login screen

2. **Login**
   ```typescript
   await login(email, password);
   // Supabase Auth handles JWT token
   // AsyncStorage persists session
   ```

3. **Automatic Token Refresh**
   - AuthProvider auto-refreshes tokens before expiry
   - No manual token management needed

4. **Logout**
   ```typescript
   await logout();
   // Session cleared
   // Local data cleared
   ```

## ⚡ Performance Optimization

### Polling Intervals
- Events, announcements, chapters: Every 5 minutes
- Notifications: Real-time (no polling)

### Data Caching
- All data is cached in app state
- Real-time subscriptions update cache
- No duplicate requests

### Network Efficiency
- Only authenticated requests count toward quota
- Public data (events, announcements) don't require auth
- Batch operations supported

## 🛠️ Common Tasks

### Add New Data Context
1. Create method in `SupabaseDataContext.tsx`
2. Add to provider value
3. Use with `useSupabaseData()`

### Handle Errors
```typescript
const { errorEvents } = useSupabaseData();

if (errorEvents) {
  // Show error toast/modal
  showErrorMessage(errorEvents);
}
```

### Refresh Data
```typescript
const { fetchEvents } = useSupabaseData();

// Manually refresh
await fetchEvents();
```

### Listen to Auth Changes
```typescript
const { isSignedIn, user } = useAuth();

useEffect(() => {
  if (isSignedIn) {
    // User logged in
  } else {
    // User logged out
  }
}, [isSignedIn]);
```

## 🐛 Troubleshooting

### "useSupabaseData must be used within SupabaseDataProvider"
**Fix**: Ensure App.tsx wraps the navigation with `<SupabaseDataProvider>`

### Events not loading
- Check `.env` has correct Supabase URL and key
- Verify backend server is running on `192.168.1.7:3000`
- Check network connection

### Notifications not appearing
- Notifications only load AFTER user logs in
- Verify RLS policies allow user to read their own notifications
- Check `notifications` table has records for user

### Real-time updates not working
- Verify Supabase real-time enabled in project settings
- Check WebSocket connection in browser DevTools
- Ensure database has `auth.uid()` in RLS policies

## 📚 Supabase Documentation

- [Supabase JS Client](https://supabase.com/docs/reference/javascript/introduction)
- [Realtime Subscriptions](https://supabase.com/docs/guides/realtime/subscribing-to-database-changes)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Authentication](https://supabase.com/docs/guides/auth)

## 🎯 Next Steps

1. **Test in simulator**: Login and verify events appear
2. **Test real-time**: Create event in portal, watch app update
3. **Test RSVP**: RSVP to event, verify local state updates
4. **Test notifications**: Have admin send notification, verify delivery
5. **Test offline**: Go offline, events still visible (cached)
6. **Test notifications after login**: Login and see notifications appear

## ❓ Questions?

Check the implementation in:
- Authentication: `src/services/AuthContext.tsx`
- Data: `src/services/SupabaseDataContext.tsx`
- Client: `src/services/supabase.ts`
