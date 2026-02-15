# 🚀 Unitee Portal Integration - Quick Start

Link your Unitee Portal with the app so announcements, events, and data automatically sync.

---

## 📦 What's Been Created

I've created a complete portal integration system:

```
/src/services/
├── api.ts                      # REST API client
├── DataContext.tsx             # Global state management
├── useRealtimeUpdates.ts       # Real-time sync hook
├── SETUP_GUIDE.md              # Detailed setup instructions
└── INTEGRATION_EXAMPLES.md     # Code examples
```

---

## ⚡ 5-Minute Setup

### Step 1: Configure Backend URL

Create `.env` in project root:
```
REACT_APP_PORTAL_URL=https://your-portal-api.com/api
REACT_APP_WEBSOCKET_URL=wss://your-portal-api.com/ws
```

### Step 2: Wrap App with DataProvider

In your root navigation file (`App.tsx` or main entry):

```typescript
import { DataProvider } from './services/DataContext';

export default function App() {
  return (
    <DataProvider>
      {/* Your navigation/screens here */}
    </DataProvider>
  );
}
```

### Step 3: Use Data in Screens

```typescript
import { useData } from '../services/DataContext';

export default function HomeScreen() {
  const { announcements, events, syncAllData } = useData();

  useEffect(() => {
    syncAllData();
  }, []);

  return (
    // Display announcements and events
  );
}
```

---

## 🔄 How It Works

### Data Flow:

```
Portal Admin Creates Announcement
            ↓
Backend saves to database
            ↓
Sends WebSocket event to app
            ↓
App receives event via useRealtimeUpdates
            ↓
App calls syncAllData()
            ↓
API Service fetches /api/announcements
            ↓
DataContext updates announcements state
            ↓
Components re-render with new data ✅
```

### Auto-Sync Behavior:

- **On App Launch**: Syncs all data from portal
- **Every 5 minutes**: Polls for updates
- **Real-time**: WebSocket events trigger instant updates
- **Fallback**: If WebSocket fails, switches to 30-second polling

---

## 📋 API Endpoints Needed

Your backend must have these endpoints:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/announcements` | GET | List announcements |
| `/api/events` | GET | List events |
| `/api/chapters` | GET | List chapters |
| `/api/user/notifications` | GET | Get notifications |
| `/api/chats` | GET | List chats |
| `/api/events/:id/rsvp` | POST | RSVP to event |
| `/api/user/notifications/:id/read` | POST | Mark as read |

See `SETUP_GUIDE.md` for complete endpoint list.

---

## 🎯 Features Included

✅ **REST API Client**
- Automatic error handling
- Auth token management
- Request timeout

✅ **Global State Management**
- Announcements
- Events
- Chapters
- Notifications
- User data

✅ **Real-time Sync**
- WebSocket for live updates
- Automatic polling fallback
- Reconnect logic

✅ **Lazy Loading**
- Only fetches when needed
- Loading states for UI
- Error handling

---

## 💻 Code Examples

### Display Announcements:
```typescript
const { announcements, isLoadingAnnouncements } = useData();

if (isLoadingAnnouncements) return <ActivityIndicator />;

return (
  <FlatList
    data={announcements}
    renderItem={({ item }) => <Text>{item.title}</Text>}
  />
);
```

### RSVP to Event:
```typescript
import apiService from '../services/api';

const handleRSVP = async (eventId) => {
  const response = await apiService.rsvpEvent(eventId, true);
  if (response.success) {
    syncAllData(); // Refresh data
  }
};
```

### Mark Notification as Read:
```typescript
const { markNotificationAsRead } = useData();

<TouchableOpacity onPress={() => markNotificationAsRead(notifId)}>
  <Text>Mark as read</Text>
</TouchableOpacity>
```

See `INTEGRATION_EXAMPLES.md` for more examples.

---

## 🧪 Testing

### Test Announcement Sync:

1. **In Portal Admin Panel:**
   - Create a new announcement
   - Publish it

2. **In App:**
   - Pull down to refresh (or wait for next auto-sync)
   - New announcement should appear

3. **Check Logs:**
   ```
   🟢 WebSocket connected
   📢 New announcement: {...}
   Fetching announcements...
   ```

---

## 🔐 Authentication

After user logs in, set the auth token:

```typescript
import apiService from './services/api';

// Call this after successful login
apiService.setAuthToken(authToken);

// Now all API requests include: Authorization: Bearer <token>
```

---

## 📱 Features You Can Build

With this integration, you can now:

- ✅ Display announcements from portal in app
- ✅ Show events and let users RSVP
- ✅ Display notifications with unread badge
- ✅ Real-time message sync
- ✅ Chapter-specific announcements
- ✅ User profile sync
- ✅ Push notifications (when admin creates announcement)

---

## 🛠️ Files to Update

The following files need to be created/updated in your project:

1. ✅ `/src/services/api.ts` - Created
2. ✅ `/src/services/DataContext.tsx` - Created
3. ✅ `/src/services/useRealtimeUpdates.ts` - Created
4. ⏳ Your app root (wrap with DataProvider)
5. ⏳ Your screens (use useData hook)

---

## 📚 Documentation Files

- `src/services/SETUP_GUIDE.md` - Complete setup instructions
- `src/services/INTEGRATION_EXAMPLES.md` - Code examples for each screen
- This file - Quick start guide

---

## 🐛 Common Issues

| Issue | Fix |
|-------|-----|
| Data not appearing | Check REACT_APP_PORTAL_URL in .env |
| WebSocket not connecting | Use `wss://` for HTTPS |
| Auth errors | Make sure to call `apiService.setAuthToken()` |
| "Cannot find native module" | Already fixed with lazy loading |
| Notifications don't update | Check WebSocket events from backend |

---

## 🚀 Next Steps

1. **Update `.env`** with your portal API URL
2. **Wrap app with DataProvider** in root component
3. **Update your screens** to use `useData()` hook
4. **Configure backend** to emit WebSocket events
5. **Test** by creating announcement in portal

---

## 📞 Support

For detailed information:
- **Setup**: See `src/services/SETUP_GUIDE.md`
- **Examples**: See `src/services/INTEGRATION_EXAMPLES.md`
- **API Reference**: See `src/services/api.ts` comments

---

**Ready to go!** Your app is now ready to sync with Unitee Portal. 🎉
