// ============================================================================
// GROUP CHAT EDGE FUNCTION
// Handles group conversation operations
// ============================================================================

import { createClient, SupabaseClient } from 'npm:@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface RequestBody {
  action: 'create_group' | 'add_members' | 'remove_member' | 'leave_group' | 
          'update_group' | 'promote_member' | 'get_members' | 'mute_group';
  group_id?: string;
  group_name?: string;
  group_description?: string;
  avatar_url?: string;
  member_ids?: string[];
  member_id?: string;
  new_role?: 'admin' | 'member';
  muted?: boolean;
}

function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

// Check if user is admin of group
async function isGroupAdmin(
  supabase: SupabaseClient,
  groupId: string,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('conversation_members')
    .select('role')
    .eq('conversation_id', groupId)
    .eq('user_id', userId)
    .eq('role', 'admin')
    .single();

  return !error && !!data;
}

// Check if user is member of group
async function isGroupMember(
  supabase: SupabaseClient,
  groupId: string,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('conversation_members')
    .select('id')
    .eq('conversation_id', groupId)
    .eq('user_id', userId)
    .single();

  return !error && !!data;
}

// Create new group
async function createGroup(
  supabase: SupabaseClient,
  creatorId: string,
  groupName: string,
  groupDescription: string | undefined,
  avatarUrl: string | undefined,
  memberIds: string[]
): Promise<{ group_id: string }> {
  if (!groupName || groupName.trim().length === 0) {
    throw new Error('Group name is required');
  }

  if (groupName.length > 100) {
    throw new Error('Group name must be less than 100 characters');
  }

  // Create conversation
  const { data: group, error: createError } = await supabase
    .from('conversations')
    .insert({
      conversation_type: 'group',
      conversation_name: groupName.trim(),
      description: groupDescription,
      avatar_url: avatarUrl,
      created_by: creatorId
    })
    .select()
    .single();

  if (createError) throw createError;

  // Add creator as admin
  const members = [
    { conversation_id: group.id, user_id: creatorId, role: 'admin' }
  ];

  // Add other members
  for (const memberId of [...new Set(memberIds)]) {
    if (memberId !== creatorId) {
      members.push({
        conversation_id: group.id,
        user_id: memberId,
        role: 'member'
      });
    }
  }

  const { error: membersError } = await supabase
    .from('conversation_members')
    .insert(members);

  if (membersError) throw membersError;

  // Add system message about group creation
  await supabase
    .from('messages')
    .insert({
      conversation_id: group.id,
      sender_id: creatorId,
      content: `Group "${groupName}" was created`,
      message_type: 'text'
    });

  return { group_id: group.id };
}

// Add members to group
async function addMembers(
  supabase: SupabaseClient,
  groupId: string,
  adminId: string,
  newMemberIds: string[]
): Promise<void> {
  if (!await isGroupAdmin(supabase, groupId, adminId)) {
    throw new Error('Only admins can add members');
  }

  // Filter out existing members
  const { data: existingMembers } = await supabase
    .from('conversation_members')
    .select('user_id')
    .eq('conversation_id', groupId)
    .in('user_id', newMemberIds);

  const existingIds = new Set(existingMembers?.map(m => m.user_id) || []);
  const membersToAdd = [...new Set(newMemberIds)]
    .filter(id => !existingIds.has(id))
    .map(id => ({
      conversation_id: groupId,
      user_id: id,
      role: 'member' as const
    }));

  if (membersToAdd.length === 0) {
    throw new Error('All users are already members');
  }

  const { error } = await supabase
    .from('conversation_members')
    .insert(membersToAdd);

  if (error) throw error;

  // Add system messages for new members
  const { data: users } = await supabase
    .from('users')
    .select('id, username')
    .in('id', membersToAdd.map(m => m.user_id));

  const userMap = new Map(users?.map(u => [u.id, u.username]) || []);

  for (const member of membersToAdd) {
    await supabase
      .from('messages')
      .insert({
        conversation_id: groupId,
        sender_id: adminId,
        content: `${userMap.get(member.user_id) || 'Someone'} joined the group`,
        message_type: 'text'
      });
  }
}

// Remove member from group
async function removeMember(
  supabase: SupabaseClient,
  groupId: string,
  removerId: string,
  memberId: string
): Promise<void> {
  const isAdmin = await isGroupAdmin(supabase, groupId, removerId);
  const isSelf = removerId === memberId;

  if (!isAdmin && !isSelf) {
    throw new Error('Only admins can remove other members');
  }

  // Cannot remove the last admin
  if (!isSelf) {
    const { data: admins } = await supabase
      .from('conversation_members')
      .select('user_id')
      .eq('conversation_id', groupId)
      .eq('role', 'admin');

    const isTargetAdmin = await isGroupAdmin(supabase, groupId, memberId);
    if (isTargetAdmin && admins && admins.length <= 1) {
      throw new Error('Cannot remove the last admin');
    }
  }

  const { error } = await supabase
    .from('conversation_members')
    .delete()
    .eq('conversation_id', groupId)
    .eq('user_id', memberId);

  if (error) throw error;

  // Add system message
  const { data: user } = await supabase
    .from('users')
    .select('username')
    .eq('id', memberId)
    .single();

  await supabase
    .from('messages')
    .insert({
      conversation_id: groupId,
      sender_id: removerId,
      content: isSelf 
        ? `${user?.username || 'Someone'} left the group`
        : `${user?.username || 'Someone'} was removed from the group`,
      message_type: 'text'
    });

  // If no members left, delete the group
  const { data: remainingMembers } = await supabase
    .from('conversation_members')
    .select('id')
    .eq('conversation_id', groupId);

  if (!remainingMembers || remainingMembers.length === 0) {
    await supabase
      .from('conversations')
      .delete()
      .eq('id', groupId);
  }
}

