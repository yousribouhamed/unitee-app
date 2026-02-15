# ⚡ Quick Start Guide - Supabase Mobile App

## 🎯 TL;DR - Get started in 5 minutes

### 1. Install Dependencies (Already Done ✓)
```bash
npm install @supabase/supabase-js
```

### 2. Configure Environment (Already Done ✓)
```env
EXPO_PUBLIC_SUPABASE_URL=https://peivwxqpbjoekruqjeys.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

### 3. Use Auth in Components
```typescript
import { useAuth } from '../services/AuthContext';

export function MyComponent() {
  const { user, isSignedIn, login, logout } = useAuth();

  if (!isSignedIn) {
    return <Button onPress={() => login(email, password)}>Login</Button>;
  }

  return <Text>Welcome, {user?.email}</Text>;
}
```

### 4. Use Data in Components
```typescript
import { useSupabaseData } from '../services/SupabaseDataContext';

export function EventList() {
  const { events, isLoadingEvents } = useSupabaseData();

  return (
    <FlatList
      data={events}
      renderItem={({ item }) => <EventCard event={item} />}
      onEndReached={() => /* load more */}
    />
  );
}
```

### 5. Handle Real-Time Updates
```typescript
const { rsvpEvent } = useSupabaseData();

const handleRsvp = async (eventId: string) => {
  await rsvpEvent(eventId, true);
  // Local state updates instantly
  // No manual refresh needed
};
```

---

## 📚 Common Use Cases

### Login User
```typescript
const { login, error } = useAuth();

try {
  await login('user@example.com', 'password');
  // Automatically navigated to home
} catch (err) {
  console.error('Login failed:', err);
}
```

### Register User
```typescript
const { register } = useAuth();

await register('user@example.com', 'password', 'John Doe');
```

### Logout User
```typescript
const { logout } = useAuth();

await logout();
// Returns to login screen
```

### Fetch Events
```typescript
const { events, fetchEvents, isLoadingEvents } = useSupabaseData();

// Auto-fetches on mount
// Or fetch manually:
await fetchEvents({ limit: 20 });
```

### Subscribe to Real-Time Events
```typescript
const { subscribeToEvents } = useSupabaseData();

useEffect(() => {
  const unsubscribe = subscribeToEvents();
  return unsubscribe; // Cleanup on unmount
}, [subscribeToEvents]);
```

### RSVP to Event
```typescript
const { rsvpEvent } = useSupabaseData();

// Attend event
await rsvpEvent(eventId, true);

// Not attending
await rsvpEvent(eventId, false);
```

### Mark Notification as Read
```typescript
const { markNotificationAsRead } = useSupabaseData();

await markNotificationAsRead(notificationId);
```

### Check User Authentication
```typescript
const { isSignedIn, user } = useAuth();

if (!isSignedIn) {
  // Show login screen
  return <LoginScreen />;
}

// User is: user.email, user.id, etc
```

### Access Loading States
```typescript
const {
  isLoadingEvents,
  isLoadingAnnouncements,
  isLoadingChapters,
  isLoadingNotifications,
} = useSupabaseData();
```

### Access Error States
```typescript
const {
  errorEvents,
  errorAnnouncements,
  errorChapters,
  errorNotifications,
} = useSupabaseData();

if (errorEvents) {
  return <ErrorMessage message={errorEvents} />;
}
```

---

## 🚀 Getting Real-Time Updates Working

### Automatic (Recommended)
```typescript
// Just use the hook, subscriptions happen automatically
const { events } = useSupabaseData();

// Events update in real-time as they change in the database
```

### Manual Control
```typescript
const { subscribeToEvents, subscribeToNotifications } = useSupabaseData();

useEffect(() => {
  const unsubEvents = subscribeToEvents();
  const unsubNotif = subscribeToNotifications();

  return () => {
    unsubEvents();
    unsubNotif();
  };
}, [subscribeToEvents, subscribeToNotifications]);
```

---

## 🔐 Security Notes

- ✅ Authentication tokens auto-managed
- ✅ Sessions persisted securely
- ✅ RLS policies enforce data access
- ✅ No secrets in code
- ✅ API keys for client-only operations

### Don't:
- ❌ Store sensitive data in app state
- ❌ Commit .env to git
- ❌ Share Supabase keys publicly
- ❌ Trust client-side validation alone

---

## 🧪 Testing

### Test Login
```typescript
// In login screen
const { login } = useAuth();
await login('test@example.com', 'password');
// Should navigate to home
```

### Test Data Fetch
```typescript
// In home screen
const { events } = useSupabaseData();
console.log('Events:', events);
// Should log array of events
```

### Test Real-Time
1. Open app on simulator
2. In browser, go to portal: http://192.168.1.7:3000
3. Create a new event
4. Watch app - event should appear instantly

---

## 🐛 Quick Debug

### Check if authenticated
```typescript
const { isSignedIn, user } = useAuth();
console.log('Signed in:', isSignedIn, 'User:', user?.email);
```

### Check events
```typescript
const { events } = useSupabaseData();
console.log('Events count:', events.length);
console.log('First event:', events[0]);
```

### Check real-time
```typescript
const { subscribeToEvents } = useSupabaseData();
const unsub = subscribeToEvents();
// Open Supabase dashboard and create event
// Should see console logs of updates
```

---

## 📂 File Structure

```
src/services/
├── supabase.ts                    # Client setup
├── AuthContext.tsx                # Auth management
├── SupabaseDataContext.tsx        # Data management
└── DataContext.tsx                # Legacy (for backward compat)

.env                               # Supabase credentials
App.tsx                            # Providers setup
```

---

## 🔗 Links

- **Supabase Dashboard**: https://app.supabase.com
- **Documentation**: https://supabase.com/docs
- **Your Project**: https://peivwxqpbjoekruqjeys.supabase.co

---

## ✨ What's Next?

1. **Implement UI**: Connect HomeScreen to events data
2. **Add RSVP**: Let users RSVP to events
3. **Show Notifications**: Display user notifications
4. **Add Chat**: Real-time messaging
5. **Push Notifications**: Send notifications even when app closed

---

## 💡 Pro Tips

- Real-time subscriptions start automatically - no manual setup needed
- Use loading states to show spinners while fetching
- Use error states to show error messages
- Combine with `useCallback` to optimize performance
- Use `useEffect` dependencies wisely to prevent re-subscriptions

---

## ❓ FAQ

**Q: Do I need to restart Expo after changing .env?**
A: Yes, run `expo start --clear`

**Q: Will the app work offline?**
A: Yes, data is cached. Changes sync when connection returns.

**Q: How do I force refresh data?**
A: Call `fetchEvents()` from the hook manually

**Q: Can I use this with authentication screens?**
A: Yes, check `isSignedIn` and show login/home accordingly

**Q: How often does real-time sync?**
A: Instant, when you make changes in the database

**Q: What about file uploads?**
A: Use Supabase storage via `supabase.storage`

---

## 🎉 You're Ready!

Start building with:
```typescript
import { useAuth } from '../services/AuthContext';
import { useSupabaseData } from '../services/SupabaseDataContext';
```

For detailed documentation, see:
- `SUPABASE_SETUP.md` - Full feature guide
- `COMPLETE_SETUP_SUMMARY.md` - Architecture overview
- `VERIFICATION_CHECKLIST.md` - Testing checklist

**Happy coding!** 🚀
