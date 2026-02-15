/**
 * API Service - Handles all communication with the Unitee Portal Backend
 *
 * This service provides methods to fetch:
 * - Announcements
 * - Events
 * - Chapter updates
 * - User data
 * - And more
 */
import { NativeModules, Platform } from 'react-native';
import { supabase } from './supabase';

// Expo runtime env vars should use EXPO_PUBLIC_*.
// Keep REACT_APP_* as fallback for backward compatibility.
const PORTAL_API_URL =
  process.env.EXPO_PUBLIC_PORTAL_URL ||
  process.env.REACT_APP_PORTAL_URL ||
  'https://api.unitee.com';

const PORTAL_API_FALLBACKS = [
  'http://127.0.0.1:3000/api',
  'http://localhost:3000/api',
];

function getRuntimePortalFallbacks(): string[] {
  const scriptURL: string | undefined = (NativeModules as any)?.SourceCode?.scriptURL;
  const runtime: string[] = [];

  if (scriptURL) {
    try {
      const host = new URL(scriptURL).hostname;
      if (host && host !== 'localhost' && host !== '127.0.0.1') {
        runtime.push(`http://${host}:3000/api`);
      }
    } catch {
      // Ignore parse errors and use static fallbacks.
    }
  }

  if (Platform.OS === 'android') {
    runtime.push('http://10.0.2.2:3000/api');
  }

  return runtime;
}

