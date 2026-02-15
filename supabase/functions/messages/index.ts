// ============================================================================
// MESSAGES EDGE FUNCTION
// Handles message operations (send, edit, delete, get, search)
// ============================================================================

import { createClient, SupabaseClient } from 'npm:@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface RequestBody {
  action: 'send' | 'edit' | 'delete' | 'get_messages' | 'mark_read' | 'search' | 'get_conversations';
  conversation_id?: string;
  message_id?: string;
  content?: string;
  message_type?: 'text' | 'photo' | 'video' | 'file' | 'voice' | 'link';
  reply_to_message_id?: string;
  attachments?: Attachment[];
  limit?: number;
  offset?: number;
  message_ids?: string[];
  query?: string;
}

interface Attachment {
  file_type: 'photo' | 'video' | 'file' | 'voice' | 'link';
  file_name: string;
  file_size: number;
  file_url: string;
  mime_type: string;
  duration?: number;
  width?: number;
  height?: number;
  link_title?: string;
  link_description?: string;
  link_thumbnail_url?: string;
}

function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

// Check if user is conversation member
async function isConversationMember(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('conversation_members')
    .select('id')
    .eq('conversation_id', conversationId)
    .eq('user_id', userId)
    .single();

  return !error && !!data;
}

// Detect links in text
function detectLinks(text: string): { hasLink: boolean; urls: string[] } {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = text.match(urlRegex) || [];
  return { hasLink: urls.length > 0, urls };
}

// Send message
async function sendMessage(
  supabase: SupabaseClient,
  senderId: string,
  conversationId: string,
  content: string,
  messageType: string,
  replyToMessageId: string | undefined,
  attachments: Attachment[] | undefined
): Promise<{ message_id: string; created_at: string }> {
  // Check membership
  if (!await isConversationMember(supabase, conversationId, senderId)) {
    throw new Error('Access denied');
  }

  // Validate content
  if (!content || content.trim().length === 0) {
    if (!attachments || attachments.length === 0) {
      throw new Error('Message content or attachments required');
    }
  }

  if (content && content.length > 5000) {
    throw new Error('Message too long (max 5000 characters)');
  }

  // Detect links in text messages
  let finalMessageType = messageType;
  if (messageType === 'text' && content) {
    const { hasLink } = detectLinks(content);
    if (hasLink) {
      finalMessageType = 'link';
    }
  }

  // Insert message
  const { data: message, error: messageError } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: senderId,
      content: content?.trim(),
      message_type: finalMessageType,
      reply_to_message_id: replyToMessageId
    })
    .select()
    .single();

  if (messageError) throw messageError;

  // Insert attachments if any
  if (attachments && attachments.length > 0) {
    const attachmentsData = attachments.map(att => ({
      message_id: message.id,
      file_type: att.file_type,
      file_name: att.file_name,
      file_size: att.file_size,
      file_url: att.file_url,
      mime_type: att.mime_type,
      duration: att.duration,
      width: att.width,
      height: att.height,
      link_title: att.link_title,
      link_description: att.link_description,
      link_thumbnail_url: att.link_thumbnail_url
    }));

    const { error: attachmentError } = await supabase
      .from('message_attachments')
      .insert(attachmentsData);

    if (attachmentError) throw attachmentError;
  }

  return { message_id: message.id, created_at: message.created_at };
}

// Edit message
async function editMessage(
  supabase: SupabaseClient,
  userId: string,
  messageId: string,
  newContent: string
): Promise<void> {
  if (!newContent || newContent.trim().length === 0) {
    throw new Error('Message content cannot be empty');
  }

  if (newContent.length > 5000) {
    throw new Error('Message too long (max 5000 characters)');
  }

  const { data: message, error: fetchError } = await supabase
    .from('messages')
    .select('sender_id, message_type')
    .eq('id', messageId)
    .single();

  if (fetchError) throw fetchError;
  if (!message) throw new Error('Message not found');
  if (message.sender_id !== userId) {
    throw new Error('Can only edit your own messages');
  }

  // Detect if edited content has links
  let newMessageType = message.message_type;
  if (message.message_type === 'text') {
    const { hasLink } = detectLinks(newContent);
    if (hasLink) {
      newMessageType = 'link';
    }
  }

  const { error } = await supabase
    .from('messages')
    .update({
      content: newContent.trim(),
      is_edited: true,
      edited_at: new Date().toISOString(),
      message_type: newMessageType
    })
    .eq('id', messageId);

  if (error) throw error;
}

