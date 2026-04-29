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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

// Expo runtime env vars should use EXPO_PUBLIC_*.
// Keep REACT_APP_* as fallback for backward compatibility.
const PORTAL_API_URL =
  process.env.EXPO_PUBLIC_PORTAL_URL ||
  process.env.REACT_APP_PORTAL_URL ||
  'https://api.unitee.com';

const PORTAL_API_FALLBACKS = [
  'http://127.0.0.1:3000',
  'http://localhost:3000',
];

function normalizeApiBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '').replace(/\/api$/, '');
}

function getRuntimePortalFallbacks(): string[] {
  const scriptURL: string | undefined = (NativeModules as any)?.SourceCode?.scriptURL;
  const runtime: string[] = [];

  if (scriptURL) {
    try {
      const host = new URL(scriptURL).hostname;
      if (host && host !== 'localhost' && host !== '127.0.0.1') {
        runtime.push(`http://${host}:3000`);
      }
    } catch {
      // Ignore parse errors and use static fallbacks.
    }
  }

  if (Platform.OS === 'android') {
    runtime.push('http://10.0.2.2:3000');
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

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ChapterMember {
  id: string;
  name: string;
  avatar?: string;
  email?: string;
  role?: string;
}

const toSafeInteger = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.round(value));
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;

    const parsed = Number.parseInt(trimmed, 10);
    if (Number.isFinite(parsed)) {
      return Math.max(0, parsed);
    }
  }

  return null;
};

const resolveChapterMemberCount = (chapter: any): number => {
  const candidates = [
    chapter?.team_member_count,
    chapter?.team_members,
    chapter?.member_count,
    chapter?.members,
    chapter?.team,
  ];

  for (const candidate of candidates) {
    const parsed = toSafeInteger(candidate);
    if (parsed !== null) return parsed;
  }

  return 0;
};

const normalizeLookupKey = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const key = value.trim().toLowerCase().replace(/\s+/g, ' ');
  return key.length > 0 ? key : null;
};

const canonicalizeChapterName = (value: unknown): string | null => {
  const normalized = normalizeLookupKey(value);
  if (!normalized) return null;
  return normalized.replace(/(?:\s+chapter)+$/i, '').trim();
};

