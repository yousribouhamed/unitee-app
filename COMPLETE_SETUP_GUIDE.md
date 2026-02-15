# Complete Portal ↔ Mobile App Integration Setup

This is a complete step-by-step guide to get the Unitee Portal and Mobile App working together with real-time sync.

---

## 📋 Overview

You now have:
- ✅ **Portal Backend** with separate app authentication
- ✅ **Mobile App** with DataContext and real-time updates
- ✅ **Database schema** for announcements, events, chapters
- ✅ **API endpoints** for all core features
- ✅ **CORS configured** for cross-origin requests
- ✅ **WebSocket support** for real-time updates

---

## 🚀 Step 1: Backend Setup (Portal)

### 1.1 Deploy Database Migration

In your Supabase dashboard or using Supabase CLI:

```bash
# Navigate to the portal directory
cd ~/Unitee/uniteesocial

# Push the migration to your Supabase instance
supabase db push
```

This creates:
- `announcements` table
- `events` table with `event_rsvp` for tracking RSVPs
- `chapters` table
- `notifications` table
- `chats`, `chat_messages`, `chat_participants` tables
- All necessary RLS policies for security

### 1.2 Update Environment Variables

In `/Users/mac/Unitee/uniteesocial/.env.local`:

```
DATABASE_URL=postgresql://[user]:[password]@[host]/[database]
NEXT_PUBLIC_SUPABASE_URL=https://[project].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=https://your-app-domain.com (for production)
```

### 1.3 Verify Backend is Running

```bash
cd ~/Unitee/uniteesocial
npm run dev
# Should be running on http://localhost:3000
```

Test an API endpoint:
```bash
curl http://localhost:3000/api/announcements
# Should return: { "success": true, "data": [] }
```

---

## 📱 Step 2: Mobile App Setup

### 2.1 Configure Backend URL

In `/Users/mac/Unitee/unite app/.env`:

```
REACT_APP_PORTAL_URL=http://localhost:3000/api
REACT_APP_WEBSOCKET_URL=ws://localhost:3000/ws
REACT_APP_API_TIMEOUT=30000
```

For **production**, use:
```
REACT_APP_PORTAL_URL=https://yourdomain.com/api
REACT_APP_WEBSOCKET_URL=wss://yourdomain.com/ws
```

### 2.2 Start the Expo Dev Server

```bash
cd ~/Unitee/unite\ app
npm start

# You'll see a QR code in the terminal
# Scan with your iPhone camera or Expo Go app
```

### 2.3 Login to the App

1. Open Expo Go on your iPhone
2. Scan the QR code
3. App will load
4. Create a test account using the Register screen
5. Or login with existing credentials

---

## 🧪 Step 3: Test Authentication

### 3.1 Test App Login

In the mobile app:
1. Go to Login screen
2. Enter email and password
3. Should see "Login Successful" message
4. Auth token is automatically stored

### 3.2 Verify Token is Set

In your code, after login:
```typescript
import apiService from './services/api';

// After successful login
apiService.setAuthToken(authToken);
// All subsequent API requests now include Authorization header
```

---

## 📢 Step 4: Test Announcements Sync

### 4.1 From Portal (Web)

Admin creates an announcement:
1. Go to admin panel / announcements section
2. Click "Create Announcement"
3. Fill in: Title, Content, Category
4. Click "Publish"

### 4.2 In Mobile App

The app should:
1. **Immediately** receive WebSocket event (if connected)
2. **Automatically** fetch and display the new announcement
3. Show announcement in the announcements list

### 4.3 Debug (if not appearing)

Check browser console in app:
```
🟢 WebSocket connected
📢 New announcement: {...}
Fetching announcements...
```

If WebSocket doesn't connect:
- Fallback to polling automatically
- Check CORS headers: `Access-Control-Allow-Origin`
- Verify backend URL in `.env` is correct

---

## 📅 Step 5: Test Events & RSVP

### 5.1 Create Event in Portal

1. Go to Events section in admin panel
2. Click "Create Event"
3. Fill in: Title, Date, Location, Description
4. Click "Create"

### 5.2 RSVP in Mobile App

1. Go to Events screen in app
2. Tap on an event
3. Tap "RSVP" button
4. Attendee count updates immediately

---

## 🔔 Step 6: Test Notifications

### 6.1 Send Notification from Backend

```bash
curl -X POST http://localhost:3000/api/notifications \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "USER_UUID_HERE",
    "title": "Welcome!",
    "message": "This is a test notification",
    "type": "announcement"
  }'
```

### 6.2 In Mobile App

The user should receive the notification in their notifications panel.

---

## 🔄 Data Sync Flow