// Soft delete message
async function deleteMessage(
  supabase: SupabaseClient,
  userId: string,
  messageId: string
): Promise<void> {
  const { data: message, error: fetchError } = await supabase
    .from('messages')
    .select('sender_id')
    .eq('id', messageId)
    .single();

  if (fetchError) throw fetchError;
  if (!message) throw new Error('Message not found');
  if (message.sender_id !== userId) {
    throw new Error('Can only delete your own messages');
  }

  // Soft delete
  const { error } = await supabase
    .from('messages')
    .update({
      deleted_by_user_id: userId,
      content: '[deleted]'
    })
    .eq('id', messageId);

  if (error) throw error;
}

// Get messages with pagination
async function getMessages(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string,
  limit: number = 20,
  offset: number = 0
): Promise<{ messages: any[]; has_more: boolean }> {
  if (!await isConversationMember(supabase, conversationId, userId)) {
    throw new Error('Access denied');
  }

  // Get messages with sender info and attachments
  const { data: messages, error } = await supabase
    .from('messages')
    .select(`
      id,
      conversation_id,
      sender_id,
      content,
      message_type,
      is_edited,
      edited_at,
      deleted_by_user_id,
      reply_to_message_id,
      created_at,
      sender:sender_id (
        id,
        username,
        avatar_url
      ),
      attachments:message_attachments (*),
      reactions:message_reactions (
        id,
        user_id,
        reaction,
        created_at
      ),
      reads:message_reads (
        user_id,
        read_at
      )
    `)
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit);

  if (error) throw error;

  // Get unread count for this user
  const { data: member } = await supabase
    .from('conversation_members')
    .select('last_read_message_id')
    .eq('conversation_id', conversationId)
    .eq('user_id', userId)
    .single();

  const lastReadId = member?.last_read_message_id;

  // Process messages
  const processedMessages = (messages || []).map(msg => ({
    ...msg,
    is_read: lastReadId ? msg.id <= lastReadId : false,
    read_by: msg.reads?.map((r: any) => r.user_id) || []
  }));

  // Check if there are more messages
  const { count } = await supabase
    .from('messages')
    .select('id', { count: 'exact', head: true })
    .eq('conversation_id', conversationId);

  return {
    messages: processedMessages,
    has_more: (count || 0) > offset + limit
  };
}

// Mark messages as read
async function markMessagesAsRead(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string,
  messageIds: string[]
): Promise<void> {
  if (!await isConversationMember(supabase, conversationId, userId)) {
    throw new Error('Access denied');
  }

  // Insert read receipts
  const readData = messageIds.map(msgId => ({
    message_id: msgId,
    user_id: userId
  }));

  // Use upsert to avoid duplicates
  const { error } = await supabase
    .from('message_reads')
    .upsert(readData, { onConflict: 'message_id,user_id' });

  if (error) throw error;
}

// Search messages
async function searchMessages(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string,
  query: string
): Promise<any[]> {
  if (!await isConversationMember(supabase, conversationId, userId)) {
    throw new Error('Access denied');
  }

  if (!query || query.trim().length < 2) {
    throw new Error('Search query must be at least 2 characters');
  }

  const { data, error } = await supabase
    .from('messages')
    .select(`
      id,
      conversation_id,
      sender_id,
      content,
      message_type,
      created_at,
      sender:sender_id (
        id,
        username,
        avatar_url
      )
    `)
    .eq('conversation_id', conversationId)
    .ilike('content', `%${query}%`)
    .is('deleted_by_user_id', null)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw error;
  return data || [];
}

