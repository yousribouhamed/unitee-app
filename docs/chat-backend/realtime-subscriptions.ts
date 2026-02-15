// ============================================================================
// REAL-TIME SUBSCRIPTIONS HELPER
// TypeScript client for Supabase real-time chat subscriptions
// ============================================================================

import { SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';

export interface RealtimeConfig {
  onNewMessage?: (message: any) => void;
  onMessageUpdated?: (message: any) => void;
  onTypingStarted?: (user: any) => void;
  onTypingStopped?: (userId: string) => void;
  onUserPresenceChanged?: (userId: string, isOnline: boolean) => void;
  onMessageRead?: (data: { message_id: string; user_id: string; read_at: string }) => void;
  onMemberJoined?: (member: any) => void;
  onMemberLeft?: (userId: string) => void;
}

export class ChatRealtimeManager {
  private supabase: SupabaseClient;
  private channels: Map<string, RealtimeChannel> = new Map();
  private typingTimers: Map<string, NodeJS.Timeout> = new Map();

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  /**
   * Subscribe to messages in a conversation
   */
  subscribeToMessages(conversationId: string, callbacks: RealtimeConfig): RealtimeChannel {
    const channelName = `messages:${conversationId}`;
    
    if (this.channels.has(channelName)) {
      return this.channels.get(channelName)!;
    }

    const channel = this.supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          callbacks.onNewMessage?.(payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          callbacks.onMessageUpdated?.(payload.new);
        }
      )
      .subscribe();

    this.channels.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to typing indicators in a conversation
   */
  subscribeToTyping(conversationId: string, callbacks: RealtimeConfig): RealtimeChannel {
    const channelName = `typing:${conversationId}`;
    
    if (this.channels.has(channelName)) {
      return this.channels.get(channelName)!;
    }

    const channel = this.supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'typing_indicators',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          const userId = payload.new.user_id;
          
          // Clear existing timer for this user
          if (this.typingTimers.has(userId)) {
            clearTimeout(this.typingTimers.get(userId)!);
          }

          callbacks.onTypingStarted?.(payload.new);

          // Auto-clear typing after 10 seconds
          const timer = setTimeout(() => {
            callbacks.onTypingStopped?.(userId);
            this.typingTimers.delete(userId);
          }, 10000);

          this.typingTimers.set(userId, timer);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'typing_indicators',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          const userId = payload.old.user_id;
          
          if (this.typingTimers.has(userId)) {
            clearTimeout(this.typingTimers.get(userId)!);
            this.typingTimers.delete(userId);
          }
          
          callbacks.onTypingStopped?.(userId);
        }
      )
      .subscribe();

    this.channels.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to user presence changes
   */
  subscribeToPresence(userIds: string[], callbacks: RealtimeConfig): RealtimeChannel {
    const channelName = `presence:${userIds.join(',')}`;
    
    if (this.channels.has(channelName)) {
      return this.channels.get(channelName)!;
    }

    const channel = this.supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'users',
          filter: `id=in.(${userIds.join(',')})`
        },
        (payload) => {
          callbacks.onUserPresenceChanged?.(
            payload.new.id,
            payload.new.is_online
          );
        }
      )
      .subscribe();

    this.channels.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to message reads in a conversation
   */
  subscribeToReads(conversationId: string, callbacks: RealtimeConfig): RealtimeChannel {
    const channelName = `reads:${conversationId}`;
    
    if (this.channels.has(channelName)) {
      return this.channels.get(channelName)!;
    }

    const channel = this.supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'message_reads'
        },
        async (payload) => {
          // Get message to check if it belongs to this conversation
          const { data: message } = await this.supabase
            .from('messages')
            .select('conversation_id')
            .eq('id', payload.new.message_id)
            .single();

          if (message?.conversation_id === conversationId) {
            callbacks.onMessageRead?.({
              message_id: payload.new.message_id,
              user_id: payload.new.user_id,
              read_at: payload.new.read_at
            });
          }
        }
      )
      .subscribe();

    this.channels.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to conversation member changes
   */
  subscribeToMembers(conversationId: string, callbacks: RealtimeConfig): RealtimeChannel {
    const channelName = `members:${conversationId}`;
    
    if (this.channels.has(channelName)) {
      return this.channels.get(channelName)!;
    }

    const channel = this.supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'conversation_members',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          callbacks.onMemberJoined?.(payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'conversation_members',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          callbacks.onMemberLeft?.(payload.old.user_id);
        }
      )
      .subscribe();

    this.channels.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to all chat events for a conversation
   */
  subscribeToConversation(
    conversationId: string,
    memberUserIds: string[],
    callbacks: RealtimeConfig
  ): void {
    this.subscribeToMessages(conversationId, callbacks);
    this.subscribeToTyping(conversationId, callbacks);
    this.subscribeToReads(conversationId, callbacks);
    this.subscribeToMembers(conversationId, callbacks);
    this.subscribeToPresence(memberUserIds, callbacks);
  }

  /**
   * Unsubscribe from a specific channel
   */
  unsubscribe(channelName: string): void {
    const channel = this.channels.get(channelName);
    if (channel) {
      this.supabase.removeChannel(channel);
      this.channels.delete(channelName);
    }
  }

  /**
   * Unsubscribe from all channels
   */
  unsubscribeAll(): void {
    this.channels.forEach((channel) => {
      this.supabase.removeChannel(channel);
    });
    this.channels.clear();

    // Clear all typing timers
    this.typingTimers.forEach((timer) => clearTimeout(timer));
    this.typingTimers.clear();
  }

  /**
   * Send typing indicator
   */
  async sendTypingIndicator(conversationId: string): Promise<void> {
    const { error } = await this.supabase
      .from('typing_indicators')
      .upsert({
        conversation_id: conversationId,
        user_id: (await this.supabase.auth.getUser()).data.user?.id
      }, {
        onConflict: 'conversation_id,user_id'
      });

    if (error) throw error;
  }

  /**
   * Update user presence
   */
  async updatePresence(isOnline: boolean): Promise<void> {
    const { error } = await this.supabase
      .from('users')
      .update({
        is_online: isOnline,
        last_seen: new Date().toISOString()
      })
      .eq('id', (await this.supabase.auth.getUser()).data.user?.id);

    if (error) throw error;
  }
}

// ============================================================================
// USAGE EXAMPLE
// ============================================================================

/*
import { createClient } from '@supabase/supabase-js';
import { ChatRealtimeManager } from './realtime-subscriptions';

const supabase = createClient(
  'https://your-project.supabase.co',
  'your-anon-key'
);

const chatManager = new ChatRealtimeManager(supabase);

// Subscribe to conversation
chatManager.subscribeToConversation(
  'conversation-uuid',
  ['user-1-uuid', 'user-2-uuid'],
  {
    onNewMessage: (message) => {
      console.log('New message:', message);
    },
    onTypingStarted: (user) => {
      console.log(`${user.username} is typing...`);
    },
    onTypingStopped: (userId) => {
      console.log('Typing stopped');
    },
    onMessageRead: (data) => {
      console.log('Message read by:', data.user_id);
    },
    onUserPresenceChanged: (userId, isOnline) => {
      console.log(`User ${userId} is ${isOnline ? 'online' : 'offline'}`);
    }
  }
);

// Send typing indicator
await chatManager.sendTypingIndicator('conversation-uuid');

// Update presence on app start/exit
await chatManager.updatePresence(true);  // Online
await chatManager.updatePresence(false); // Offline

// Cleanup on logout
chatManager.unsubscribeAll();
*/
