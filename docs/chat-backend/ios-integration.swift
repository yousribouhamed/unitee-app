// ============================================================================
// iOS CHAT INTEGRATION EXAMPLE (Swift)
// Complete implementation for integrating with Supabase chat backend
// ============================================================================

import Foundation
import Supabase
import Realtime

// MARK: - Models

struct User: Codable, Identifiable {
    let id: UUID
    let username: String
    let email: String
    let avatarUrl: String?
    let isOnline: Bool
    let lastSeen: Date
    
    enum CodingKeys: String, CodingKey {
        case id, username, email
        case avatarUrl = "avatar_url"
        case isOnline = "is_online"
        case lastSeen = "last_seen"
    }
}

struct Conversation: Codable, Identifiable {
    let id: UUID
    let conversationName: String?
    let conversationType: String
    let avatarUrl: String?
    let description: String?
    let lastMessageAt: Date?
    let createdAt: Date
    let unreadCount: Int
    let displayName: String
    let displayAvatar: String?
    
    enum CodingKeys: String, CodingKey {
        case id
        case conversationName = "conversation_name"
        case conversationType = "conversation_type"
        case avatarUrl = "avatar_url"
        case description
        case lastMessageAt = "last_message_at"
        case createdAt = "created_at"
        case unreadCount = "unread_count"
        case displayName = "display_name"
        case displayAvatar = "display_avatar"
    }
}

struct Message: Codable, Identifiable {
    let id: UUID
    let conversationId: UUID
    let senderId: UUID
    let content: String
    let messageType: String
    let isEdited: Bool
    let deletedByUserId: UUID?
    let replyToMessageId: UUID?
    let createdAt: Date
    let sender: User?
    let attachments: [MessageAttachment]?
    let isRead: Bool?
    
    enum CodingKeys: String, CodingKey {
        case id
        case conversationId = "conversation_id"
        case senderId = "sender_id"
        case content
        case messageType = "message_type"
        case isEdited = "is_edited"
        case deletedByUserId = "deleted_by_user_id"
        case replyToMessageId = "reply_to_message_id"
        case createdAt = "created_at"
        case sender
        case attachments
        case isRead = "is_read"
    }
}

struct MessageAttachment: Codable, Identifiable {
    let id: UUID
    let fileType: String
    let fileName: String
    let fileSize: Int
    let fileUrl: String
    let mimeType: String?
    let duration: Int?
    let width: Int?
    let height: Int?
    
    enum CodingKeys: String, CodingKey {
        case id
        case fileType = "file_type"
        case fileName = "file_name"
        case fileSize = "file_size"
        case fileUrl = "file_url"
        case mimeType = "mime_type"
        case duration, width, height
    }
}

// MARK: - Chat Service

class ChatService {
    static let shared = ChatService()
    private let supabase: SupabaseClient
    private var realtimeChannels: [String: RealtimeChannel] = [:]
    
    private init() {
        supabase = SupabaseClient(
            supabaseURL: URL(string: "https://your-project.supabase.co")!,
            supabaseKey: "your-anon-key"
        )
    }
    
    // MARK: - Private Chat
    
    func getOrCreatePrivateChat(userId2: UUID) async throws -> (conversationId: UUID, isNew: Bool) {
        let response = try await supabase.functions.invoke(
            "private-chat",
            options: FunctionInvokeOptions(
                body: [
                    "action": "get_or_create",
                    "user_id_2": userId2.uuidString
                ]
            )
        )
        
        let data = try JSONSerialization.jsonObject(with: response.data) as? [String: Any]
        guard let conversationId = data?["conversation_id"] as? String,
              let uuid = UUID(uuidString: conversationId) else {
            throw ChatError.invalidResponse
        }
        
        return (uuid, data?["is_new"] as? Bool ?? false)
    }
    
    func blockUser(userId: UUID) async throws {
        _ = try await supabase.functions.invoke(
            "private-chat",
            options: FunctionInvokeOptions(
                body: [
                    "action": "block_user",
                    "blocked_user_id": userId.uuidString
                ]
            )
        )
    }
    
