# ✅ Portal Integration Implementation Checklist

Use this checklist to implement the Unitee Portal integration in your app.

---

## 📖 PHASE 1: Understanding (15 mins)

- [ ] Read `PORTAL_INTEGRATION_QUICK_START.md`
- [ ] Review `ARCHITECTURE_DIAGRAM.txt`
- [ ] Understand the 3 core files created:
  - [ ] `api.ts` - REST API client
  - [ ] `DataContext.tsx` - Global state
  - [ ] `useRealtimeUpdates.ts` - Real-time sync

---

## 🔧 PHASE 2: Initial Setup (30 mins)

### Create Environment File
- [ ] Create `.env` file in project root
- [ ] Add: `REACT_APP_PORTAL_URL=https://your-api.com/api`
- [ ] Add: `REACT_APP_WEBSOCKET_URL=wss://your-api.com/ws`

### Verify Files Exist
- [ ] `src/services/api.ts` exists ✓
- [ ] `src/services/DataContext.tsx` exists ✓
- [ ] `src/services/useRealtimeUpdates.ts` exists ✓

### Test API Connection
- [ ] Update URL to your backend
- [ ] Run: `npm start`
- [ ] Check console for errors (should be none yet)

---

## 🏗️ PHASE 3: Wrap App with Provider (15 mins)

### Find Your Root Component
- [ ] Locate: `App.tsx` or main entry file
- [ ] Open the file

### Add DataProvider
- [ ] Import: `import { DataProvider } from './services/DataContext';`
- [ ] Wrap app content:
  ```typescript
  export default function App() {
    return (
      <DataProvider>
        {/* Your navigation and screens */}
      </DataProvider>
    );
  }
  ```
- [ ] Save file
- [ ] Check: App still loads without errors

---

## 📡 PHASE 4: Enable Real-time Updates (Optional but Recommended)

### Add useRealtimeUpdates Hook
- [ ] In root component (same file as DataProvider):
  ```typescript
  import { useRealtimeUpdates } from './services/useRealtimeUpdates';

  export default function App() {
    const { isConnected, error } = useRealtimeUpdates();
    
    return (
      <DataProvider>
        {/* Show connection status if desired */}
        {!isConnected && <ErrorBanner message={error} />}
        {/* Your app */}
      </DataProvider>
    );
  }
  ```
- [ ] Save file
- [ ] Check console for WebSocket connection logs

---

## 🎨 PHASE 5: Implement Features (2-3 hours)

### 5.1 HomeScreen - Display Announcements
- [ ] Open `src/screens/HomeScreen.tsx`
- [ ] Add import: `import { useData } from '../services/DataContext';`
- [ ] Get data: `const { announcements, isLoadingAnnouncements, syncAllData } = useData();`
- [ ] Add useEffect to sync: `useEffect(() => syncAllData(), []);`
- [ ] Map announcements in FlatList:
  ```typescript
  <FlatList
    data={announcements}
    renderItem={({ item }) => (
      <View>
        <Text>{item.title}</Text>
        <Text>{item.content}</Text>
      </View>
    )}
  />
  ```
- [ ] Test: Announcements appear
- [ ] Test: Loading state shows
- [ ] Test: Error state shows (disconnect network)

### 5.2 EventsScreen - Display Events with RSVP
- [ ] Open `src/screens/EventsScreen.tsx`
- [ ] Add useData hook
- [ ] Import apiService: `import apiService from '../services/api';`
- [ ] Display events list
- [ ] Add RSVP button:
  ```typescript
  const handleRSVP = async (eventId, attending) => {
    await apiService.rsvpEvent(eventId, attending);
    syncAllData();
  };
  ```
- [ ] Test: Events display
- [ ] Test: RSVP button works
- [ ] Test: Data refreshes after RSVP

### 5.3 ProfileScreen - Show Notifications
- [ ] Open `src/screens/ProfileScreen.tsx`
- [ ] Add useData hook
- [ ] Get notifications: `const { notifications, unreadNotificationCount } = useData();`
- [ ] Display unread badge:
  ```typescript
  {unreadNotificationCount > 0 && (
    <Badge count={unreadNotificationCount} />
  )}
  ```
- [ ] Add mark as read:
  ```typescript
  const { markNotificationAsRead } = useData();
  
  <TouchableOpacity onPress={() => markNotificationAsRead(notif.id)}>
    <Text>{notif.message}</Text>
  </TouchableOpacity>
  ```
- [ ] Test: Badge shows correct count
- [ ] Test: Marking as read works

### 5.4 ChatScreen - Real-time Messages
- [ ] ChatScreen already has SwiftUI context menu ✓
- [ ] Add data sync: `const { syncAllData } = useData();`
- [ ] Sync on mount: `useEffect(() => syncAllData(), []);`
- [ ] Test: Messages sync in real-time

### 5.5 Calendar/Events View
- [ ] Add useData hook to calendar
- [ ] Filter events by date
- [ ] Show event count in date cells
- [ ] Test: Events display on correct dates

---

## 🔐 PHASE 6: Authentication Integration (30 mins)