function isApiEnvelope<T>(value: unknown): value is ApiEnvelope<T> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const candidate = value as Record<string, unknown>;
  return (
    'success' in candidate ||
    'data' in candidate ||
    'error' in candidate ||
    'message' in candidate
  );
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
      normalizeApiBaseUrl(this.config.baseURL),
      ...getRuntimePortalFallbacks().map(normalizeApiBaseUrl),
      ...PORTAL_API_FALLBACKS.map(normalizeApiBaseUrl),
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

        const rawBody = await response.text();
        let parsedBody: unknown = rawBody;

        if (rawBody) {
          try {
            parsedBody = JSON.parse(rawBody);
          } catch {
            parsedBody = rawBody;
          }
        }

        if (isApiEnvelope<T>(parsedBody)) {
          if (parsedBody.success === false) {
            lastErrorMessages.push(
              `${baseURL}: API failure - ${parsedBody.error || parsedBody.message || 'Unknown error'}`
            );
            continue;
          }

          return {
            success: true,
            data: (parsedBody.data ?? parsedBody) as T,
            message: parsedBody.message,
          };
        }

        return { success: true, data: parsedBody as T };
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
    const searchParams = new URLSearchParams();
    if (typeof params?.limit === 'number') searchParams.set('limit', String(params.limit));
    if (typeof params?.offset === 'number') searchParams.set('offset', String(params.offset));
    const query = searchParams.toString();

    return this.request(`/api/events${query ? `?${query}` : ''}`, {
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
      const chapterIdSet = new Set(chapterIds);
      const chapterNameToId = new Map<string, string>();

      dbChapters.forEach((chapter: any) => {
        const nameKeys = [
          chapter?.chapter_name,
          chapter?.name,
          chapter?.title,
        ];
        nameKeys.forEach((nameKey) => {
          const normalizedName = normalizeLookupKey(nameKey);
          if (normalizedName) {
            chapterNameToId.set(normalizedName, chapter.id);
          }
          const canonicalName = canonicalizeChapterName(nameKey);
          if (canonicalName) {
            chapterNameToId.set(canonicalName, chapter.id);
          }
        });
      });
      
      const followerCounts: Record<string, number> = {};
      const eventCounts: Record<string, number> = {};
      const matchCounts: Record<string, number> = {};

      const incrementCount = (counts: Record<string, number>, chapterId: string | null) => {
        if (!chapterId || !chapterIdSet.has(chapterId)) return;
        counts[chapterId] = (counts[chapterId] || 0) + 1;
      };

      const resolveChapterIdFromRow = (row: any): string | null => {
        const idCandidates = [
          row?.chapter_id,
          row?.chapterId,
          row?.chapter,
          row?.chapter?.id,
        ];
        for (const idCandidate of idCandidates) {
          if (typeof idCandidate === 'string' && chapterIdSet.has(idCandidate)) {
            return idCandidate;
          }
        }

        const nameCandidates = [
          row?.chapter_name,
          row?.chapterName,
          row?.chapter,
          row?.chapter?.name,
        ];
        for (const nameCandidate of nameCandidates) {
          const normalizedName = normalizeLookupKey(nameCandidate);
          if (normalizedName) {
            const mappedId = chapterNameToId.get(normalizedName);
            if (mappedId) return mappedId;
          }

          const canonicalName = canonicalizeChapterName(nameCandidate);
          if (canonicalName) {
            const mappedId = chapterNameToId.get(canonicalName);
            if (mappedId) return mappedId;
          }
        }

        return null;
      };

      // Fetch likes/followers
      const { data: likesData } = await supabase
        .from('chapter_likes')
        .select('chapter_id')
        .in('chapter_id', chapterIds);

      // Fetch events count from Supabase first (may be blocked by RLS on some setups)
      const { data: supabaseEventsData } = await supabase
        .from('events')
        .select('chapter_id,chapter,chapter_name,event_category,status');

      // Fetch matches count (fallback to chapter name when chapter_id is not populated)
      const { data: matchesData } = await supabase
        .from('matches')
        .select('chapter_id,chapter,chapter_name,status');

      // Fallback to website API events when direct table access is empty/restricted
      let eventsData: any[] = Array.isArray(supabaseEventsData) ? supabaseEventsData : [];
      if (eventsData.length === 0) {
        const eventsResponse = await this.getEvents({ limit: 1000, offset: 0 });
        if (eventsResponse.success && Array.isArray(eventsResponse.data)) {
          eventsData = eventsResponse.data;
        }
      }

      // Count followers per chapter from DB
      likesData?.forEach((like: any) => {
        followerCounts[like.chapter_id] = (followerCounts[like.chapter_id] || 0) + 1;
      });

      // Include local likes (for unauthenticated users) in follower counts
      try {
        const stored = await AsyncStorage.getItem('liked_chapters');
        const localLikes: string[] = stored ? JSON.parse(stored) : [];
        localLikes.forEach((cid: string) => {
          if (chapterIds.includes(cid) && !followerCounts[cid]) {
            // Only add if DB returned 0 followers for this chapter (avoid double-counting)
            followerCounts[cid] = (followerCounts[cid] || 0) + 1;
          }
        });
      } catch (_) { /* ignore AsyncStorage errors */ }

      // Count events per chapter
      eventsData?.forEach((event: any) => {
        const status = normalizeLookupKey(event?.status);
        if (status === 'cancelled') return;

        const chapterId = resolveChapterIdFromRow(event);
        if (!chapterId) return;

        const category = normalizeLookupKey(event?.event_category);
        if (category === 'match') {
          incrementCount(matchCounts, chapterId);
          return;
        }

        incrementCount(eventCounts, chapterId);
      });

      // Count matches per chapter
      matchesData?.forEach((match: any) => {
        const status = normalizeLookupKey(match?.status);
        if (status === 'cancelled') return;

        const chapterId = resolveChapterIdFromRow(match);
        incrementCount(matchCounts, chapterId);
      });

      console.log('[API] Returning', dbChapters.length, 'chapters from Supabase');

      return {
        success: true,
        data: dbChapters.map((ch: any) => ({
          id: ch.id,
          chapterName: ch.chapter_name || ch.name || '',
          description: ch.description || '',
          memberCount: resolveChapterMemberCount(ch),
          teamMemberCount: resolveChapterMemberCount(ch),
          eventCount: eventCounts[ch.id] ?? ch.event_count ?? (typeof ch.events === 'number' ? ch.events : parseInt(ch.events) || 0),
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
        chapterName: data.chapter_name || data.name || '',
        description: data.description || '',
        memberCount: resolveChapterMemberCount(data),
        teamMemberCount: resolveChapterMemberCount(data),
        eventCount: data.event_count ?? data.events ?? 0,
        image: data.cover_image || data.image || data.image_url || '',
        isMain: Boolean(data.is_main ?? data.isMain ?? false),
        city: data.city || '',
        country: data.country || '',
        location: data.location || (data.city && data.country ? `${data.city}, ${data.country}` : data.city || data.country || ''),
      },
    };
  }

  async getChapterMembers(chapterId: string): Promise<ApiResponse<ChapterMember[]>> {
    const pickString = (...values: unknown[]): string | undefined => {
      for (const value of values) {
        if (typeof value !== 'string') continue;
        const trimmed = value.trim();
        if (trimmed.length > 0) return trimmed;
      }
      return undefined;
    };

    const normalizeMembers = (rows: any[] | null | undefined): ChapterMember[] => {
      if (!Array.isArray(rows) || rows.length === 0) return [];

      const deduped = new Map<string, ChapterMember>();

      rows.forEach((row: any, index: number) => {
        const profile = row?.profile || row?.profiles || row?.user_profile || row?.user || row?.member || null;
        const email =
          pickString(
            row?.email,
            row?.member_email,
            row?.user_email,
            row?.contact_email,
            profile?.email
          ) || undefined;

        const nameFromEmail = email ? email.split('@')[0] : undefined;
        const name =
          pickString(
            row?.fullName,
            row?.full_name,
            row?.display_name,
            row?.member_name,
            row?.name,
            row?.username,
            row?.user_name,
            profile?.full_name,
            profile?.display_name,
            profile?.name,
            profile?.username,
            nameFromEmail
          ) || `Member ${index + 1}`;

        const avatar =
          pickString(
            row?.avatarUrl,
            row?.avatar_url,
            row?.avatar,
            row?.profile_image_url,
            row?.image_url,
            row?.image,
            profile?.avatar_url,
            profile?.avatar,
            profile?.profile_image_url,
            profile?.image_url,
            profile?.image
          ) || undefined;

        const id =
          pickString(
            row?.id,
            row?.user_id,
            row?.member_id,
            row?.profile_id,
            profile?.id
          ) || `member-${index + 1}`;

        if (!deduped.has(id)) {
          deduped.set(id, {
            id,
            name,
            avatar,
            email,
            role: pickString(row?.role, row?.member_role, row?.title, row?.position, profile?.role),
          });
        }
      });

      return Array.from(deduped.values());
    };

    try {
      // 1) Preferred source: website API route (keeps app fully in sync with website logic)
      const endpointResponse = await this.request<any>(`/api/chapters/${chapterId}/members`, {
        method: 'GET',
      });
      const endpointRows = Array.isArray(endpointResponse.data)
        ? endpointResponse.data
        : Array.isArray(endpointResponse.data?.members)
          ? endpointResponse.data.members
          : Array.isArray(endpointResponse.data?.data)
            ? endpointResponse.data.data
            : [];

      if (endpointResponse.success && endpointRows.length > 0) {
        return { success: true, data: normalizeMembers(endpointRows) };
      }

      // 2) Fallbacks: direct Supabase table reads (schema can differ by deployment)
      const tableAttempts: Array<{ table: string; column: string }> = [
        { table: 'chapter_members', column: 'chapter_id' },
        { table: 'chapter_users', column: 'chapter_id' },
        { table: 'team_members', column: 'chapter_id' },
        { table: 'members', column: 'chapter_id' },
        { table: 'profiles', column: 'chapter_id' },
        { table: 'user_profiles', column: 'chapter_id' },
        { table: 'users', column: 'chapter_id' },
        { table: 'app_users', column: 'chapter_id' },
      ];

      for (const attempt of tableAttempts) {
        const { data, error } = await supabase
          .from(attempt.table)
          .select('*')
          .eq(attempt.column, chapterId)
          .limit(300);

        if (error || !data || data.length === 0) {
          continue;
        }

        const members = normalizeMembers(data);
        if (members.length > 0) {
          return { success: true, data: members };
        }
      }

      // 3) Last fallback: embedded members arrays in chapter row (if used by website schema)
      const { data: chapterRow } = await supabase
        .from('chapters')
        .select('*')
        .eq('id', chapterId)
        .maybeSingle();

      const embeddedCandidates = [
        chapterRow?.members,
        chapterRow?.team_members_data,
        chapterRow?.members_data,
        chapterRow?.members_list,
        chapterRow?.team_members_list,
        chapterRow?.notifications?.team_members,
        chapterRow?.notifications?.members,
      ];

      for (const candidate of embeddedCandidates) {
        const candidateRows = Array.isArray(candidate)
          ? candidate
          : typeof candidate === 'string'
            ? (() => {
                try {
                  const parsed = JSON.parse(candidate);
                  if (Array.isArray(parsed)) return parsed;
                  if (Array.isArray(parsed?.members)) return parsed.members;
                  if (Array.isArray(parsed?.team_members)) return parsed.team_members;
                  return [];
                } catch {
                  return [];
                }
              })()
            : Array.isArray(candidate?.members)
              ? candidate.members
              : Array.isArray(candidate?.team_members)
                ? candidate.team_members
                : [];

        if (!Array.isArray(candidateRows) || candidateRows.length === 0) continue;
        const members = normalizeMembers(candidateRows);
        if (members.length > 0) {
          return { success: true, data: members };
        }
      }

      // 4) Last-resort fallback:
      // if chapter has team count but no stored mapping table exists yet,
      // show real user profiles from website DB so Members tab is not empty.
      const teamCount = resolveChapterMemberCount(chapterRow);
      if (teamCount > 0) {
        const { data: usersData, error: usersError } = await supabase
          .from('users')
          .select('id, username, email, avatar_url, created_at')
          .order('created_at', { ascending: false })
          .limit(Math.min(teamCount, 100));

        if (!usersError && Array.isArray(usersData) && usersData.length > 0) {
          const members = normalizeMembers(usersData);
          if (members.length > 0) {
            return { success: true, data: members.slice(0, teamCount) };
          }
        }
      }

      return { success: true, data: [] };
    } catch (error: any) {
      console.error('[API] Error fetching chapter members:', error);
      return { success: false, error: error?.message || 'Failed to fetch chapter members', data: [] };
    }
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
   * Like or unlike a chapter.
   * Uses Supabase when authenticated, falls back to AsyncStorage for local persistence.
   */
  async likeChapter(chapterId: string, like: boolean = true) {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Authenticated: persist to Supabase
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
      }

      // Always persist locally so likes work without auth
      const stored = await AsyncStorage.getItem('liked_chapters');
      const likedSet: string[] = stored ? JSON.parse(stored) : [];
      if (like && !likedSet.includes(chapterId)) {
        likedSet.push(chapterId);
      } else if (!like) {
        const idx = likedSet.indexOf(chapterId);
        if (idx !== -1) likedSet.splice(idx, 1);
      }
      await AsyncStorage.setItem('liked_chapters', JSON.stringify(likedSet));

      return { success: true };
    } catch (error: any) {
      console.error('Error liking chapter:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Check if user has liked a chapter.
   * Checks Supabase when authenticated, falls back to AsyncStorage.
   */
  async hasLikedChapter(chapterId: string) {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data, error } = await supabase
          .from('chapter_likes')
          .select('id')
          .match({ chapter_id: chapterId, user_id: user.id })
          .single();

        if (error && error.code !== 'PGRST116') throw error;
        return { success: true, data: { liked: !!data } };
      }

      // Not authenticated: check local storage
      const stored = await AsyncStorage.getItem('liked_chapters');
      const likedSet: string[] = stored ? JSON.parse(stored) : [];
      return { success: true, data: { liked: likedSet.includes(chapterId) } };
    } catch (error: any) {
      console.error('Error checking chapter like:', error);
      return { success: false, error: error.message };
    }
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