```
PORTAL (Web) Admin Creates Announcement
            ↓
Backend saves to database
            ↓
Backend emits WebSocket event: { type: "announcement_created", data: {...} }
            ↓
Mobile App receives WebSocket event
            ↓
App calls: syncAllData()
            ↓
API Service fetches: GET /api/announcements
            ↓
DataContext updates state
            ↓
HomeScreen component re-renders with new announcement
            ↓
User sees announcement on screen ✅
```

---

## 💻 API Endpoints Reference

### Authentication
- **POST** `/api/app/auth/login` - Login
- **POST** `/api/app/auth/register` - Register
- **POST** `/api/app/auth/refresh` - Refresh token

### Announcements
- **GET** `/api/announcements` - List all
- **POST** `/api/announcements` - Create (auth)
- **GET** `/api/announcements/:id` - Get single
- **PUT** `/api/announcements/:id` - Update (auth)
- **DELETE** `/api/announcements/:id` - Delete (auth)

### Events
- **GET** `/api/events` - List all with RSVP status
- **POST** `/api/events` - Create (auth)
- **POST** `/api/events/:id/rsvp` - RSVP to event
- **DELETE** `/api/events/:id/rsvp` - Cancel RSVP

### Chapters
- **GET** `/api/chapters` - List all
- **POST** `/api/chapters` - Create (auth)
- **GET** `/api/chapters/:id/announcements` - Get chapter announcements

### Notifications
- **GET** `/api/notifications` - Get user's notifications (auth)
- **PUT** `/api/notifications/:id` - Mark as read (auth)
- **DELETE** `/api/notifications/:id` - Delete (auth)

---

## 🛠️ Troubleshooting

### Problem: "Could not connect to portal"

**Solution:**
1. Verify backend URL in `.env`
2. Check backend is running: `npm run dev` in portal directory
3. Check CORS headers: Open DevTools > Network > check response headers
4. Try hardcoding URL temporarily to test

### Problem: Announcements not appearing

**Solution:**
1. Check WebSocket connection in console (should see 🟢)
2. If no WebSocket, check if polling is active (every 30 seconds)
3. Try manual sync: Press pull-to-refresh on announcements screen
4. Check network tab to see if API calls are being made

### Problem: Authentication failing

**Solution:**
1. Verify email and password are correct
2. Check user exists in Supabase Auth
3. Verify app token is being set: `apiService.setAuthToken(token)`
4. Check `Authorization` header in API requests

### Problem: RSVP not working

**Solution:**
1. Ensure user is authenticated (check token is set)
2. Verify event exists
3. Check response from `/api/events/:id/rsvp`
4. Manually refresh events to see updated count

### Problem: Notifications not appearing

**Solution:**
1. Verify WebSocket is connected
2. Check backend is emitting events
3. Verify `user_id` matches authenticated user
4. Try manually fetching: `GET /api/notifications`

---

## 📊 Monitoring

### Check Backend Logs
```bash
# In portal directory
tail -f logs/server.log
# Or check Vercel/hosting provider logs
```

### Check Mobile App Logs
In Expo, view console logs:
```
🟢 WebSocket connected
📢 New announcement received
Fetching announcements...
✅ Data synced successfully
```

---

## 📦 Production Deployment

### Portal
- Deploy to Vercel, AWS, or your hosting provider
- Set environment variables in hosting dashboard
- Run database migration on production Supabase
- Update CORS allowed origins in middleware

### Mobile App
- Update `.env` with production URLs
- Rebuild with EAS: `eas build --platform ios`
- Submit to App Store
- Monitor logs and errors

---

## 🎉 Complete Features

Once set up, you have:

✅ **Real-time Announcements** - Admin shares in portal, users see instantly in app
✅ **Events with RSVP** - Users can RSVP, see attendee count
✅ **Notifications** - Users get notified of important updates
✅ **Chapters** - Organize announcements by chapter
✅ **Messaging** - Users can chat within the app
✅ **Offline Support** - App works with cached data if offline
✅ **Auto Sync** - Data syncs every 5 minutes + on app focus
✅ **Push Notifications** - (Can be added with Firebase)

---

## 📚 Documentation Files

- `BACKEND_INTEGRATION_GUIDE.md` - Technical backend architecture
- `PORTAL_INTEGRATION_QUICK_START.md` - 5-minute quick start
- `INTEGRATION_EXAMPLES.md` - Code examples for each feature
- `BACKEND_WEBSOCKET_EXAMPLE.md` - WebSocket implementation examples
- `COMPLETE_SETUP_GUIDE.md` - This file

---

## 🚀 Next Steps

1. ✅ Run database migration
2. ✅ Configure environment variables
3. ✅ Start backend: `npm run dev`
4. ✅ Start mobile app: `npm start`
5. ✅ Test login and create announcement
6. ✅ Verify real-time sync
7. ✅ Deploy to production

---

**Integration is complete! Your Unitee Portal and Mobile App are now connected.** 🎊

For questions or issues, refer to the technical documentation or check the server logs.