    // MARK: - Group Chat
    
    func createGroup(name: String, description: String?, memberIds: [UUID]) async throws -> UUID {
        let response = try await supabase.functions.invoke(
            "group-chat",
            options: FunctionInvokeOptions(
                body: [
                    "action": "create_group",
                    "group_name": name,
                    "group_description": description,
                    "member_ids": memberIds.map { $0.uuidString }
                ]
            )
        )
        
        let data = try JSONSerialization.jsonObject(with: response.data) as? [String: Any]
        guard let groupId = data?["group_id"] as? String,
              let uuid = UUID(uuidString: groupId) else {
            throw ChatError.invalidResponse
        }
        
        return uuid
    }
    
    func addMembersToGroup(groupId: UUID, memberIds: [UUID]) async throws {
        _ = try await supabase.functions.invoke(
            "group-chat",
            options: FunctionInvokeOptions(
                body: [
                    "action": "add_members",
                    "group_id": groupId.uuidString,
                    "member_ids": memberIds.map { $0.uuidString }
                ]
            )
        )
    }
    
    func leaveGroup(groupId: UUID) async throws {
        _ = try await supabase.functions.invoke(
            "group-chat",
            options: FunctionInvokeOptions(
                body: [
                    "action": "leave_group",
                    "group_id": groupId.uuidString
                ]
            )
        )
    }
    
    // MARK: - Messages
    
    func sendMessage(
        conversationId: UUID,
        content: String,
        messageType: String = "text",
        replyToMessageId: UUID? = nil,
        attachments: [MessageAttachment]? = nil
    ) async throws -> UUID {
        var body: [String: Any] = [
            "action": "send",
            "conversation_id": conversationId.uuidString,
            "content": content,
            "message_type": messageType
        ]
        
        if let replyId = replyToMessageId {
            body["reply_to_message_id"] = replyId.uuidString
        }
        
        if let atts = attachments {
            body["attachments"] = atts.map { [
                "file_type": $0.fileType,
                "file_name": $0.fileName,
                "file_size": $0.fileSize,
                "file_url": $0.fileUrl,
                "mime_type": $0.mimeType ?? ""
            ]}
        }
        
        let response = try await supabase.functions.invoke(
            "messages",
            options: FunctionInvokeOptions(body: body)
        )
        
        let data = try JSONSerialization.jsonObject(with: response.data) as? [String: Any]
        guard let messageId = data?["message_id"] as? String,
              let uuid = UUID(uuidString: messageId) else {
            throw ChatError.invalidResponse
        }
        
        return uuid
    }
    
    func getMessages(conversationId: UUID, limit: Int = 20, offset: Int = 0) async throws -> [Message] {
        let response = try await supabase.functions.invoke(
            "messages",
            options: FunctionInvokeOptions(
                body: [
                    "action": "get_messages",
                    "conversation_id": conversationId.uuidString,
                    "limit": limit,
                    "offset": offset
                ]
            )
        )
        
        struct Response: Codable {
            let messages: [Message]
        }
        
        return try JSONDecoder().decode(Response.self, from: response.data).messages
    }
    
    func editMessage(messageId: UUID, newContent: String) async throws {
        _ = try await supabase.functions.invoke(
            "messages",
            options: FunctionInvokeOptions(
                body: [
                    "action": "edit",
                    "message_id": messageId.uuidString,
                    "content": newContent
                ]
            )
        )
    }
    
    func deleteMessage(messageId: UUID) async throws {
        _ = try await supabase.functions.invoke(
            "messages",
            options: FunctionInvokeOptions(
                body: [
                    "action": "delete",
                    "message_id": messageId.uuidString
                ]
            )
        )
    }
    
    func markMessagesAsRead(conversationId: UUID, messageIds: [UUID]) async throws {
        _ = try await supabase.functions.invoke(
            "messages",
            options: FunctionInvokeOptions(
                body: [
                    "action": "mark_read",
                    "conversation_id": conversationId.uuidString,
                    "message_ids": messageIds.map { $0.uuidString }
                ]
            )
        )
    }
    
