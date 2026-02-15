// ============================================================================
// PRESENCE EDGE FUNCTION
// Handles typing indicators, online status, and read receipts
// ============================================================================

import { createClient, SupabaseClient } from 'npm:@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface RequestBody {
  action: 'set_typing' | 'get_typing' | 'update_presence' | 'get_presence' | 'mark_read';
  conversation_id?: string;
  is_online?: boolean;
  target_user_id?: string;
  message_ids?: string[];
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

// Set typing status
async function setTypingStatus(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string
): Promise<void> {
  if (!await isConversationMember(supabase, conversationId, userId)) {
    throw new Error('Access denied');
  }

  // Upsert typing indicator with 10 second expiry
  const { error } = await supabase
    .from('typing_indicators')
    .upsert({
      conversation_id: conversationId,
      user_id: userId,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 10000).toISOString()
    }, {
      onConflict: 'conversation_id,user_id'
    });

  if (error) throw error;
}

// Get typing users
async function getTypingUsers(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string
): Promise<any[]> {
  if (!await isConversationMember(supabase, conversationId, userId)) {
    throw new Error('Access denied');
  }

  // Clean expired indicators first
  await supabase
    .from('typing_indicators')
    .delete()
    .lt('expires_at', new Date().toISOString());

  // Get active typing users (excluding current user)
  const { data, error } = await supabase
    .from('typing_indicators')
    .select(`
      id,
      user_id,
      created_at,
      user:user_id (
        id,
        username,
        avatar_url
      )
    `)
    .eq('conversation_id', conversationId)
    .neq('user_id', userId)
    .gt('expires_at', new Date().toISOString());

  if (error) throw error;
  return data || [];
}

// Update user presence (online/offline)
async function updatePresence(
  supabase: SupabaseClient,
  userId: string,
  isOnline: boolean
): Promise<void> {
  const { error } = await supabase
    .from('users')
    .update({
      is_online: isOnline,
      last_seen: new Date().toISOString()
    })
    .eq('id', userId);

  if (error) throw error;
}

// Get user presence
async function getPresence(
  supabase: SupabaseClient,
  targetUserId: string
): Promise<{ is_online: boolean; last_seen: string }> {
  const { data, error } = await supabase
    .from('users')
    .select('is_online, last_seen')
    .eq('id', targetUserId)
    .single();

  if (error) throw error;
  if (!data) throw new Error('User not found');

  return {
    is_online: data.is_online,
    last_seen: data.last_seen
  };
}

// Mark messages as read
async function markMessagesRead(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string,
  messageIds: string[]
): Promise<{ marked_count: number }> {
  if (!await isConversationMember(supabase, conversationId, userId)) {
    throw new Error('Access denied');
  }

  // Get messages that need to be marked as read (not sent by user, not already read)
  const { data: existingReads } = await supabase
    .from('message_reads')
    .select('message_id')
    .eq('user_id', userId)
    .in('message_id', messageIds);

  const alreadyReadIds = new Set(existingReads?.map(r => r.message_id) || []);
  const messagesToMark = messageIds.filter(id => !alreadyReadIds.has(id));

  if (messagesToMark.length === 0) {
    return { marked_count: 0 };
  }

  // Insert read receipts
  const readData = messagesToMark.map(msgId => ({
    message_id: msgId,
    user_id: userId
  }));

  const { error } = await supabase
    .from('message_reads')
    .upsert(readData, { onConflict: 'message_id,user_id' });

  if (error) throw error;

  return { marked_count: messagesToMark.length };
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
      case 'set_typing': {
        if (!body.conversation_id || !isValidUUID(body.conversation_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid conversation_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await setTypingStatus(supabase, body.conversation_id, user.id);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'get_typing': {
        if (!body.conversation_id || !isValidUUID(body.conversation_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid conversation_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const typingUsers = await getTypingUsers(supabase, body.conversation_id, user.id);
        return new Response(
          JSON.stringify({ typing_users: typingUsers }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'update_presence': {
        await updatePresence(supabase, user.id, body.is_online ?? true);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'get_presence': {
        if (!body.target_user_id || !isValidUUID(body.target_user_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid target_user_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const presence = await getPresence(supabase, body.target_user_id);
        return new Response(
          JSON.stringify(presence),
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

        if (!body.message_ids || !Array.isArray(body.message_ids) || body.message_ids.length === 0) {
          return new Response(
            JSON.stringify({ error: 'message_ids array required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const result = await markMessagesRead(
          supabase,
          body.conversation_id,
          user.id,
          body.message_ids
        );

        return new Response(
          JSON.stringify(result),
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
