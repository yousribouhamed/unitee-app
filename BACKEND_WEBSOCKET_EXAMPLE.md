# Backend WebSocket Implementation Example

This guide shows how to implement WebSocket on your Unitee Portal backend to send real-time updates to the app.

---

## 📡 Overview

The app listens for WebSocket events from the backend. When admin creates/updates data in the portal, the backend should:

1. Save data to database
2. Emit WebSocket event to connected clients
3. App receives event and syncs data

---

## 🔧 Node.js + Express + Socket.io Example

### Installation

```bash
npm install socket.io socket.io-client cors
```

### Server Implementation

```typescript
// server.ts
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:3000', 'https://your-app-domain.com'],
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// Track connected clients
const connectedClients = new Map();

// Handle WebSocket connections
io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);
  connectedClients.set(socket.id, { userId: null, chapter: null });

  // Receive auth token
  socket.on('authenticate', (token) => {
    // Verify token and get user info
    const user = verifyToken(token);
    if (user) {
      connectedClients.get(socket.id).userId = user.id;
      socket.emit('authenticated', { success: true });
      console.log(`🔐 Authenticated: ${user.id}`);
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
    connectedClients.delete(socket.id);
  });
});

// ── ANNOUNCEMENT ROUTES ──

app.post('/api/announcements', async (req, res) => {
  try {
    const { title, content, category, author } = req.body;

    // Save to database
    const announcement = await Announcement.create({
      title,
      content,
      category,
      author,
      createdAt: new Date(),
    });

    // Emit WebSocket event to all connected clients
    io.emit('announcement_created', {
      type: 'announcement_created',
      data: announcement,
    });

    console.log(`📢 New announcement created: ${announcement.id}`);

    res.json({ success: true, data: announcement });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/announcements/:id', async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    // Emit update event
    io.emit('announcement_updated', {
      type: 'announcement_updated',
      data: announcement,
    });

    console.log(`📝 Announcement updated: ${announcement.id}`);

    res.json({ success: true, data: announcement });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ── EVENT ROUTES ──

app.post('/api/events', async (req, res) => {
  try {
    const { title, description, startDate, endDate, location, chapter } =
      req.body;

    const event = await Event.create({
      title,
      description,
      startDate,
      endDate,
      location,
      chapter,
    });

    // Emit event to all connected clients
    io.emit('event_created', {
      type: 'event_created',
      data: event,
    });

    console.log(`📅 New event created: ${event.id}`);

    res.json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ── NOTIFICATION ROUTES ──

app.post('/api/notifications', async (req, res) => {
  try {
    const { userId, title, message, type, relatedId } = req.body;

    const notification = await Notification.create({
      userId,
      title,
      message,
      type,
      relatedId,
      read: false,
      createdAt: new Date(),
    });

    // Send to specific user
    const userSocket = Array.from(connectedClients.entries()).find(
      ([_, client]) => client.userId === userId
    )?.[0];

    if (userSocket) {
      io.to(userSocket).emit('new_notification', {
        type: 'new_notification',
        data: notification,
      });
    }

    res.json({ success: true, data: notification });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ── MESSAGE ROUTES ──

app.post('/api/chats/:chatId/messages', async (req, res) => {
  try {
    const { content, sender } = req.body;
    const { chatId } = req.params;

    const message = await Message.create({
      chatId,
      content,
      sender,
      createdAt: new Date(),
    });

    // Broadcast to all users in the chat
    io.emit('message_received', {
      type: 'message_received',
      data: message,
    });

    console.log(`💬 New message: ${message.id}`);

    res.json({ success: true, data: message });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 WebSocket available at ws://localhost:${PORT}`);
});

// Utility functions
function verifyToken(token: string) {
  // Implement JWT verification
  // Return user info if valid, null if invalid
}

export default app;
```

---

## 🟦 Alternative: Using `ws` Package

```typescript
import WebSocket from 'ws';
import { createServer } from 'http';
import express from 'express';

const app = express();
const server = createServer(app);
const wss = new WebSocket.Server({ server });

// Track clients
const clients = new Map();

wss.on('connection', (ws) => {
  console.log('✅ Client connected');

  ws.on('message', (data) => {
    const message = JSON.parse(data);

    if (message.type === 'authenticate') {
      const user = verifyToken(message.token);
      if (user) {
        clients.set(ws, { userId: user.id });
        ws.send(JSON.stringify({ type: 'authenticated', success: true }));
      }
    }
  });

  ws.on('close', () => {
    console.log('❌ Client disconnected');
    clients.delete(ws);
  });
});

