# Chat Backend API Documentation

Complete API reference for the Supabase Chat Backend implementation.

## Table of Contents

1. [Setup](#setup)
2. [Authentication](#authentication)
3. [Private Chat API](#private-chat-api)
4. [Group Chat API](#group-chat-api)
5. [Messages API](#messages-api)
6. [Media API](#media-api)
7. [Presence API](#presence-api)
8. [Real-time Subscriptions](#real-time-subscriptions)
9. [Error Handling](#error-handling)

---

## Setup

### 1. Run Database Migration

Execute the SQL migration file in your Supabase SQL Editor:

```sql
-- Run: supabase/migrations/001_chat_system.sql
```

### 2. Create Storage Bucket

Create a new bucket named `chat-media` in Supabase Storage:
- Set to **private** (not public)
- Enable RLS policies
- Max file size: 50MB

### 3. Deploy Edge Functions

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Deploy functions
supabase functions deploy private-chat
supabase functions deploy group-chat
supabase functions deploy messages
supabase functions deploy media
supabase functions deploy presence
```

---

## Authentication

All API requests require a valid Supabase JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

Get the token from your Supabase client after user authentication:

```javascript
const { data: { session } } = await supabase.auth.getSession();
const token = session?.access_token;
```

---

## Private Chat API

**Endpoint:** `https://your-project.supabase.co/functions/v1/private-chat`

### Get or Create Private Chat

Creates a new 1-to-1 conversation or returns existing one.

**Request:**
```json
{
  "action": "get_or_create",
  "user_id_2": "uuid-of-other-user"
}
```

**Response:**
```json
{
  "conversation_id": "uuid",
  "is_new": true
}
```

### Block User

Blocks a user from contacting you.

**Request:**
```json
{
  "action": "block_user",
  "blocked_user_id": "uuid"
}
```

### Unblock User

Unblocks a previously blocked user.

**Request:**
```json
{
  "action": "unblock_user",
  "blocked_user_id": "uuid"
}
```

### Check Block Status

Checks if users have blocked each other.

**Request:**
```json
{
  "action": "is_blocked",
  "user_id_2": "uuid"
}
```

**Response:**
```json
{
  "blocked": true,
  "blocked_by_me": true,
  "blocked_by_them": false
}
```

### Delete Conversation

Soft deletes a conversation for the current user.

**Request:**
```json
{
  "action": "delete_conversation",
  "conversation_id": "uuid"
}
```

---

## Group Chat API

**Endpoint:** `https://your-project.supabase.co/functions/v1/group-chat`

### Create Group

Creates a new group conversation.

**Request:**
```json
{
  "action": "create_group",
  "group_name": "Team Chat",
  "group_description": "Project discussions",
  "avatar_url": "https://...",
  "member_ids": ["uuid1", "uuid2"]
}
```

**Response:**
```json
{
  "group_id": "uuid"
}
```

### Add Members

Adds new members to a group (admin only).

**Request:**
```json
{
  "action": "add_members",
  "group_id": "uuid",
  "member_ids": ["uuid1", "uuid2"]
}
```

### Remove Member

Removes a member from a group (admin or self).

**Request:**
```json
{
  "action": "remove_member",
  "group_id": "uuid",
  "member_id": "uuid"
}
```

### Leave Group

Current user leaves a group.

**Request:**
```json
{
  "action": "leave_group",
  "group_id": "uuid"
}
```

### Update Group

Updates group info (admin only).

**Request:**
```json
{
  "action": "update_group",
  "group_id": "uuid",
  "group_name": "New Name",
  "group_description": "New description",
  "avatar_url": "https://..."
}
```

### Promote to Admin

Promotes a member to admin (admin only).

**Request:**
```json
{
  "action": "promote_member",
  "group_id": "uuid",
  "member_id": "uuid"
}
```

### Get Members

Gets all members of a group.

**Request:**
```json
{
  "action": "get_members",
  "group_id": "uuid"
}
```

**Response:**
```json
{
  "members": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "role": "admin",
      "joined_at": "2024-01-01T00:00:00Z",
      "user": {
        "id": "uuid",
        "username": "john",
        "avatar_url": "https://...",
        "is_online": true
      }
    }
  ]
}
```

### Mute/Unmute Group

Mutes or unmutes notifications for a group.

**Request:**
```json
{
  "action": "mute_group",
  "group_id": "uuid",
  "muted": true
}
```

---

## Messages API

**Endpoint:** `https://your-project.supabase.co/functions/v1/messages`

### Send Message

Sends a text or media message.

**Request:**
```json
{
  "action": "send",
  "conversation_id": "uuid",
  "content": "Hello!",
  "message_type": "text",
  "reply_to_message_id": "uuid",
  "attachments": [
    {
      "file_type": "photo",
      "file_name": "image.jpg",
      "file_size": 1024000,
      "file_url": "chat/photos/...",
      "mime_type": "image/jpeg",
      "width": 1920,
      "height": 1080
    }
  ]
}
```

**Response:**
```json
{
  "message_id": "uuid",
  "created_at": "2024-01-01T00:00:00Z"
}
```

### Get Messages

Retrieves paginated messages from a conversation.

**Request:**
```json
{
  "action": "get_messages",
  "conversation_id": "uuid",
  "limit": 20,
  "offset": 0
}
```

**Response:**
```json
{
  "messages": [
    {
      "id": "uuid",
      "sender_id": "uuid",
      "content": "Hello!",
      "message_type": "text",
      "created_at": "2024-01-01T00:00:00Z",
      "sender": {
        "id": "uuid",
        "username": "john",
        "avatar_url": "https://..."
      },
      "attachments": [],
      "is_read": false,
      "read_by": ["uuid1", "uuid2"]
    }
  ],
  "has_more": true
}
```

### Edit Message

Edits a previously sent message.

**Request:**
```json
{
  "action": "edit",
  "message_id": "uuid",
  "content": "Updated content"
}
```

### Delete Message

Soft deletes a message (shows as "[deleted]").

**Request:**
```json
{
  "action": "delete",
  "message_id": "uuid"
}
```

### Mark as Read

Marks messages as read by the current user.

**Request:**
```json
{
  "action": "mark_read",
  "conversation_id": "uuid",
  "message_ids": ["uuid1", "uuid2"]
}
```

### Search Messages

Searches for messages containing query text.

**Request:**
```json
{
  "action": "search",
  "conversation_id": "uuid",
  "query": "search term"
}
```

**Response:**
```json
{
  "results": [
    {
      "id": "uuid",
      "content": "Message containing search term",
      "sender": {
        "username": "john"
      }
    }
  ]
}
```

### Get Conversations

Gets all conversations for the current user with unread counts.

**Request:**
```json
{
  "action": "get_conversations"
}
```

**Response:**
```json
{
  "conversations": [
    {
      "id": "uuid",
      "conversation_type": "private",
      "display_name": "John Doe",
      "display_avatar": "https://...",
      "last_message": {
        "content": "Hello!",
        "created_at": "2024-01-01T00:00:00Z"
      },
      "unread_count": 3,
      "muted": false
    }
  ]
}
```

---

## Media API

**Endpoint:** `https://your-project.supabase.co/functions/v1/media`

### Get Upload URL

Gets a signed URL for uploading a file.

**Request:**
```json
{
  "action": "get_upload_url",
  "conversation_id": "uuid",
  "message_id": "uuid",
  "file_type": "photo",
  "file_name": "image.jpg",
  "file_size": 1024000,
  "mime_type": "image/jpeg"
}
```

**Response:**
```json
{
  "upload_url": "https://...signed-url...",
  "file_path": "chat/photos/uuid/uuid/filename.jpg"
}
```

**File Upload Process:**
1. Call `get_upload_url` to get signed URL
2. Upload file directly to the URL using PUT request
3. Send message with file metadata

```javascript
// Upload file
const response = await fetch(uploadUrl, {
  method: 'PUT',
  body: fileData,
  headers: { 'Content-Type': 'image/jpeg' }
});
```

### Get Download URL

Gets a signed URL for downloading a file.

**Request:**
```json
{
  "action": "get_download_url",
  "file_path": "chat/photos/uuid/uuid/filename.jpg"
}
```

**Response:**
```json
{
  "download_url": "https://...signed-url...",
  "expires_at": "2024-01-01T01:00:00Z"
}
```

### Delete File

Deletes a file from storage.

**Request:**
```json
{
  "action": "delete_file",
  "file_path": "chat/photos/uuid/uuid/filename.jpg"
}
```

### Process Link

Fetches metadata for a URL (link previews).

**Request:**
```json
{
  "action": "process_link",
  "url": "https://example.com/article"
}
```

**Response:**
```json
{
  "title": "Article Title",
  "description": "Article description...",
  "thumbnail_url": "https://..."
}
```

---

## Presence API

**Endpoint:** `https://your-project.supabase.co/functions/v1/presence`

### Set Typing

Sets typing indicator for a conversation (auto-expires after 10 seconds).

**Request:**
```json
{
  "action": "set_typing",
  "conversation_id": "uuid"
}
```

### Get Typing Users

Gets users currently typing in a conversation.

**Request:**
```json
{
  "action": "get_typing",
  "conversation_id": "uuid"
}
```

**Response:**
```json
{
  "typing_users": [
    {
      "user_id": "uuid",
      "user": {
        "username": "john"
      }
    }
  ]
}
```

### Update Presence

Updates user's online status.

**Request:**
```json
{
  "action": "update_presence",
  "is_online": true
}
```

### Get User Presence

Gets another user's online status.

**Request:**
```json
{
  "action": "get_presence",
  "target_user_id": "uuid"
}
```

**Response:**
```json
{
  "is_online": true,
  "last_seen": "2024-01-01T00:00:00Z"
}
```

---

## Real-time Subscriptions

Subscribe to database changes using Supabase Realtime.

### Subscribe to New Messages

```javascript
const channel = supabase
  .channel(`messages:${conversationId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `conversation_id=eq.${conversationId}`
  }, (payload) => {
    console.log('New message:', payload.new);
  })
  .subscribe();

// Unsubscribe
supabase.removeChannel(channel);
```

### Subscribe to Typing Indicators

```javascript
const channel = supabase
  .channel(`typing:${conversationId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'typing_indicators',
    filter: `conversation_id=eq.${conversationId}`
  }, (payload) => {
    console.log('User typing:', payload.new.user_id);
  })
  .subscribe();
```

### Subscribe to Read Receipts

```javascript
const channel = supabase
  .channel(`reads:${conversationId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'message_reads'
  }, async (payload) => {
    // Check if message belongs to this conversation
    const { data } = await supabase
      .from('messages')
      .select('conversation_id')
      .eq('id', payload.new.message_id)
      .single();
    
    if (data?.conversation_id === conversationId) {
      console.log('Message read by:', payload.new.user_id);
    }
  })
  .subscribe();
```

---

## Error Handling

### Error Response Format

```json
{
  "error": "Error message description"
}
```

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Access denied |
| 404 | Not Found |
| 500 | Internal Server Error |

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Invalid conversation_id" | Malformed UUID | Check UUID format |
| "Access denied" | Not a conversation member | Join conversation first |
| "Only admins can..." | Insufficient permissions | Request admin action |
| "User is blocked" | User blocked or blocked by | Unblock first |
| "File too large" | Exceeds size limit | Compress or reduce file size |
| "Invalid file type" | Unsupported MIME type | Use allowed file types |

---

## File Upload Workflow

### 1. Upload Photo/Video/File

```javascript
async function uploadAndSendPhoto(conversationId, file) {
  // 1. Create placeholder message
  const { data: messageData } = await fetch('/functions/v1/messages', {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      action: 'send',
      conversation_id: conversationId,
      content: '',
      message_type: 'photo'
    })
  }).then(r => r.json());

  // 2. Get upload URL
  const { data: uploadData } = await fetch('/functions/v1/media', {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      action: 'get_upload_url',
      conversation_id: conversationId,
      message_id: messageData.message_id,
      file_type: 'photo',
      file_name: file.name,
      file_size: file.size,
      mime_type: file.type
    })
  }).then(r => r.json());

  // 3. Upload file
  await fetch(uploadData.upload_url, {
    method: 'PUT',
    body: file,
    headers: { 'Content-Type': file.type }
  });

  return messageData.message_id;
}
```

### 2. Download File

```javascript
async function downloadFile(filePath) {
  const { data } = await fetch('/functions/v1/media', {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      action: 'get_download_url',
      file_path: filePath
    })
  }).then(r => r.json());

  // Download from signed URL
  const response = await fetch(data.download_url);
  const blob = await response.blob();
  return blob;
}
```

---

## Rate Limits

| Endpoint | Limit |
|----------|-------|
| Send message | 30/minute |
| Get messages | 60/minute |
| File upload | 10/minute |
| Typing indicator | 1/second |
| Search | 30/minute |

---

## Webhook Events (Future)

When configured, webhooks will be sent for:

- `message.sent` - New message created
- `message.read` - Message marked as read
- `user.typing` - User started typing
- `member.joined` - New member joined group
- `member.left` - Member left group

---

## Support

For issues or questions:
1. Check the [Troubleshooting Guide](./TROUBLESHOOTING.md)
2. Review [iOS Integration](./ios-integration.swift)
3. Review [Android Integration](./android-integration.kt)
4. Open an issue in the repository
