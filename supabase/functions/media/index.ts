// ============================================================================
// MEDIA UPLOAD/DOWNLOAD EDGE FUNCTION
// Handles file uploads, downloads, and signed URL generation
// ============================================================================

import { createClient, SupabaseClient } from 'npm:@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// File size limits (bytes)
const FILE_SIZE_LIMITS = {
  photo: 10 * 1024 * 1024,      // 10MB
  video: 50 * 1024 * 1024,      // 50MB
  voice: 5 * 1024 * 1024,       // 5MB
  file: 20 * 1024 * 1024,       // 20MB
};

// Allowed MIME types
const ALLOWED_TYPES: Record<string, string[]> = {
  photo: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  video: ['video/mp4', 'video/quicktime', 'video/webm'],
  voice: ['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/aac'],
  file: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'application/zip'
  ],
};

interface RequestBody {
  action: 'get_upload_url' | 'get_download_url' | 'delete_file' | 'process_link';
  conversation_id?: string;
  message_id?: string;
  file_type?: 'photo' | 'video' | 'file' | 'voice';
  file_name?: string;
  file_size?: number;
  mime_type?: string;
  file_path?: string;
  url?: string;
}

function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

function sanitizeFilename(filename: string): string {
  // Remove path traversal attempts
  let clean = filename.replace(/\.\.\//g, '');
  // Remove leading slashes
  clean = clean.replace(/^\/+/, '');
  // Replace spaces with underscores
  clean = clean.replace(/\s+/g, '_');
  // Remove special characters
  clean = clean.replace(/[^a-zA-Z0-9_\-\.]/g, '');
  return clean;
}

function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? parts.pop()?.toLowerCase() || '' : '';
}

function validateFile(
  fileType: 'photo' | 'video' | 'file' | 'voice',
  mimeType: string,
  fileSize: number
): { valid: boolean; error?: string } {
  // Check file type
  if (!ALLOWED_TYPES[fileType]?.includes(mimeType)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${ALLOWED_TYPES[fileType].join(', ')}`
    };
  }

  // Check file size
  if (fileSize > FILE_SIZE_LIMITS[fileType]) {
    return {
      valid: false,
      error: `File too large. Max size: ${FILE_SIZE_LIMITS[fileType] / (1024 * 1024)}MB`
    };
  }

  return { valid: true };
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

// Generate storage path
function generateStoragePath(
  conversationId: string,
  messageId: string,
  fileType: string,
  filename: string
): string {
  const ext = getFileExtension(filename);
  const cleanName = sanitizeFilename(filename.replace(/\.[^.]+$/, ''));
  return `chat/${fileType}s/${conversationId}/${messageId}/${messageId}-${cleanName}.${ext}`;
}

// Get signed upload URL
async function getUploadUrl(
  supabase: SupabaseClient,
  userId: string,
  conversationId: string,
  messageId: string,
  fileType: 'photo' | 'video' | 'file' | 'voice',
  fileName: string,
  fileSize: number,
  mimeType: string
): Promise<{ upload_url: string; file_path: string }> {
  // Validate membership
  if (!await isConversationMember(supabase, conversationId, userId)) {
    throw new Error('Access denied');
  }

  // Validate file
  const validation = validateFile(fileType, mimeType, fileSize);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // Generate path
  const filePath = generateStoragePath(conversationId, messageId, fileType, fileName);

  // Create signed URL for upload (10 minutes expiry)
  const { data, error } = await supabase
    .storage
    .from('chat-media')
    .createSignedUploadUrl(filePath);

  if (error) throw error;

  return {
    upload_url: data.signedUrl,
    file_path: filePath
  };
}

// Get signed download URL
async function getDownloadUrl(
  supabase: SupabaseClient,
  userId: string,
  filePath: string,
  expirationMinutes: number = 60
): Promise<{ download_url: string; expires_at: string }> {
  // Extract conversation_id from path
  const parts = filePath.split('/');
  if (parts.length < 3) {
    throw new Error('Invalid file path');
  }

  const conversationId = parts[2];

  // Validate membership
  if (!await isConversationMember(supabase, conversationId, userId)) {
    throw new Error('Access denied');
  }

  // Create signed URL
  const { data, error } = await supabase
    .storage
    .from('chat-media')
    .createSignedUrl(filePath, expirationMinutes * 60);

  if (error) throw error;

  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + expirationMinutes);

  return {
    download_url: data.signedUrl,
    expires_at: expiresAt.toISOString()
  };
}

// Delete file
async function deleteFile(
  supabase: SupabaseClient,
  userId: string,
  filePath: string
): Promise<void> {
  // Extract conversation_id from path
  const parts = filePath.split('/');
  if (parts.length < 3) {
    throw new Error('Invalid file path');
  }

  const conversationId = parts[2];

  // Validate membership
  if (!await isConversationMember(supabase, conversationId, userId)) {
    throw new Error('Access denied');
  }

  // Delete file
  const { error } = await supabase
    .storage
    .from('chat-media')
    .remove([filePath]);

  if (error) throw error;
}

// Process link metadata
async function processLink(url: string): Promise<{
  title: string;
  description: string;
  thumbnail_url: string | null;
}> {
  try {
    // Fetch the webpage
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ChatBot/1.0)'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch URL');
    }

    const html = await response.text();

    // Extract metadata using regex (simple approach)
    const titleMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']*)["']/i) ||
                        html.match(/<meta[^>]*name=["']twitter:title["'][^>]*content=["']([^"']*)["']/i) ||
                        html.match(/<title[^>]*>([^<]*)<\/title>/i);

    const descMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["']/i) ||
                       html.match(/<meta[^>]*name=["']twitter:description["'][^>]*content=["']([^"']*)["']/i) ||
                       html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);

    const imageMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']*)["']/i) ||
                        html.match(/<meta[^>]*name=["']twitter:image["'][^>]*content=["']([^"']*)["']/i);

    return {
      title: titleMatch?.[1]?.trim() || url,
      description: descMatch?.[1]?.trim() || '',
      thumbnail_url: imageMatch?.[1] || null
    };

  } catch (error) {
    console.error('Error processing link:', error);
    return {
      title: url,
      description: '',
      thumbnail_url: null
    };
  }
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
      case 'get_upload_url': {
        if (!body.conversation_id || !isValidUUID(body.conversation_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid conversation_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!body.message_id || !isValidUUID(body.message_id)) {
          return new Response(
            JSON.stringify({ error: 'Invalid message_id' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!body.file_type || !['photo', 'video', 'file', 'voice'].includes(body.file_type)) {
          return new Response(
            JSON.stringify({ error: 'Invalid file_type' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (!body.file_name || !body.mime_type || !body.file_size) {
          return new Response(
            JSON.stringify({ error: 'file_name, mime_type, and file_size required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const result = await getUploadUrl(
          supabase,
          user.id,
          body.conversation_id,
          body.message_id,
          body.file_type,
          body.file_name,
          body.file_size,
          body.mime_type
        );

        return new Response(
          JSON.stringify(result),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'get_download_url': {
        if (!body.file_path) {
          return new Response(
            JSON.stringify({ error: 'file_path required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const result = await getDownloadUrl(supabase, user.id, body.file_path);
        return new Response(
          JSON.stringify(result),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'delete_file': {
        if (!body.file_path) {
          return new Response(
            JSON.stringify({ error: 'file_path required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        await deleteFile(supabase, user.id, body.file_path);
        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'process_link': {
        if (!body.url) {
          return new Response(
            JSON.stringify({ error: 'url required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const result = await processLink(body.url);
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
