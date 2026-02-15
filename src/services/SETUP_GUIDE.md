# Unitee Portal Integration Guide

This guide explains how to connect your Unitee app with the Unitee Portal and sync announcements, events, and other data.

---

## 📋 Overview

The integration system consists of:

1. **API Service** (`api.ts`) - REST API client for fetching data from the portal
2. **Data Context** (`DataContext.tsx`) - Global state management for shared data
3. **Real-time Updates** (`useRealtimeUpdates.ts`) - WebSocket-based real-time sync with polling fallback

---

## 🔧 Setup Instructions

### Step 1: Configure Backend URL

Update the portal API URL in `api.ts`:

```typescript
const PORTAL_API_URL = process.env.REACT_APP_PORTAL_URL || 'https://api.unitee.com';
```

**For local development:**
Create a `.env` file in the project root:
```
REACT_APP_PORTAL_URL=http://localhost:3000/api
REACT_APP_WEBSOCKET_URL=ws://localhost:3000/ws
```

### Step 2: Wrap App with DataProvider

Update your `App.tsx` or root component:

```typescript
import { DataProvider } from './services/DataContext';

export default function App() {
  return (
    <DataProvider>
      {/* Your navigation and screens */}
    </DataProvider>
  );
}
```

### Step 3: Use the Data Hook

In any screen, fetch and use data from the portal:

```typescript
import { useData } from '../services/DataContext';

export default function HomeScreen() {
  const { announcements, events, isLoadingAnnouncements, syncAllData } = useData();

  useEffect(() => {
    syncAllData(); // Sync on screen focus
  }, []);

  return (
    <View>
      {announcements.map((announcement) => (
        <AnnouncementCard key={announcement.id} announcement={announcement} />
      ))}
    </View>
  );
}
```

### Step 4: Enable Real-time Updates (Optional)

For live updates from the portal, use the real-time hook in your root component:

```typescript
import { useRealtimeUpdates } from './services/useRealtimeUpdates';

export default function App() {
  const { isConnected, error } = useRealtimeUpdates();

  return (
    <View>
      {!isConnected && error && (
        <ErrorBanner message={error} />
      )}
      {/* Your app */}
    </View>
  );
}
```

---

## 📱 How It Works

### When Admin Shares Announcement in Portal:

1. **Admin creates announcement** in Unitee Portal
2. **Backend emits real-time event** via WebSocket:
   ```json
   {
     "type": "announcement_created",
     "data": { "id": "123", "title": "...", "content": "..." }
   }
   ```
3. **App receives event** and calls `syncAllData()`
4. **App fetches latest announcements** via REST API
5. **UI updates automatically** with new announcement

### Data Flow Diagram:

```
Portal Admin
    ↓
Creates Announcement
    ↓
Backend saves to DB
    ↓
WebSocket event → useRealtimeUpdates
    ↓
Calls syncAllData()
    ↓
API Service fetches /api/announcements
    ↓
DataContext updates state
    ↓
Components re-render with new data
```

---

## 🔌 API Endpoints Required (Backend)

Your portal backend needs these endpoints:

### Announcements
- `GET /api/announcements` - List all announcements
- `GET /api/announcements/:id` - Get single announcement

### Events
- `GET /api/events` - List events
- `GET /api/events/:id` - Get event details
- `POST /api/events/:id/rsvp` - RSVP to event

### Chapters
- `GET /api/chapters` - List user's chapters
- `GET /api/chapters/:id` - Get chapter details
- `GET /api/chapters/:id/announcements` - Get chapter announcements

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `GET /api/user/notifications` - Get notifications

### Messages
- `GET /api/chats` - List chats
- `GET /api/chats/:id/messages` - Get messages
- `POST /api/chats/:id/messages` - Send message

### Auth
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh token

---

## 🔐 Authentication

After user logs in, set the auth token:

```typescript
import apiService from './services/api';

// After successful login
apiService.setAuthToken(authToken);
```

The API service will automatically include the token in all requests:
```
Authorization: Bearer <token>
```

---

## 📡 WebSocket Events

The WebSocket should emit these events when data changes:

```json
{
  "type": "announcement_created|announcement_updated",
  "data": { "id": "...", "title": "...", ... }
}

{
  "type": "event_created|event_updated",
  "data": { "id": "...", "title": "...", ... }
}

{
  "type": "chapter_updated",
  "data": { "id": "...", "name": "...", ... }
}

{
  "type": "new_notification",
  "data": { "id": "...", "message": "...", ... }
}

{
  "type": "message_received",
  "data": { "id": "...", "content": "...", ... }
}
```

---

## 🔄 Auto-Sync & Polling

- **Auto-sync on app launch**: Data syncs when `DataProvider` mounts
- **Polling interval**: Every 5 minutes by default
- **Real-time fallback**: If WebSocket fails, switches to polling every 30 seconds

---

## 🧪 Testing

### Test Announcements Sync:

1. Create announcement in portal
2. Wait for WebSocket event or next poll
3. Check if announcement appears in app

### Debug Mode:

```typescript
// In DataContext.tsx, logs will show:
// 🟢 WebSocket connected
// 📢 New announcement: {...}
// Fetching announcements...
```

---

## 📚 Example: HomeScreen with Live Data

```typescript
import React, { useEffect } from 'react';
import { View, FlatList, ActivityIndicator } from 'react-native';
import { useData } from '../services/DataContext';
import AnnouncementCard from '../components/AnnouncementCard';
import EventCard from '../components/EventCard';

export default function HomeScreen() {
  const {
    announcements,
    events,
    isLoadingAnnouncements,
    isLoadingEvents,
    syncAllData,
  } = useData();

  useEffect(() => {
    syncAllData();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {/* Announcements Section */}
      {isLoadingAnnouncements ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={announcements}
          renderItem={({ item }) => <AnnouncementCard announcement={item} />}
          keyExtractor={(item) => item.id}
        />
      )}

      {/* Events Section */}
      {isLoadingEvents ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={events}
          renderItem={({ item }) => <EventCard event={item} />}
          keyExtractor={(item) => item.id}
        />
      )}
    </View>
  );
}
```

---

## ⚙️ Environment Variables

Create `.env` in project root:

```
REACT_APP_PORTAL_URL=https://api.unitee.com
REACT_APP_WEBSOCKET_URL=wss://api.unitee.com/ws
REACT_APP_API_TIMEOUT=30000
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Data not syncing | Check backend URL in `.env` |
| WebSocket not connecting | Check WebSocket URL, may need `wss://` for HTTPS |
| "Cannot find native module" | Lazy load modules, don't import at top |
| Notifications not appearing | Check if backend is emitting WebSocket events |
| Polling too frequent | Increase interval in `DataContext.tsx` (default: 5 min) |

---

## 🎯 Next Steps

1. Configure your backend API endpoints
2. Wrap app with `DataProvider`
3. Use `useData()` hook in your screens
4. Implement WebSocket on backend (optional but recommended)
5. Test with portal admin creating announcements