interface ApiConfig {
  baseURL: string;
  timeout: number;
  headers: Record<string, string>;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class ApiService {
  private config: ApiConfig;

  constructor() {
    this.config = {
      baseURL: PORTAL_API_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    };
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const urlsToTry = [
      this.config.baseURL,
      ...getRuntimePortalFallbacks(),
      ...PORTAL_API_FALLBACKS,
    ];

    const lastErrorMessages: string[] = [];

    for (const baseURL of urlsToTry) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

        const response = await fetch(`${baseURL}${endpoint}`, {
          ...options,
          headers: {
            ...this.config.headers,
            ...(options.headers || {}),
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorText = await response.text();
          lastErrorMessages.push(`${baseURL}: HTTP ${response.status} - ${errorText}`);
          continue;
        }

        const data = await response.json();
        return { success: true, data };
      } catch (error: any) {
        if (error.name === 'AbortError') {
          lastErrorMessages.push(`${baseURL}: Request timeout`);
        } else {
          lastErrorMessages.push(`${baseURL}: ${error.message}`);
        }
      }
    }

    return {
      success: false,
      error: `All endpoints failed: ${lastErrorMessages.join('; ')}`,
    };
  }

  // ── ANNOUNCEMENTS ──
  async getAnnouncements(params?: { limit?: number; offset?: number }): Promise<ApiResponse<any[]>> {
    return this.request('/api/announcements', {
      method: 'GET',
    });
  }

  async getAnnouncement(id: string): Promise<ApiResponse<any>> {
    return this.request(`/api/announcements/${id}`, {
      method: 'GET',
    });
  }

  // ── APP CONFIG ──
  async getAppConfig(): Promise<ApiResponse<any>> {
    return this.request('/api/app/config', {
      method: 'GET',
    });
  }

  // ── EVENTS ──
  async getEvents(params?: { limit?: number; offset?: number }): Promise<ApiResponse<any[]>> {
    return this.request('/api/events', {
      method: 'GET',
    });
  }

  async getEvent(id: string): Promise<ApiResponse<any>> {
    return this.request(`/api/events/${id}`, {
      method: 'GET',
    });
  }

  async rsvpEvent(eventId: string, attending: boolean): Promise<ApiResponse<any>> {
    return this.request(`/api/events/${eventId}/rsvp`, {
      method: 'POST',
      body: JSON.stringify({ attending }),
    });
  }

  // ── CHAPTERS ──
  /**
   * Fetch chapters directly from Supabase
   * (Website uses Server Components, so we fetch directly from DB)
   */
  async getChapters() {
    console.log('[API] Fetching chapters from Supabase...');
    console.log('[API] Supabase URL:', process.env.EXPO_PUBLIC_SUPABASE_URL);
    
    try {
      // First, check if we can access the chapters table at all
      const { count, error: countError } = await supabase
        .from('chapters')
        .select('*', { count: 'exact', head: true });
      
      console.log('[API] Chapters table count:', count, 'error:', countError?.message);

      // Fetch chapters from Supabase - try without visible filter first
      let query = supabase
        .from('chapters')
        .select('*')
        .order('created_at', { ascending: false });
      
      const { data: dbChapters, error: chaptersError } = await query;

      console.log('[API] Supabase chapters:', dbChapters?.length || 0, 'error:', chaptersError?.message);
      
      if (chaptersError) {
        console.error('[API] Supabase error details:', chaptersError);
        // Check if it's an RLS error
        if (chaptersError.message?.includes('row-level security')) {
          console.error('[API] RLS policy blocking access to chapters table');
        }
        throw chaptersError;
      }

      if (!dbChapters || dbChapters.length === 0) {
        console.log('[API] No chapters found in database');
        // Try to check if table exists and has data
        const { data: allData, error: allError } = await supabase
          .from('chapters')
          .select('id', { count: 'exact' });
        console.log('[API] Total chapters in table:', allData?.length || 0, 'error:', allError?.message);
        return { success: true, data: [] };
      }
      
      console.log('[API] Found', dbChapters.length, 'chapters');
      console.log('[API] First chapter sample:', {
        chapter_name: dbChapters[0]?.chapter_name,
        id: dbChapters[0]?.id,
        city: dbChapters[0]?.city,
        country: dbChapters[0]?.country,
      });

      // Log all chapter names
      console.log('[API] All chapters:', dbChapters.map((c: any) => c.chapter_name));

      // Fetch stats for all chapters
      const chapterIds = dbChapters.map(ch => ch.id);
      
      const followerCounts: Record<string, number> = {};
      const eventCounts: Record<string, number> = {};
      const matchCounts: Record<string, number> = {};

      // Fetch likes/followers
      const { data: likesData } = await supabase
        .from('chapter_likes')
        .select('chapter_id')
        .in('chapter_id', chapterIds);

      // Fetch events count
      const { data: eventsData } = await supabase
        .from('events')
        .select('chapter_id')
        .in('chapter_id', chapterIds)
        .neq('status', 'cancelled');

      // Fetch matches count
      const { data: matchesData } = await supabase
        .from('matches')
        .select('chapter_id')
        .in('chapter_id', chapterIds)
        .neq('status', 'cancelled');

      // Count followers per chapter
      likesData?.forEach((like: any) => {
        followerCounts[like.chapter_id] = (followerCounts[like.chapter_id] || 0) + 1;
      });

      // Count events per chapter
      eventsData?.forEach((event: any) => {
        eventCounts[event.chapter_id] = (eventCounts[event.chapter_id] || 0) + 1;
      });

      // Count matches per chapter
      matchesData?.forEach((match: any) => {
        matchCounts[match.chapter_id] = (matchCounts[match.chapter_id] || 0) + 1;
      });

      console.log('[API] Returning', dbChapters.length, 'chapters from Supabase');

      return {
        success: true,
        data: dbChapters.map((ch: any) => ({
          id: ch.id,
          chapterName: ch.chapter_name || '',
          description: ch.description || '',
          memberCount: ch.team_member_count ?? ch.team_members ?? ch.member_count ?? ch.members ?? 0,
          teamMemberCount: ch.team_member_count ?? ch.team_members ?? 0,
          eventCount: eventCounts[ch.id] ?? ch.event_count ?? ch.events ?? 0,
          followerCount: followerCounts[ch.id] ?? ch.follower_count ?? 0,
          matchCount: matchCounts[ch.id] ?? ch.match_count ?? 0,
          image: ch.cover_image || ch.image || ch.image_url || '',
          isMain: Boolean(ch.is_main ?? ch.isMain ?? false),
          city: ch.city || '',
          country: ch.country || '',
          location: ch.location || (ch.city && ch.country ? `${ch.city}, ${ch.country}` : ch.city || ch.country || ''),
        })),
      };
    } catch (error) {
      console.error('[API] Error fetching chapters:', error);
      return { success: false, error: String(error), data: [] };
    }
  }

  async getChapter(id: string) {
    const { data, error } = await supabase
      .from('chapters')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return {
      success: true,
      data: {
        id: data.id,
        chapterName: data.chapter_name || '',
        description: data.description || '',
        memberCount: data.team_member_count ?? data.team_members ?? data.member_count ?? data.members ?? 0,
        teamMemberCount: data.team_member_count ?? data.team_members ?? 0,
        eventCount: data.event_count ?? data.events ?? 0,
        image: data.cover_image || data.image || data.image_url || '',
        isMain: Boolean(data.is_main ?? data.isMain ?? false),
        city: data.city || '',
        country: data.country || '',
        location: data.location || (data.city && data.country ? `${data.city}, ${data.country}` : data.city || data.country || ''),
      },
    };
  }

  async getChapterAnnouncements(chapterId: string) {
    return this.request(`/api/chapters/${chapterId}/announcements`, {
      method: 'GET',
    });
  }

  // ── USER ──
  async getUserProfile(): Promise<ApiResponse<any>> {
    return this.request('/api/app/user/profile', {
      method: 'GET',
    });
  }

  async updateUserProfile(data: Record<string, any>): Promise<ApiResponse<any>> {
    return this.request('/api/app/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // ── NOTIFICATIONS ──
  async getNotifications(unreadOnly: boolean = false): Promise<ApiResponse<any[]>> {
    return this.request(`/api/app/notifications?unread=${unreadOnly}`, {
      method: 'GET',
    });
  }

  async markNotificationAsRead(notificationId: string): Promise<ApiResponse<any>> {
    return this.request(`/api/app/notifications/${notificationId}/read`, {
      method: 'POST',
    });
  }

  // ── CHAT ──
  async getChats(params?: { limit?: number; offset?: number }): Promise<ApiResponse<any[]>> {
    return this.request('/api/app/chats', {
      method: 'GET',
    });
  }

  async getChatMessages(
    chatId: string,
    params?: { limit?: number; offset?: number }
  ): Promise<ApiResponse<any[]>> {
    return this.request(`/api/app/chats/${chatId}/messages`, {
      method: 'GET',
    });
  }

  async sendMessage(chatId: string, message: string): Promise<ApiResponse<any>> {
    return this.request(`/api/app/chats/${chatId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  // ── AUTH ──
  async login(email: string, password: string) {
    return this.request('/api/app/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(email: string, password: string, fullName?: string) {
    return this.request('/api/app/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName }),
    });
  }

  async logout() {
    return this.request('/api/app/auth/logout', {
      method: 'POST',
    });
  }

  async refreshToken(refreshToken: string) {
    return this.request('/api/app/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  }

  /**
   * Like or unlike a chapter
   */
  async likeChapter(chapterId: string, like: boolean = true) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      if (like) {
        const { error } = await supabase
          .from('chapter_likes')
          .upsert({ 
            chapter_id: chapterId, 
            user_id: user.id,
            created_at: new Date().toISOString()
          }, { 
            onConflict: 'chapter_id,user_id',
            ignoreDuplicates: true 
          });
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('chapter_likes')
          .delete()
          .match({ chapter_id: chapterId, user_id: user.id });
        
        if (error) throw error;
      }

      return { success: true };
    } catch (error: any) {
      console.error('Error liking chapter:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Check if user has liked a chapter
   */
  async hasLikedChapter(chapterId: string) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return { success: true, data: { liked: false } };
      }

      const { data, error } = await supabase
        .from('chapter_likes')
        .select('id')
        .match({ chapter_id: chapterId, user_id: user.id })
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return { success: true, data: { liked: !!data } };
    } catch (error: any) {
      console.error('Error checking chapter like:', error);
      return { success: false, error: error.message };
    }
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
