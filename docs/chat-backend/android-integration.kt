// ============================================================================
// ANDROID CHAT INTEGRATION EXAMPLE (Kotlin)
// Complete implementation for integrating with Supabase chat backend
// ============================================================================

package com.example.chat

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.functions.functions
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.realtime.Realtime
import io.github.jan.supabase.realtime.realtime
import io.github.jan.supabase.realtime.channel
import io.github.jan.supabase.realtime.PostgresAction
import io.github.jan.supabase.storage.storage
import io.ktor.client.*
import io.ktor.client.request.*
import io.ktor.client.statement.*
import io.ktor.http.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.*
import java.util.*

// ============================================================================
// DATA MODELS
// ============================================================================

@Serializable
data class User(
    val id: String,
    val username: String,
    val email: String,
    val avatar_url: String? = null,
    val is_online: Boolean = false,
    val last_seen: String
)

@Serializable
data class Conversation(
    val id: String,
    val conversation_name: String? = null,
    val conversation_type: String,
    val avatar_url: String? = null,
    val description: String? = null,
    val last_message_at: String? = null,
    val created_at: String,
    val unread_count: Int = 0,
    val display_name: String,
    val display_avatar: String? = null,
    val members: List<User>? = null
)

@Serializable
data class Message(
    val id: String,
    val conversation_id: String,
    val sender_id: String,
    val content: String,
    val message_type: String = "text",
    val is_edited: Boolean = false,
    val deleted_by_user_id: String? = null,
    val reply_to_message_id: String? = null,
    val created_at: String,
    val sender: User? = null,
    val attachments: List<MessageAttachment>? = null,
    val is_read: Boolean? = null,
    val read_by: List<String>? = null
)

@Serializable
data class MessageAttachment(
    val id: String,
    val file_type: String,
    val file_name: String,
    val file_size: Long,
    val file_url: String,
    val mime_type: String? = null,
    val duration: Int? = null,
    val width: Int? = null,
    val height: Int? = null
)

@Serializable
data class ConversationMember(
    val id: String,
    val conversation_id: String,
    val user_id: String,
    val role: String,
    val joined_at: String,
    val user: User? = null
)

// ============================================================================
// CHAT SERVICE
// ============================================================================

class ChatService private constructor() {
    
    companion object {
        @Volatile
        private var instance: ChatService? = null
        
        fun getInstance(): ChatService {
            return instance ?: synchronized(this) {
                instance ?: ChatService().also { instance = it }
            }
        }
    }
    
    private val supabase: SupabaseClient = createSupabaseClient(
        supabaseUrl = "https://your-project.supabase.co",
        supabaseKey = "your-anon-key"
    ) {
        install(Realtime)
    }
    
    private val httpClient = HttpClient()
    private val channels = mutableMapOf<String, io.github.jan.supabase.realtime.Channel>()
    
    // State flows for UI observation
    private val _messages = MutableStateFlow<List<Message>>(emptyList())
    val messages: StateFlow<List<Message>> = _messages
    
    private val _typingUsers = MutableStateFlow<Set<String>>(emptySet())
    val typingUsers: StateFlow<Set<String>> = _typingUsers
    
    private val _conversations = MutableStateFlow<List<Conversation>>(emptyList())
    val conversations: StateFlow<List<Conversation>> = _conversations
    
    // ============================================================================
    // PRIVATE CHAT
    // ============================================================================
    