    func getConversations() async throws -> [Conversation] {
        let response = try await supabase.functions.invoke(
            "messages",
            options: FunctionInvokeOptions(
                body: ["action": "get_conversations"]
            )
        )
        
        struct Response: Codable {
            let conversations: [Conversation]
        }
        
        return try JSONDecoder().decode(Response.self, from: response.data).conversations
    }
    
    // MARK: - Media Upload
    
    func getUploadUrl(
        conversationId: UUID,
        messageId: UUID,
        fileType: String,
        fileName: String,
        fileSize: Int,
        mimeType: String
    ) async throws -> (uploadUrl: String, filePath: String) {
        let response = try await supabase.functions.invoke(
            "media",
            options: FunctionInvokeOptions(
                body: [
                    "action": "get_upload_url",
                    "conversation_id": conversationId.uuidString,
                    "message_id": messageId.uuidString,
                    "file_type": fileType,
                    "file_name": fileName,
                    "file_size": fileSize,
                    "mime_type": mimeType
                ]
            )
        )
        
        let data = try JSONSerialization.jsonObject(with: response.data) as? [String: String]
        guard let uploadUrl = data?["upload_url"],
              let filePath = data?["file_path"] else {
            throw ChatError.invalidResponse
        }
        
        return (uploadUrl, filePath)
    }
    
    func uploadFile(uploadUrl: String, fileData: Data) async throws {
        var request = URLRequest(url: URL(string: uploadUrl)!)
        request.httpMethod = "PUT"
        request.setValue("application/octet-stream", forHTTPHeaderField: "Content-Type")
        request.httpBody = fileData
        
        let (_, response) = try await URLSession.shared.data(for: request)
        
        guard let httpResponse = response as? HTTPURLResponse,
              (200...299).contains(httpResponse.statusCode) else {
            throw ChatError.uploadFailed
        }
    }
    
    // MARK: - Presence
    
    func setTyping(conversationId: UUID) async throws {
        _ = try await supabase.functions.invoke(
            "presence",
            options: FunctionInvokeOptions(
                body: [
                    "action": "set_typing",
                    "conversation_id": conversationId.uuidString
                ]
            )
        )
    }
    
    func updatePresence(isOnline: Bool) async throws {
        _ = try await supabase.functions.invoke(
            "presence",
            options: FunctionInvokeOptions(
                body: [
                    "action": "update_presence",
                    "is_online": isOnline
                ]
            )
        )
    }
    
    // MARK: - Real-time Subscriptions
    
    func subscribeToMessages(
        conversationId: UUID,
        onNewMessage: @escaping (Message) -> Void,
        onMessageUpdated: @escaping (Message) -> Void
    ) {
        let channel = supabase.realtime.channel("messages:\(conversationId.uuidString)")
        
        channel.on(
            "postgres_changes",
            filter: ChannelFilter(
                event: "INSERT",
                schema: "public",
                table: "messages",
                filter: "conversation_id=eq.\(conversationId.uuidString)"
            )
        ) { message in
            if let msg = try? JSONDecoder().decode(Message.self, from: JSONSerialization.data(withJSONObject: message.payload)) {
                DispatchQueue.main.async {
                    onNewMessage(msg)
                }
            }
        }
        .on(
            "postgres_changes",
            filter: ChannelFilter(
                event: "UPDATE",
                schema: "public",
                table: "messages",
                filter: "conversation_id=eq.\(conversationId.uuidString)"
            )
        ) { message in
            if let msg = try? JSONDecoder().decode(Message.self, from: JSONSerialization.data(withJSONObject: message.payload)) {
                DispatchQueue.main.async {
                    onMessageUpdated(msg)
                }
            }
        }
        .subscribe()
        
        realtimeChannels["messages:\(conversationId.uuidString)"] = channel
    }
    