// Get user conversations
async function getUserConversations(
  supabase: SupabaseClient,
  userId: string,
  limit: number = 50
): Promise<any[]> {
  // Get conversations where user is a member
  const { data: memberships, error: membershipError } = await supabase
    .from('conversation_members')
    .select('conversation_id, muted, last_read_message_id')
    .eq('user_id', userId)
    .order('joined_at', { ascending: false });

  if (membershipError) throw membershipError;

  const conversationIds = memberships?.map(m => m.conversation_id) || [];

  if (conversationIds.length === 0) {
    return [];
  }

  // Get conversations with details
  const { data: conversations, error: convError } = await supabase
    .from('conversations')
    .select(`
      id,
      conversation_name,
      conversation_type,
      created_by,
      avatar_url,
      description,
      last_message_id,
      last_message_at,
      created_at
    `)
    .in('id', conversationIds)
    .order('last_message_at', { ascending: false, nullsFirst: false })
    .limit(limit);

  if (convError) throw convError;

  // Get members for all conversations
  const { data: allMembers, error: membersError } = await supabase
    .from('conversation_members')
    .select(`
      conversation_id,
      user_id,
      role,
      user:user_id (
        id,
        username,
        avatar_url,
        is_online,
        last_seen
      )
    `)
    .in('conversation_id', conversationIds);

  if (membersError) throw membersError;

  // Get last messages
  const lastMessageIds = conversations
    ?.map(c => c.last_message_id)
    .filter(Boolean) || [];

  const { data: lastMessages, error: messagesError } = await supabase
    .from('messages')
    .select(`
      id,
      conversation_id,
      content,
      message_type,
      sender_id,
      created_at
    `)
    .in('id', lastMessageIds);

  if (messagesError) throw messagesError;

  // Get unread counts
  const unreadCounts: Record<string, number> = {};
  for (const conv of conversations || []) {
    const membership = memberships?.find(m => m.conversation_id === conv.id);
    const lastReadId = membership?.last_read_message_id;

    const { count } = await supabase
      .from('messages')
      .select('id', { count: 'exact', head: true })
      .eq('conversation_id', conv.id)
      .neq('sender_id', userId)
      .is('deleted_by_user_id', null);

    if (lastReadId) {
      const { count: readCount } = await supabase
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .eq('conversation_id', conv.id)
        .neq('sender_id', userId)
        .is('deleted_by_user_id', null)
        .lte('id', lastReadId);

      unreadCounts[conv.id] = (count || 0) - (readCount || 0);
    } else {
      unreadCounts[conv.id] = count || 0;
    }
  }

  // Combine data
  const membersByConv = new Map();
  for (const member of allMembers || []) {
    if (!membersByConv.has(member.conversation_id)) {
      membersByConv.set(member.conversation_id, []);
    }
    membersByConv.get(member.conversation_id).push(member);
  }

  const messagesById = new Map();
  for (const msg of lastMessages || []) {
    messagesById.set(msg.id, msg);
  }

  return (conversations || []).map(conv => {
    const membership = memberships?.find(m => m.conversation_id === conv.id);
    const members = membersByConv.get(conv.id) || [];
    const lastMessage = messagesById.get(conv.last_message_id);

    // For private chats, get other user info
    let displayName = conv.conversation_name;
    let displayAvatar = conv.avatar_url;
    
    if (conv.conversation_type === 'private') {
      const otherMember = members.find((m: any) => m.user_id !== userId);
      if (otherMember) {
        displayName = otherMember.user?.username || 'Unknown';
        displayAvatar = otherMember.user?.avatar_url;
      }
    }

    return {
      ...conv,
      display_name: displayName,
      display_avatar: displayAvatar,
      members: members.map((m: any) => m.user),
      member_count: members.length,
      last_message: lastMessage,
      unread_count: unreadCounts[conv.id] || 0,
      muted: membership?.muted || false
    };
  });
}

// Main handler
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body: RequestBody = await req.json();

    switch (body.action) {
      case 'send': {
        if (!body.conversation_id || !isValidUUID(body.conversation_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid conversation_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const result = await sendMessage(
          supabase,
          user.id,
          body.conversation_id,
          body.content || '',
          body.message_type || 'text',
          body.reply_to_message_id,
          body.attachments
        );

        return new Response(
          JSON.stringify(result),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'edit': {
        if (!body.message_id || !isValidUUID(body.message_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid message_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await editMessage(supabase, user.id, body.message_id, body.content || '');
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'delete': {
        if (!body.message_id || !isValidUUID(body.message_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid message_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await deleteMessage(supabase, user.id, body.message_id);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'get_messages': {
        if (!body.conversation_id || !isValidUUID(body.conversation_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid conversation_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const result = await getMessages(
          supabase,
          body.conversation_id,
          user.id,
          body.limit || 20,
          body.offset || 0
        );

        return new Response(
          JSON.stringify(result),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'mark_read': {
        if (!body.conversation_id || !isValidUUID(body.conversation_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid conversation_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!body.message_ids || !Array.isArray(body.message_ids)) {
          return new Response(
            JSON.stringify({ error: 'message_ids array required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await markMessagesAsRead(supabase, body.conversation_id, user.id, body.message_ids);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'search': {
        if (!body.conversation_id || !isValidUUID(body.conversation_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid conversation_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const results = await searchMessages(
          supabase,
          body.conversation_id,
          user.id,
          body.query || ''
        );

        return new Response(
          JSON.stringify({ results }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'get_conversations': {
        const conversations = await getUserConversations(
          supabase,
          user.id,
          body.limit || 50
        );

        return new Response(
          JSON.stringify({ conversations }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: 'Invalid action' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