### After Login
- [ ] In LoginScreen, after successful login:
  ```typescript
  import apiService from '../services/api';
  
  const handleLogin = async (email, password) => {
    const response = await apiService.login(email, password);
    if (response.success && response.data) {
      const { token } = response.data;
      apiService.setAuthToken(token);
      // Navigate to home
    }
  };
  ```
- [ ] Test: Login sets token
- [ ] Test: Subsequent API calls include auth header

### Logout
- [ ] In ProfileScreen logout:
  ```typescript
  const handleLogout = async () => {
    await apiService.logout();
    apiService.setAuthToken(null);
    // Clear stored token and navigate to login
  };
  ```
- [ ] Test: Logout clears token

---

## 🧪 PHASE 7: Testing (1-2 hours)

### Test Each Feature
- [ ] **Announcements**: Create in portal, see in app within 5 mins
- [ ] **Events**: Create event, see RSVP working
- [ ] **Notifications**: Send notification, see badge update
- [ ] **Real-time**: Check console logs for WebSocket events
- [ ] **Offline**: Disconnect, reconnect, verify sync

### Test Error Cases
- [ ] **Wrong URL**: Verify error messages
- [ ] **No network**: Verify fallback to polling
- [ ] **Expired token**: Verify refresh logic
- [ ] **WebSocket failure**: Verify fallback to polling

### Test Performance
- [ ] **Load time**: App loads within 3 seconds
- [ ] **Smooth scrolling**: No jank in FlatLists
- [ ] **Memory**: No memory leaks with polling
- [ ] **Battery**: Polling doesn't drain battery

---

## 📝 PHASE 8: Documentation (15 mins)

For your team, document:
- [ ] API base URL used
- [ ] WebSocket URL used
- [ ] How to test real-time features
- [ ] Troubleshooting guide (reference SETUP_GUIDE.md)

---

## 🚀 PHASE 9: Backend Integration (Coordination)

Share these with backend team:
- [ ] `BACKEND_WEBSOCKET_EXAMPLE.md`
- [ ] Required endpoints list (from INTEGRATION_SUMMARY.md)
- [ ] WebSocket event types (from BACKEND_WEBSOCKET_EXAMPLE.md)

Backend checklist:
- [ ] All REST endpoints implemented
- [ ] WebSocket server set up
- [ ] CORS configured for your domain
- [ ] JWT token validation working
- [ ] Events emitted on data changes
- [ ] Error handling implemented

---

## 📊 PHASE 10: Deployment Preparation

### Before Submission to App Store
- [ ] Update .env with production API URL
- [ ] Use wss:// for production WebSocket
- [ ] Test with real backend
- [ ] Verify all screens display data
- [ ] Test on real iPhone device
- [ ] Test offline behavior
- [ ] Test with slow network
- [ ] Check push notifications (if implemented)

---

## 🎯 Quick Reference: useData() Hook

```typescript
// Import in any screen
import { useData } from '../services/DataContext';

// Use in component
const {
  // Data
  announcements,
  events,
  chapters,
  notifications,
  unreadNotificationCount,
  
  // Loading states
  isLoadingAnnouncements,
  isLoadingEvents,
  isLoadingChapters,
  isLoadingNotifications,
  
  // Error states
  errorAnnouncements,
  errorEvents,
  errorChapters,
  errorNotifications,
  
  // Methods
  fetchAnnouncements,
  fetchEvents,
  fetchChapters,
  fetchNotifications,
  markNotificationAsRead,
  syncAllData,
} = useData();

// Example: Sync on mount
useEffect(() => {
  syncAllData();
}, [syncAllData]);

// Example: Display data
<FlatList
  data={announcements}
  renderItem={({ item }) => <Text>{item.title}</Text>}
/>
```

---

## 🎯 Quick Reference: Direct API Calls

```typescript
import apiService from '../services/api';

// Announcements
await apiService.getAnnouncements({ limit: 50 });

// Events
await apiService.getEvents({ upcoming: true });
await apiService.rsvpEvent(eventId, true);

// Notifications
await apiService.getNotifications();
await apiService.markNotificationAsRead(notifId);

// Auth
await apiService.setAuthToken(token);
await apiService.logout();
```

---

## ✨ Success Criteria

- ✅ App shows announcements from portal
- ✅ Events display with RSVP functionality
- ✅ Notifications show with unread badge
- ✅ Real-time updates work (WebSocket)
- ✅ Offline behavior works (polling)
- ✅ Auth token persists across screens
- ✅ All errors handled gracefully
- ✅ Performance is smooth

---

## 📞 Troubleshooting Reference

| Problem | Solution |
|---------|----------|
| Data not loading | Check REACT_APP_PORTAL_URL in .env |
| WebSocket connection fails | Check REACT_APP_WEBSOCKET_URL, use wss:// |
| "Cannot GET /api/announcements" | Backend endpoint not implemented |
| Auth errors (401/403) | Call apiService.setAuthToken() after login |
| Data not real-time updating | Check WebSocket events being emitted |
| App crashes on startup | Clear cache: rm -rf node_modules && npm install |
| Slow performance | Check if polling interval is too frequent |

---

## 🎉 Completion

When all phases are complete:
1. ✅ App syncs data from Unitee Portal
2. ✅ Real-time updates work
3. ✅ All screens display portal data
4. ✅ Authentication integrated
5. ✅ Ready for production deployment

**You're done!** 🚀