    func subscribeToTyping(conversationId: UUID, onTyping: @escaping (UUID, Bool) -> Void) {
        let channel = supabase.realtime.channel("typing:\(conversationId.uuidString)")
        
        channel.on(
            "postgres_changes",
            filter: ChannelFilter(
                event: "INSERT",
                schema: "public",
                table: "typing_indicators",
                filter: "conversation_id=eq.\(conversationId.uuidString)"
            )
        ) { message in
            if let userId = message.payload["user_id"] as? String,
               let uuid = UUID(uuidString: userId) {
                DispatchQueue.main.async {
                    onTyping(uuid, true)
                }
            }
        }
        .subscribe()
        
        realtimeChannels["typing:\(conversationId.uuidString)"] = channel
    }
    
    func unsubscribeAll() {
        realtimeChannels.values.forEach { channel in
            supabase.realtime.removeChannel(channel)
        }
        realtimeChannels.removeAll()
    }
}

// MARK: - Errors

enum ChatError: Error {
    case invalidResponse
    case uploadFailed
    case unauthorized
}

// MARK: - Usage Example

/*
class ChatViewModel: ObservableObject {
    @Published var messages: [Message] = []
    @Published var isTyping = false
    
    private let chatService = ChatService.shared
    private var conversationId: UUID?
    
    func startChat(with userId: UUID) async {
        do {
            let result = try await chatService.getOrCreatePrivateChat(userId2: userId)
            conversationId = result.conversationId
            
            // Subscribe to real-time updates
            setupSubscriptions()
            
            // Load messages
            await loadMessages()
        } catch {
            print("Error starting chat: \(error)")
        }
    }
    
    func setupSubscriptions() {
        guard let convId = conversationId else { return }
        
        chatService.subscribeToMessages(
            conversationId: convId,
            onNewMessage: { [weak self] message in
                self?.messages.append(message)
            },
            onMessageUpdated: { [weak self] updatedMessage in
                if let index = self?.messages.firstIndex(where: { $0.id == updatedMessage.id }) {
                    self?.messages[index] = updatedMessage
                }
            }
        )
        
        chatService.subscribeToTyping(conversationId: convId) { [weak self] userId, isTyping in
            self?.isTyping = isTyping
        }
    }
    
    func loadMessages() async {
        guard let convId = conversationId else { return }
        
        do {
            messages = try await chatService.getMessages(conversationId: convId)
        } catch {
            print("Error loading messages: \(error)")
        }
    }
    
    func sendMessage(_ text: String) async {
        guard let convId = conversationId else { return }
        
        do {
            _ = try await chatService.sendMessage(
                conversationId: convId,
                content: text
            )
        } catch {
            print("Error sending message: \(error)")
        }
    }
    
    func uploadPhoto(_ imageData: Data) async {
        guard let convId = conversationId else { return }
        
        do {
            // 1. Create message placeholder
            let messageId = try await chatService.sendMessage(
                conversationId: convId,
                content: "",
                messageType: "photo"
            )
            
            // 2. Get upload URL
            let (uploadUrl, filePath) = try await chatService.getUploadUrl(
                conversationId: convId,
                messageId: messageId,
                fileType: "photo",
                fileName: "photo.jpg",
                fileSize: imageData.count,
                mimeType: "image/jpeg"
            )
            
            // 3. Upload file
            try await chatService.uploadFile(uploadUrl: uploadUrl, fileData: imageData)
            
        } catch {
            print("Error uploading photo: \(error)")
        }
    }
    
    func onTyping() {
        guard let convId = conversationId else { return }
        
        Task {
            try? await chatService.setTyping(conversationId: convId)
        }
    }
}

// In AppDelegate or SceneDelegate:
func applicationDidBecomeActive(_ application: UIApplication) {
    Task {
        try? await ChatService.shared.updatePresence(isOnline: true)
    }
}

func applicationDidEnterBackground(_ application: UIApplication) {
    Task {
        try? await ChatService.shared.updatePresence(isOnline: false)
    }
}
*/