    suspend fun getOrCreatePrivateChat(userId2: String): Pair<String, Boolean> {
        val response = supabase.functions.invoke(
            function = "private-chat",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("get_or_create"),
                "user_id_2" to JsonPrimitive(userId2)
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        val conversationId = json["conversation_id"]?.jsonPrimitive?.content
            ?: throw Exception("Invalid response")
        val isNew = json["is_new"]?.jsonPrimitive?.boolean ?: false
        
        return Pair(conversationId, isNew)
    }
    
    suspend fun blockUser(userId: String) {
        supabase.functions.invoke(
            function = "private-chat",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("block_user"),
                "blocked_user_id" to JsonPrimitive(userId)
            ))
        )
    }
    
    suspend fun unblockUser(userId: String) {
        supabase.functions.invoke(
            function = "private-chat",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("unblock_user"),
                "blocked_user_id" to JsonPrimitive(userId)
            ))
        )
    }
    
    suspend fun isUserBlocked(userId: String): BlockStatus {
        val response = supabase.functions.invoke(
            function = "private-chat",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("is_blocked"),
                "user_id_2" to JsonPrimitive(userId)
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        return BlockStatus(
            blocked = json["blocked"]?.jsonPrimitive?.boolean ?: false,
            blockedByMe = json["blocked_by_me"]?.jsonPrimitive?.boolean ?: false,
            blockedByThem = json["blocked_by_them"]?.jsonPrimitive?.boolean ?: false
        )
    }
    
    data class BlockStatus(
        val blocked: Boolean,
        val blockedByMe: Boolean,
        val blockedByThem: Boolean
    )
    
    // ============================================================================
    // GROUP CHAT
    // ============================================================================
    
    suspend fun createGroup(
        name: String,
        description: String? = null,
        memberIds: List<String>
    ): String {
        val body = mutableMapOf(
            "action" to JsonPrimitive("create_group"),
            "group_name" to JsonPrimitive(name),
            "member_ids" to JsonArray(memberIds.map { JsonPrimitive(it) })
        )
        description?.let { body["group_description"] = JsonPrimitive(it) }
        
        val response = supabase.functions.invoke(
            function = "group-chat",
            body = JsonObject(body)
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        return json["group_id"]?.jsonPrimitive?.content
            ?: throw Exception("Invalid response")
    }
    
    suspend fun addMembersToGroup(groupId: String, memberIds: List<String>) {
        supabase.functions.invoke(
            function = "group-chat",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("add_members"),
                "group_id" to JsonPrimitive(groupId),
                "member_ids" to JsonArray(memberIds.map { JsonPrimitive(it) })
            ))
        )
    }
    
    suspend fun removeMemberFromGroup(groupId: String, memberId: String) {
        supabase.functions.invoke(
            function = "group-chat",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("remove_member"),
                "group_id" to JsonPrimitive(groupId),
                "member_id" to JsonPrimitive(memberId)
            ))
        )
    }
    
    suspend fun leaveGroup(groupId: String) {
        supabase.functions.invoke(
            function = "group-chat",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("leave_group"),
                "group_id" to JsonPrimitive(groupId)
            ))
        )
    }
    
    suspend fun updateGroup(
        groupId: String,
        name: String? = null,
        description: String? = null,
        avatarUrl: String? = null
    ) {
        val body = mutableMapOf(
            "action" to JsonPrimitive("update_group"),
            "group_id" to JsonPrimitive(groupId)
        )
        name?.let { body["group_name"] = JsonPrimitive(it) }
        description?.let { body["group_description"] = JsonPrimitive(it) }
        avatarUrl?.let { body["avatar_url"] = JsonPrimitive(it) }
        
        supabase.functions.invoke(
            function = "group-chat",
            body = JsonObject(body)
        )
    }
    
    suspend fun promoteToAdmin(groupId: String, userId: String) {
        supabase.functions.invoke(
            function = "group-chat",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("promote_member"),
                "group_id" to JsonPrimitive(groupId),
                "member_id" to JsonPrimitive(userId)
            ))
        )
    }
    
    suspend fun getGroupMembers(groupId: String): List<ConversationMember> {
        val response = supabase.functions.invoke(
            function = "group-chat",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("get_members"),
                "group_id" to JsonPrimitive(groupId)
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        val membersArray = json["members"]?.jsonArray ?: return emptyList()
        
        return membersArray.map { 
            Json.decodeFromJsonElement(ConversationMember.serializer(), it)
        }
    }
    
    suspend fun muteGroup(groupId: String, muted: Boolean = true) {
        supabase.functions.invoke(
            function = "group-chat",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("mute_group"),
                "group_id" to JsonPrimitive(groupId),
                "muted" to JsonPrimitive(muted)
            ))
        )
    }
    
    // ============================================================================
    // MESSAGES
    // ============================================================================
    
    suspend fun sendMessage(
        conversationId: String,
        content: String,
        messageType: String = "text",
        replyToMessageId: String? = null,
        attachments: List<MessageAttachment>? = null
    ): String {
        val body = mutableMapOf(
            "action" to JsonPrimitive("send"),
            "conversation_id" to JsonPrimitive(conversationId),
            "content" to JsonPrimitive(content),
            "message_type" to JsonPrimitive(messageType)
        )
        replyToMessageId?.let { body["reply_to_message_id"] = JsonPrimitive(it) }
        attachments?.let { 
            body["attachments"] = Json.encodeToJsonElement(it)
        }
        
        val response = supabase.functions.invoke(
            function = "messages",
            body = JsonObject(body)
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        return json["message_id"]?.jsonPrimitive?.content
            ?: throw Exception("Invalid response")
    }
    
    suspend fun getMessages(
        conversationId: String,
        limit: Int = 20,
        offset: Int = 0
    ): Pair<List<Message>, Boolean> {
        val response = supabase.functions.invoke(
            function = "messages",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("get_messages"),
                "conversation_id" to JsonPrimitive(conversationId),
                "limit" to JsonPrimitive(limit),
                "offset" to JsonPrimitive(offset)
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        val messagesArray = json["messages"]?.jsonArray ?: emptyList()
        val hasMore = json["has_more"]?.jsonPrimitive?.boolean ?: false
        
        val messages = messagesArray.map {
            Json.decodeFromJsonElement(Message.serializer(), it)
        }
        
        return Pair(messages, hasMore)
    }
    
    suspend fun editMessage(messageId: String, newContent: String) {
        supabase.functions.invoke(
            function = "messages",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("edit"),
                "message_id" to JsonPrimitive(messageId),
                "content" to JsonPrimitive(newContent)
            ))
        )
    }
    
    suspend fun deleteMessage(messageId: String) {
        supabase.functions.invoke(
            function = "messages",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("delete"),
                "message_id" to JsonPrimitive(messageId)
            ))
        )
    }
    
    suspend fun markMessagesAsRead(conversationId: String, messageIds: List<String>) {
        supabase.functions.invoke(
            function = "messages",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("mark_read"),
                "conversation_id" to JsonPrimitive(conversationId),
                "message_ids" to JsonArray(messageIds.map { JsonPrimitive(it) })
            ))
        )
    }
    
    suspend fun searchMessages(conversationId: String, query: String): List<Message> {
        val response = supabase.functions.invoke(
            function = "messages",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("search"),
                "conversation_id" to JsonPrimitive(conversationId),
                "query" to JsonPrimitive(query)
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        val resultsArray = json["results"]?.jsonArray ?: return emptyList()
        
        return resultsArray.map {
            Json.decodeFromJsonElement(Message.serializer(), it)
        }
    }
    
    suspend fun getConversations(): List<Conversation> {
        val response = supabase.functions.invoke(
            function = "messages",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("get_conversations")
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        val conversationsArray = json["conversations"]?.jsonArray ?: emptyList()
        
        return conversationsArray.map {
            Json.decodeFromJsonElement(Conversation.serializer(), it)
        }
    }
    
    // ============================================================================
    // MEDIA UPLOAD
    // ============================================================================
    
    suspend fun getUploadUrl(
        conversationId: String,
        messageId: String,
        fileType: String,
        fileName: String,
        fileSize: Long,
        mimeType: String
    ): UploadUrlResponse {
        val response = supabase.functions.invoke(
            function = "media",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("get_upload_url"),
                "conversation_id" to JsonPrimitive(conversationId),
                "message_id" to JsonPrimitive(messageId),
                "file_type" to JsonPrimitive(fileType),
                "file_name" to JsonPrimitive(fileName),
                "file_size" to JsonPrimitive(fileSize),
                "mime_type" to JsonPrimitive(mimeType)
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        return UploadUrlResponse(
            uploadUrl = json["upload_url"]?.jsonPrimitive?.content
                ?: throw Exception("Invalid response"),
            filePath = json["file_path"]?.jsonPrimitive?.content
                ?: throw Exception("Invalid response")
        )
    }
    
    data class UploadUrlResponse(
        val uploadUrl: String,
        val filePath: String
    )
    
    suspend fun uploadFile(uploadUrl: String, fileData: ByteArray) {
        val response = httpClient.put(uploadUrl) {
            contentType(ContentType.Application.OctetStream)
            setBody(fileData)
        }
        
        if (!response.status.isSuccess()) {
            throw Exception("Upload failed: ${response.status}")
        }
    }
    
    suspend fun getDownloadUrl(filePath: String): String {
        val response = supabase.functions.invoke(
            function = "media",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("get_download_url"),
                "file_path" to JsonPrimitive(filePath)
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        return json["download_url"]?.jsonPrimitive?.content
            ?: throw Exception("Invalid response")
    }
    
    suspend fun processLink(url: String): LinkMetadata {
        val response = supabase.functions.invoke(
            function = "media",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("process_link"),
                "url" to JsonPrimitive(url)
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        return LinkMetadata(
            title = json["title"]?.jsonPrimitive?.content ?: url,
            description = json["description"]?.jsonPrimitive?.content ?: "",
            thumbnailUrl = json["thumbnail_url"]?.jsonPrimitive?.content
        )
    }
    
    data class LinkMetadata(
        val title: String,
        val description: String,
        val thumbnailUrl: String?
    )
    
    // ============================================================================
    // PRESENCE
    // ============================================================================
    
    suspend fun setTyping(conversationId: String) {
        supabase.functions.invoke(
            function = "presence",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("set_typing"),
                "conversation_id" to JsonPrimitive(conversationId)
            ))
        )
    }
    
    suspend fun getTypingUsers(conversationId: String): List<User> {
        val response = supabase.functions.invoke(
            function = "presence",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("get_typing"),
                "conversation_id" to JsonPrimitive(conversationId)
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        val usersArray = json["typing_users"]?.jsonArray ?: return emptyList()
        
        return usersArray.map {
            Json.decodeFromJsonElement(User.serializer(), it)
        }
    }
    
    suspend fun updatePresence(isOnline: Boolean) {
        supabase.functions.invoke(
            function = "presence",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("update_presence"),
                "is_online" to JsonPrimitive(isOnline)
            ))
        )
    }
    
    suspend fun getUserPresence(userId: String): PresenceStatus {
        val response = supabase.functions.invoke(
            function = "presence",
            body = JsonObject(mapOf(
                "action" to JsonPrimitive("get_presence"),
                "target_user_id" to JsonPrimitive(userId)
            ))
        )
        
        val json = Json.parseToJsonElement(response.body!!.string()).jsonObject
        return PresenceStatus(
            isOnline = json["is_online"]?.jsonPrimitive?.boolean ?: false,
            lastSeen = json["last_seen"]?.jsonPrimitive?.content ?: ""
        )
    }
    
    data class PresenceStatus(
        val isOnline: Boolean,
        val lastSeen: String
    )
    
    // ============================================================================
    // REAL-TIME SUBSCRIPTIONS
    // ============================================================================
    
    fun subscribeToMessages(
        conversationId: String,
        onNewMessage: (Message) -> Unit,
        onMessageUpdated: (Message) -> Unit
    ) {
        val channelName = "messages:$conversationId"
        
        if (channels.containsKey(channelName)) return
        
        val channel = supabase.realtime.channel(channelName)
        
        channel.postgresChangeFlow<PostgresAction.Insert>(schema = "public") {
            table = "messages"
            filter = "conversation_id=eq.$conversationId"
        }.subscribe { action ->
            val message = Json.decodeFromString<Message>(action.record.toString())
            onNewMessage(message)
        }
        
        channel.postgresChangeFlow<PostgresAction.Update>(schema = "public") {
            table = "messages"
            filter = "conversation_id=eq.$conversationId"
        }.subscribe { action ->
            val message = Json.decodeFromString<Message>(action.record.toString())
            onMessageUpdated(message)
        }
        
        channel.subscribe()
        channels[channelName] = channel
    }
    
    fun subscribeToTyping(
        conversationId: String,
        onTypingStarted: (User) -> Unit,
        onTypingStopped: (String) -> Unit
    ) {
        val channelName = "typing:$conversationId"
        
        if (channels.containsKey(channelName)) return
        
        val channel = supabase.realtime.channel(channelName)
        
        channel.postgresChangeFlow<PostgresAction.Insert>(schema = "public") {
            table = "typing_indicators"
            filter = "conversation_id=eq.$conversationId"
        }.subscribe { action ->
            val userId = action.record["user_id"]?.toString() ?: return@subscribe
            // Fetch user details
            // onTypingStarted(user)
        }
        
        channel.subscribe()
        channels[channelName] = channel
    }
    
    fun unsubscribeAll() {
        channels.values.forEach { channel ->
            supabase.realtime.removeChannel(channel)
        }
        channels.clear()
    }
    
    fun unsubscribe(channelName: String) {
        channels.remove(channelName)?.let { channel ->
            supabase.realtime.removeChannel(channel)
        }
    }
}

// ============================================================================
// VIEWMODEL EXAMPLE
// ============================================================================

class ChatViewModel : ViewModel() {
    
    private val chatService = ChatService.getInstance()
    
    val messages: StateFlow<List<Message>> = chatService.messages
    val typingUsers: StateFlow<Set<String>> = chatService.typingUsers
    val conversations: StateFlow<List<Conversation>> = chatService.conversations
    
    private var currentConversationId: String? = null
    
    fun startChat(userId2: String) {
        viewModelScope.launch {
            try {
                val (conversationId, isNew) = chatService.getOrCreatePrivateChat(userId2)
                currentConversationId = conversationId
                
                setupSubscriptions(conversationId)
                loadMessages(conversationId)
            } catch (e: Exception) {
                // Handle error
            }
        }
    }
    
    private fun setupSubscriptions(conversationId: String) {
        chatService.subscribeToMessages(
            conversationId = conversationId,
            onNewMessage = { message ->
                // Handle new message
            },
            onMessageUpdated = { message ->
                // Handle updated message
            }
        )
    }
    
    fun loadMessages(conversationId: String) {
        viewModelScope.launch {
            try {
                val (messages, hasMore) = chatService.getMessages(conversationId)
                // Update UI
            } catch (e: Exception) {
                // Handle error
            }
        }
    }
    
    fun sendMessage(content: String) {
        val conversationId = currentConversationId ?: return
        
        viewModelScope.launch {
            try {
                chatService.sendMessage(
                    conversationId = conversationId,
                    content = content
                )
            } catch (e: Exception) {
                // Handle error
            }
        }
    }
    
    fun uploadImage(imageData: ByteArray) {
        val conversationId = currentConversationId ?: return
        
        viewModelScope.launch {
            try {
                // 1. Create message placeholder
                val messageId = chatService.sendMessage(
                    conversationId = conversationId,
                    content = "",
                    messageType = "photo"
                )
                
                // 2. Get upload URL
                val uploadInfo = chatService.getUploadUrl(
                    conversationId = conversationId,
                    messageId = messageId,
                    fileType = "photo",
                    fileName = "image.jpg",
                    fileSize = imageData.size.toLong(),
                    mimeType = "image/jpeg"
                )
                
                // 3. Upload file
                chatService.uploadFile(uploadInfo.uploadUrl, imageData)
                
            } catch (e: Exception) {
                // Handle error
            }
        }
    }
    
    fun onTyping() {
        val conversationId = currentConversationId ?: return
        
        viewModelScope.launch {
            try {
                chatService.setTyping(conversationId)
            } catch (e: Exception) {
                // Handle error
            }
        }
    }
    
    override fun onCleared() {
        super.onCleared()
        chatService.unsubscribeAll()
    }
}

// ============================================================================
// APPLICATION CLASS FOR PRESENCE
// ============================================================================

class ChatApplication : Application(), DefaultLifecycleObserver {
    
    private val chatService = ChatService.getInstance()
    
    override fun onCreate() {
        super.onCreate()
        ProcessLifecycleOwner.get().lifecycle.addObserver(this)
    }
    
    override fun onStart(owner: LifecycleOwner) {
        super.onStart(owner)
        GlobalScope.launch {
            chatService.updatePresence(isOnline = true)
        }
    }
    
    override fun onStop(owner: LifecycleOwner) {
        super.onStop(owner)
        GlobalScope.launch {
            chatService.updatePresence(isOnline = false)
        }
    }
}
