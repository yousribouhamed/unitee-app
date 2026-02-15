// ============================================================================
// PRIVATE CHAT EDGE FUNCTION
// Handles 1-to-1 conversation operations
// ============================================================================

import { createClient, SupabaseClient } from 'npm:@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface RequestBody {
  action: 'get_or_create' | 'block_user' | 'unblock_user' | 'is_blocked' | 'delete_conversation';
  user_id_2?: string;
  blocked_user_id?: string;
  conversation_id?: string;
}

// Validate UUID format
function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

// Get or create private chat between two users
async function getOrCreatePrivateChat(
  supabase: SupabaseClient,
  userId1: string,
  userId2: string
): Promise<{ conversation_id: string; is_new: boolean }> {
  // Check if users are blocked
  const { data: blockedData, error: blockedError } = await supabase
    .rpc('is_user_blocked', {
      checker_id: userId1,
      target_id: userId2
    });

  if (blockedError) throw blockedError;
  if (blockedData) {
    throw new Error('Cannot create conversation: user is blocked');
  }

  // Check for existing private conversation
  const { data: existingConv, error: existingError } = await supabase
    .from('conversations')
    .select('id')
    .eq('conversation_type', 'private')
    .in('id', (
      supabase
        .from('conversation_members')
        .select('conversation_id')
        .eq('user_id', userId1)
    ))
    .in('id', (
      supabase
        .from('conversation_members')
        .select('conversation_id')
        .eq('user_id', userId2)
    ))
    .single();

  if (existingConv) {
    return { conversation_id: existingConv.id, is_new: false };
  }

  // Create new private conversation
  const { data: newConv, error: createError } = await supabase
    .from('conversations')
    .insert({
      conversation_type: 'private',
      created_by: userId1
    })
    .select()
    .single();

  if (createError) throw createError;

  // Add both users as members
  const { error: membersError } = await supabase
    .from('conversation_members')
    .insert([
      { conversation_id: newConv.id, user_id: userId1, role: 'admin' },
      { conversation_id: newConv.id, user_id: userId2, role: 'admin' }
    ]);

  if (membersError) throw membersError;

  return { conversation_id: newConv.id, is_new: true };
}

// Block a user
async function blockUser(
  supabase: SupabaseClient,
  userId: string,
  blockedUserId: string
): Promise<void> {
  if (userId === blockedUserId) {
    throw new Error('Cannot block yourself');
  }

  const { error } = await supabase
    .from('blocked_users')
    .insert({
      user_id: userId,
      blocked_user_id: blockedUserId
    });

  if (error) {
    if (error.code === '23505') {
      throw new Error('User is already blocked');
    }
    throw error;
  }
}

// Unblock a user
async function unblockUser(
  supabase: SupabaseClient,
  userId: string,
  blockedUserId: string
): Promise<void> {
  const { error } = await supabase
    .from('blocked_users')
    .delete()
    .eq('user_id', userId)
    .eq('blocked_user_id', blockedUserId);

  if (error) throw error;
}

// Check if user is blocked
async function isUserBlocked(
  supabase: SupabaseClient,
  userId: string,
  targetUserId: string
): Promise<{ blocked: boolean; blocked_by_me: boolean; blocked_by_them: boolean }> {
  const { data: blockedByMe, error: error1 } = await supabase
    .from('blocked_users')
    .select('id')
    .eq('user_id', userId)
    .eq('blocked_user_id', targetUserId)
    .maybeSingle();

  if (error1) throw error1;

  const { data: blockedByThem, error: error2 } = await supabase
    .from('blocked_users')
    .select('id')
    .eq('user_id', targetUserId)
    .eq('blocked_user_id', userId)
    .maybeSingle();

  if (error2) throw error2;

  return {
    blocked: !!(blockedByMe || blockedByThem),
    blocked_by_me: !!blockedByMe,
    blocked_by_them: !!blockedByThem
  };
}

// Soft delete conversation
async function deleteConversation(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string
): Promise<void> {
  // Verify user is a member
  const { data: member, error: memberError } = await supabase
    .from('conversation_members')
    .select('id')
    .eq('conversation_id', conversationId)
    .eq('user_id', userId)
    .single();

  if (memberError || !member) {
    throw new Error('Conversation not found or access denied');
  }

  // Soft delete all messages for this user
  const { error: updateError } = await supabase
    .from('messages')
    .update({ deleted_by_user_id: userId })
    .eq('conversation_id', conversationId)
    .neq('sender_id', userId)
    .is('deleted_by_user_id', null);

  if (updateError) throw updateError;

  // Remove user from conversation
  const { error: leaveError } = await supabase
    .from('conversation_members')
    .delete()
    .eq('conversation_id', conversationId)
    .eq('user_id', userId);

  if (leaveError) throw leaveError;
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
      case 'get_or_create': {
        if (!body.user_id_2 || !isValidUUID(body.user_id_2)) {
          return new Response(
            JSON.stringify({ error: 'Invalid user_id_2' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const result = await getOrCreatePrivateChat(supabase, user.id, body.user_id_2);
        return new Response(
          JSON.stringify(result),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'block_user': {
        if (!body.blocked_user_id || !isValidUUID(body.blocked_user_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid blocked_user_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await blockUser(supabase, user.id, body.blocked_user_id);
        return new Response(
          JSON.stringify({ success: true, message: 'User blocked' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'unblock_user': {
        if (!body.blocked_user_id || !isValidUUID(body.blocked_user_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid blocked_user_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await unblockUser(supabase, user.id, body.blocked_user_id);
        return new Response(
          JSON.stringify({ success: true, message: 'User unblocked' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'is_blocked': {
        if (!body.user_id_2 || !isValidUUID(body.user_id_2)) {
          return new Response(
            JSON.stringify({ error: 'Invalid user_id_2' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const result = await isUserBlocked(supabase, user.id, body.user_id_2);
        return new Response(
          JSON.stringify(result),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'delete_conversation': {
        if (!body.conversation_id || !isValidUUID(body.conversation_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid conversation_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await deleteConversation(supabase, body.conversation_id, user.id);
        return new Response(
          JSON.stringify({ success: true, message: 'Conversation deleted' }),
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