// Leave group
async function leaveGroup(
  supabase: SupabaseClient,
  groupId: string,
  userId: string
): Promise<void> {
  return removeMember(supabase, groupId, userId, userId);
}

// Update group info
async function updateGroup(
  supabase: SupabaseClient,
  groupId: string,
  userId: string,
  updates: { group_name?: string; group_description?: string; avatar_url?: string }
): Promise<void> {
  if (!await isGroupAdmin(supabase, groupId, userId)) {
    throw new Error('Only admins can update group info');
  }

  const updateData: Record<string, any> = {};
  
  if (updates.group_name !== undefined) {
    if (updates.group_name.trim().length === 0) {
      throw new Error('Group name cannot be empty');
    }
    updateData.conversation_name = updates.group_name.trim();
  }
  
  if (updates.group_description !== undefined) {
    updateData.description = updates.group_description;
  }
  
  if (updates.avatar_url !== undefined) {
    updateData.avatar_url = updates.avatar_url;
  }

  const { error } = await supabase
    .from('conversations')
    .update(updateData)
    .eq('id', groupId);

  if (error) throw error;
}

// Promote member to admin
async function promoteMember(
  supabase: SupabaseClient,
  groupId: string,
  adminId: string,
  memberId: string
): Promise<void> {
  if (!await isGroupAdmin(supabase, groupId, adminId)) {
    throw new Error('Only admins can promote members');
  }

  const { error } = await supabase
    .from('conversation_members')
    .update({ role: 'admin' })
    .eq('conversation_id', groupId)
    .eq('user_id', memberId);

  if (error) throw error;

  // Add system message
  const { data: user } = await supabase
    .from('users')
    .select('username')
    .eq('id', memberId)
    .single();

  await supabase
    .from('messages')
    .insert({
      conversation_id: groupId,
      sender_id: adminId,
      content: `${user?.username || 'Someone'} is now an admin`,
      message_type: 'text'
    });
}

// Get group members
async function getGroupMembers(
  supabase: SupabaseClient,
  groupId: string,
  userId: string
): Promise<any[]> {
  if (!await isGroupMember(supabase, groupId, userId)) {
    throw new Error('Access denied');
  }

  const { data, error } = await supabase
    .from('conversation_members')
    .select(`
      id,
      user_id,
      role,
      joined_at,
      muted,
      user:user_id (
        id,
        username,
        avatar_url,
        is_online,
        last_seen
      )
    `)
    .eq('conversation_id', groupId)
    .order('joined_at', { ascending: true });

  if (error) throw error;

  return data || [];
}

// Mute/unmute group
async function muteGroup(
  supabase: SupabaseClient,
  groupId: string,
  userId: string,
  muted: boolean
): Promise<void> {
  const { error } = await supabase
    .from('conversation_members')
    .update({ muted })
    .eq('conversation_id', groupId)
    .eq('user_id', userId);

  if (error) throw error;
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
      case 'create_group': {
        if (!body.group_name) {
          return new Response(
            JSON.stringify({ error: 'Group name is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const result = await createGroup(
          supabase,
          user.id,
          body.group_name,
          body.group_description,
          body.avatar_url,
          body.member_ids || []
        );
        return new Response(
          JSON.stringify(result),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'add_members': {
        if (!body.group_id || !isValidUUID(body.group_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid group_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!body.member_ids || !Array.isArray(body.member_ids) || body.member_ids.length === 0) {
          return new Response(
            JSON.stringify({ error: 'member_ids array is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await addMembers(supabase, body.group_id, user.id, body.member_ids);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'remove_member': {
        if (!body.group_id || !isValidUUID(body.group_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid group_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!body.member_id || !isValidUUID(body.member_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid member_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await removeMember(supabase, body.group_id, user.id, body.member_id);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'leave_group': {
        if (!body.group_id || !isValidUUID(body.group_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid group_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await leaveGroup(supabase, body.group_id, user.id);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'update_group': {
        if (!body.group_id || !isValidUUID(body.group_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid group_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await updateGroup(supabase, body.group_id, user.id, {
          group_name: body.group_name,
          group_description: body.group_description,
          avatar_url: body.avatar_url
        });
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'promote_member': {
        if (!body.group_id || !isValidUUID(body.group_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid group_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!body.member_id || !isValidUUID(body.member_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid member_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await promoteMember(supabase, body.group_id, user.id, body.member_id);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'get_members': {
        if (!body.group_id || !isValidUUID(body.group_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid group_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const members = await getGroupMembers(supabase, body.group_id, user.id);
        return new Response(
          JSON.stringify({ members }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'mute_group': {
        if (!body.group_id || !isValidUUID(body.group_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid group_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await muteGroup(supabase, body.group_id, user.id, body.muted ?? true);
        return new Response(
          JSON.stringify({ success: true }),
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