// Function to broadcast to all clients
export function broadcastEvent(event: any) {
  const message = JSON.stringify(event);
  clients.forEach((client, ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
}

// When admin creates announcement
app.post('/api/announcements', async (req, res) => {
  const announcement = await createAnnouncement(req.body);

  // Broadcast event to all connected app clients
  broadcastEvent({
    type: 'announcement_created',
    data: announcement,
  });

  res.json({ success: true, data: announcement });
});

server.listen(3000, () => {
  console.log('🚀 Server with WebSocket running on port 3000');
});
```

---

## 🐍 Python + Flask + Flask-SocketIO Example

```python
# app.py
from flask import Flask, request, jsonify
from flask_socketio import SocketIO, emit, join_room
from flask_cors import CORS
import jwt
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key'
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Track connected clients
connected_clients = {}

@socketio.on('connect')
def handle_connect():
    print(f'✅ Client connected: {request.sid}')
    connected_clients[request.sid] = {'user_id': None}

@socketio.on('authenticate')
def handle_authenticate(data):
    token = data.get('token')
    try:
        # Verify JWT token
        user = verify_token(token)
        connected_clients[request.sid]['user_id'] = user['id']
        emit('authenticated', {'success': True})
        print(f'🔐 Authenticated: {user["id"]}')
    except:
        emit('authenticated', {'success': False})

@socketio.on('disconnect')
def handle_disconnect():
    print(f'❌ Client disconnected: {request.sid}')
    connected_clients.pop(request.sid, None)

# ── REST ENDPOINTS ──

@app.route('/api/announcements', methods=['POST'])
def create_announcement():
    data = request.json

    # Save to database
    announcement = {
        'id': generate_id(),
        'title': data['title'],
        'content': data['content'],
        'category': data['category'],
        'author': data['author'],
        'createdAt': datetime.now().isoformat()
    }

    # Emit WebSocket event to all clients
    socketio.emit('announcement_created', {
        'type': 'announcement_created',
        'data': announcement
    }, to=None)

    print(f'📢 New announcement created: {announcement["id"]}')

    return jsonify({'success': True, 'data': announcement}), 201

@app.route('/api/events', methods=['POST'])
def create_event():
    data = request.json

    event = {
        'id': generate_id(),
        'title': data['title'],
        'startDate': data['startDate'],
        'location': data['location'],
        'attendees': 0
    }

    socketio.emit('event_created', {
        'type': 'event_created',
        'data': event
    })

    print(f'📅 New event created: {event["id"]}')

    return jsonify({'success': True, 'data': event}), 201

@app.route('/api/chats/<chat_id>/messages', methods=['POST'])
def send_message(chat_id):
    data = request.json

    message = {
        'id': generate_id(),
        'chatId': chat_id,
        'content': data['content'],
        'sender': data['sender'],
        'createdAt': datetime.now().isoformat()
    }

    socketio.emit('message_received', {
        'type': 'message_received',
        'data': message
    })

    print(f'💬 New message: {message["id"]}')

    return jsonify({'success': True, 'data': message}), 201

def verify_token(token):
    # Implement JWT verification
    decoded = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
    return decoded

def generate_id():
    # Generate unique ID
    import uuid
    return str(uuid.uuid4())

if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=3000, debug=True)
```

---

## 📊 WebSocket Event Types

The app expects these event types:

```typescript
// When new announcement created
{
  type: 'announcement_created',
  data: { id, title, content, category, author, createdAt }
}

// When announcement updated
{
  type: 'announcement_updated',
  data: { id, title, content, ... }
}

// When new event created
{
  type: 'event_created',
  data: { id, title, startDate, endDate, location, chapter }
}

// When event updated
{
  type: 'event_updated',
  data: { ... }
}

// When chapter updated
{
  type: 'chapter_updated',
  data: { id, name, description, memberCount }
}

// When new notification
{
  type: 'new_notification',
  data: { id, title, message, type, read, createdAt }
}

// When new message
{
  type: 'message_received',
  data: { id, chatId, content, sender, createdAt }
}

// When user is mentioned
{
  type: 'user_mentioned',
  data: { id, message, mentionedIn, ... }
}
```

---

## 🔌 Testing WebSocket

### Using WebSocket Client:

```bash
npm install -g wscat

# Connect to WebSocket
wscat -c ws://localhost:3000
```

### Send authentication:
```json
{"type": "authenticate", "token": "your-jwt-token"}
```

---

## 📝 Checklist

- ✅ Implement WebSocket server
- ✅ Handle client connections
- ✅ Emit events when data changes
- ✅ Send auth token from app
- ✅ Verify token on backend
- ✅ Test with WebSocket client
- ✅ Configure CORS for your domains
- ✅ Handle client disconnections

---

## 🚀 Deployment

### Environment Variables:

```
WEBSOCKET_URL=wss://api.yourdomain.com/ws
NODE_ENV=production
JWT_SECRET=your-secret-key
```

### HTTPS/WSS:

For production, use secure WebSocket (`wss://`). This requires:
- Valid SSL certificate
- Proxy configuration (nginx/Apache)
- HTTPS for your API

---

**Your backend is now ready to sync real-time data with the app!** 🎉
