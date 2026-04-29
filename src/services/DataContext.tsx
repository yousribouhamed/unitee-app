/**
 * DataContext - Manages all shared app data from the portal
 *
 * This context syncs announcements, events, chapters, and other data
 * from the portal and makes it available throughout the app.
 */

import React, { createContext, useState, useCallback, useEffect, useRef, ReactNode } from 'react';
import apiService from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

// Types
export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  image?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  chapter: string;
  chapterId?: string;
  league?: string;
  attendees: number;
  maxSignups?: number;
  eventType?: 'match' | 'general' | string;
  image?: string;
  isAttending?: boolean;
  teamA?: string;
  teamB?: string;
  teamALogo?: string;
  teamBLogo?: string;
  dedicatedChatEnabled?: boolean;
}

export interface Chapter {
  id: string;
  chapterName: string;
  description: string;
  memberCount: number;
  teamMemberCount?: number;
  eventCount: number;
  followerCount?: number;
  matchCount?: number;
  image?: string;
  localImage?: any;
  isMain?: boolean;
  city?: string;
  country?: string;
  location?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'announcement' | 'event' | 'message' | 'system';
  read: boolean;
  createdAt: string;
  relatedId?: string; // ID of the related announcement/event/chat
}

interface DataContextType {
  // State
  announcements: Announcement[];
  events: Event[];
  chapters: Chapter[];
  notifications: Notification[];
  unreadNotificationCount: number;

  // Loading states
  isLoadingAnnouncements: boolean;
  isLoadingEvents: boolean;
  isLoadingChapters: boolean;
  isLoadingNotifications: boolean;

  // Error states
  errorAnnouncements: string | null;
  errorEvents: string | null;
  errorChapters: string | null;
  errorNotifications: string | null;

  // Methods
  fetchAnnouncements: () => Promise<void>;
  fetchEvents: (params?: any) => Promise<void>;
  fetchChapters: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  setEventAttendance: (eventId: string, isAttending: boolean) => Promise<void>;
  syncAllData: () => Promise<void>;
  subscribeToChapters: () => () => void; // Returns unsubscribe function
}

const DataContext = createContext<DataContextType | undefined>(undefined);

interface DataProviderProps {
  children: ReactNode;
}

const BOOKED_EVENTS_STORAGE_KEY = 'booked_event_ids_v1';
const EVENT_ATTENDANCE_OVERRIDES_KEY = 'event_attendance_overrides_v1';

// Track recently updated events to prevent fetch from overwriting optimistic updates
const RECENT_UPDATE_THRESHOLD_MS = 30_000; // 30 seconds

const toSafeNumber = (value: unknown, fallback: number = 0): number => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return parsed;
};

const toSafeString = (value: unknown, fallback: string = ''): string => {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
};

const pickFirstString = (...values: unknown[]): string | undefined => {
  for (const value of values) {
    const safe = toSafeString(value);
    if (safe) return safe;
  }
  return undefined;
};

const normalizeEventType = (rawEvent: any): Event['eventType'] => {
  const category = toSafeString(rawEvent?.eventType || rawEvent?.event_category || rawEvent?.category).toLowerCase();
  const type = toSafeString(rawEvent?.type).toLowerCase();

  if (category.includes('match') || type.includes('match')) return 'match';
  if (category) return category;
  return 'general';
};

const normalizePortalEvent = (rawEvent: any): Event | null => {
  const id = toSafeString(rawEvent?.id || rawEvent?.event_id);
  if (!id) return null;

  const startDate = toSafeString(
    rawEvent?.startDate || rawEvent?.start_date || rawEvent?.event_date || rawEvent?.date || rawEvent?.created_at,
    new Date().toISOString()
  );
  const endDate = toSafeString(rawEvent?.endDate || rawEvent?.end_date || rawEvent?.event_date, startDate);

  const image = toSafeString(rawEvent?.image || rawEvent?.cover_image || rawEvent?.coverImage || '');
  const teamA = pickFirstString(
    rawEvent?.teamA,
    rawEvent?.team_a,
    rawEvent?.homeTeam,
    rawEvent?.home_team,
    rawEvent?.match_details?.homeTeam,
    rawEvent?.match_details?.home_team,
    rawEvent?.team1Name,
    rawEvent?.team_1_name,
    rawEvent?.team1,
    rawEvent?.team_1,
    rawEvent?.teamAName,
    rawEvent?.team_a_name,
    rawEvent?.home_team_name,
    rawEvent?.homeTeamName
  );
  const teamB = pickFirstString(
    rawEvent?.teamB,
    rawEvent?.team_b,
    rawEvent?.awayTeam,
    rawEvent?.away_team,
    rawEvent?.match_details?.awayTeam,
    rawEvent?.match_details?.away_team,
    rawEvent?.team2Name,
    rawEvent?.team_2_name,
    rawEvent?.team2,
    rawEvent?.team_2,
    rawEvent?.teamBName,
    rawEvent?.team_b_name,
    rawEvent?.away_team_name,
    rawEvent?.awayTeamName
  );
  const teamALogo = pickFirstString(
    rawEvent?.teamALogo,
    rawEvent?.team_a_logo,
    rawEvent?.homeTeamLogo,
    rawEvent?.home_team_logo,
    rawEvent?.home_logo,
    rawEvent?.homeLogo,
    rawEvent?.match_details?.homeTeamLogo,
    rawEvent?.match_details?.home_team_logo,
    rawEvent?.match_details?.homeLogo,
    rawEvent?.match_details?.home_logo,
    rawEvent?.team1Logo,
    rawEvent?.team_1_logo,
    rawEvent?.teamA?.logo,
    rawEvent?.team_a?.logo,
    rawEvent?.homeTeam?.logo,
    rawEvent?.home_team?.logo,
    rawEvent?.team1?.logo,
    rawEvent?.team_1?.logo
  );
  const teamBLogo = pickFirstString(
    rawEvent?.teamBLogo,
    rawEvent?.team_b_logo,
    rawEvent?.awayTeamLogo,
    rawEvent?.away_team_logo,
    rawEvent?.away_logo,
    rawEvent?.awayLogo,
    rawEvent?.match_details?.awayTeamLogo,
    rawEvent?.match_details?.away_team_logo,
    rawEvent?.match_details?.awayLogo,
    rawEvent?.match_details?.away_logo,
    rawEvent?.team2Logo,
    rawEvent?.team_2_logo,
    rawEvent?.teamB?.logo,
    rawEvent?.team_b?.logo,
    rawEvent?.awayTeam?.logo,
    rawEvent?.away_team?.logo,
    rawEvent?.team2?.logo,
    rawEvent?.team_2?.logo
  );
  const normalizedEventType = normalizeEventType(rawEvent);
  const explicitLeague = toSafeString(
    rawEvent?.league ||
    rawEvent?.league_name ||
    rawEvent?.competition ||
    rawEvent?.competition_name ||
    rawEvent?.match_details?.league
  );
  const league = normalizedEventType === 'match'
    ? (explicitLeague || toSafeString(rawEvent?.badge_label))
    : explicitLeague;

  return {
    id,
    title: toSafeString(rawEvent?.title || rawEvent?.name || rawEvent?.event_title, 'Untitled Event'),
    description: toSafeString(rawEvent?.description),
    startDate,
    endDate,
    location: toSafeString(rawEvent?.location || rawEvent?.venue || rawEvent?.address),
    chapter: toSafeString(rawEvent?.chapter || rawEvent?.chapter_name || rawEvent?.chapterName, 'Chapter'),
    chapterId: pickFirstString(rawEvent?.chapter_id, rawEvent?.chapterId, rawEvent?.chapter?.id),
    league: league || undefined,
    attendees: Math.max(
      0,
      toSafeNumber(rawEvent?.attendees ?? rawEvent?.signups ?? rawEvent?.attendee_count ?? rawEvent?.total_signups)
    ),
    maxSignups: Math.max(0, toSafeNumber(rawEvent?.maxSignups ?? rawEvent?.max_signups, 0)) || undefined,
    eventType: normalizedEventType,
    image: image || undefined,
    isAttending: Boolean(rawEvent?.isAttending ?? rawEvent?.is_attending ?? rawEvent?.attending),
    teamA,
    teamB,
    teamALogo,
    teamBLogo,
    dedicatedChatEnabled: Boolean(
      rawEvent?.dedicatedChatEnabled ??
      rawEvent?.dedicated_chat_enabled ??
      rawEvent?.match_details?.dedicatedChatEnabled
    ),
  };
};

export function DataProvider({ children }: DataProviderProps) {
  // Announcements
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoadingAnnouncements, setIsLoadingAnnouncements] = useState(false);
  const [errorAnnouncements, setErrorAnnouncements] = useState<string | null>(null);

  // Events
  const [events, setEvents] = useState<Event[]>([]);
  const [bookedEventIds, setBookedEventIds] = useState<Set<string>>(new Set());
  const [attendanceOverrides, setAttendanceOverrides] = useState<Record<string, { attendees: number; isAttending: boolean }>>({});
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [errorEvents, setErrorEvents] = useState<string | null>(null);

  // Track recent RSVP updates to prevent fetch from overwriting them
  const recentUpdatesRef = useRef<Record<string, number>>({});
  
  // Track chapters subscription
  const chaptersSubscriptionRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const activitiesSubscriptionRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Chapters
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isLoadingChapters, setIsLoadingChapters] = useState(false);
  const [errorChapters, setErrorChapters] = useState<string | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [errorNotifications, setErrorNotifications] = useState<string | null>(null);

  // Computed unread count
  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const hydrateBookedEvents = async () => {
      try {
        const raw = await AsyncStorage.getItem(BOOKED_EVENTS_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setBookedEventIds(new Set(parsed.filter((item) => typeof item === 'string')));
        }
      } catch {
        // Ignore storage read errors.
      }
    };
    const hydrateAttendanceOverrides = async () => {
      try {
        const raw = await AsyncStorage.getItem(EVENT_ATTENDANCE_OVERRIDES_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (typeof parsed === 'object' && parsed !== null) {
          setAttendanceOverrides(parsed);
        }
      } catch {
        // Ignore storage read errors.
      }
    };
    void hydrateBookedEvents();
    void hydrateAttendanceOverrides();
  }, []);

  // ── FETCH METHODS ──

  const fetchAnnouncements = useCallback(async () => {
    setIsLoadingAnnouncements(true);
    setErrorAnnouncements(null);
    try {
      const response = await apiService.getAnnouncements({
        limit: 50,
      });

      if (response.success && response.data) {
        setAnnouncements(response.data as Announcement[]);
      } else {
        // Announcements endpoint can be unavailable while backend auth/RLS is being finalized.
        setAnnouncements([]);
      }
    } catch (error) {
      setAnnouncements([]);
    } finally {
      setIsLoadingAnnouncements(false);
    }
  }, []);

  const fetchEvents = useCallback(async (params?: any) => {
    setIsLoadingEvents(true);
    setErrorEvents(null);
    try {
      const response = await apiService.getEvents({
        limit: 50,
        ...params,
      });

      if (response.success && response.data) {
        const normalizedData = Array.isArray(response.data) ? response.data : [];
        const incoming = normalizedData
          .map((rawEvent) => normalizePortalEvent(rawEvent))
          .filter((event): event is Event => event !== null);
        const now = Date.now();

        setEvents((prevEvents) => {
          // Create a map of existing events for quick lookup
          const existingMap = new Map(prevEvents.map(e => [e.id, e]));

          return incoming.map((incomingEvent) => {
            const existing = existingMap.get(incomingEvent.id);
            const recentUpdateTime = recentUpdatesRef.current[incomingEvent.id];
            const isRecentlyUpdated = recentUpdateTime && (now - recentUpdateTime) < RECENT_UPDATE_THRESHOLD_MS;

            // If this event was recently updated locally, preserve our local changes
            if (isRecentlyUpdated && existing) {
              return {
                ...existing,
                isAttending: existing.isAttending ?? Boolean(incomingEvent.isAttending),
              };
            }

            // Check for persisted attendance overrides (survives app refresh)
            const override = attendanceOverrides[incomingEvent.id];
            if (override) {
              // If the API now reflects our change, clear the override
              if (Boolean(incomingEvent.isAttending) === override.isAttending &&
                (incomingEvent.attendees || 0) >= override.attendees) {
                // API caught up — clear this override
                setAttendanceOverrides((prev) => {
                  const next = { ...prev };
                  delete next[incomingEvent.id];
                  void AsyncStorage.setItem(EVENT_ATTENDANCE_OVERRIDES_KEY, JSON.stringify(next));
                  return next;
                });
                return { ...incomingEvent };
              }
              // API hasn't caught up — apply our persisted override
              return {
                ...incomingEvent,
                attendees: override.attendees,
                isAttending: override.isAttending,
              };
            }

            // No override — use incoming data, but apply bookedEventIds for isAttending
            const isLocallyBooked = bookedEventIds.has(incomingEvent.id);
            const apiSaysAttending = Boolean(incomingEvent.isAttending);
            let adjustedAttendees = incomingEvent.attendees || 0;

            // If locally booked but API doesn't reflect it, adjust attendees count
            if (isLocallyBooked && !apiSaysAttending) {
              adjustedAttendees = adjustedAttendees + 1;
            }

            return {
              ...incomingEvent,
              isAttending: apiSaysAttending || isLocallyBooked,
              attendees: adjustedAttendees,
            };
          });
        });
      } else {
        setErrorEvents(response.error || 'Failed to fetch events');
      }
    } catch (error) {
      setErrorEvents(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsLoadingEvents(false);
    }
  }, [bookedEventIds, attendanceOverrides]);

  const fetchChapters = useCallback(async () => {
    setIsLoadingChapters(true);
    setErrorChapters(null);
    try {
      console.log('[DataContext] Fetching chapters from Supabase...');
      const response = await apiService.getChapters();
      console.log('[DataContext] Chapters response:', response);

      if (response.success && response.data && response.data.length > 0) {
        console.log('[DataContext] Setting', response.data.length, 'chapters');
        setChapters(response.data as Chapter[]);
      } else if (response.success) {
        console.log('[DataContext] No chapters found in database');
        setChapters([]);
      } else {
        console.error('[DataContext] Error:', response.error);
        setErrorChapters(response.error || 'Failed to fetch chapters');
        setChapters([]);
      }
    } catch (error) {
      console.error('[DataContext] Error fetching chapters:', error);
      setErrorChapters(error instanceof Error ? error.message : 'Unknown error');
      setChapters([]);
    } finally {
      setIsLoadingChapters(false);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setIsLoadingNotifications(true);
    setErrorNotifications(null);
    try {
      const response = await apiService.getNotifications();

      if (response.success && response.data) {
        setNotifications(response.data as Notification[]);
      } else {
        setNotifications([]);
      }
    } catch (error) {
      setNotifications([]);
    } finally {
      setIsLoadingNotifications(false);
    }
  }, []);

  const markNotificationAsRead = useCallback(async (notificationId: string) => {
    try {
      await apiService.markNotificationAsRead(notificationId);
      // Update local state
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }, []);

  const setEventAttendance = useCallback(async (eventId: string, isAttending: boolean) => {
    // Track this update to prevent fetch from overwriting it immediately
    recentUpdatesRef.current[eventId] = Date.now();

    // Optimistic local update so My Events reflects immediately.
    setEvents((prev) =>
      prev.map((event) => {
        if (event.id !== eventId) return event;
        // Update attendees count based on attendance status change
        const currentAttendees = event.attendees || 0;
        const wasAttending = event.isAttending || false;
        let newAttendees = currentAttendees;

        if (isAttending && !wasAttending) {
          newAttendees = currentAttendees + 1;
        } else if (!isAttending && wasAttending) {
          newAttendees = Math.max(0, currentAttendees - 1);
        }

        // Persist the override so it survives app refresh
        setAttendanceOverrides((prevOverrides) => {
          const next = { ...prevOverrides, [eventId]: { attendees: newAttendees, isAttending } };
          void AsyncStorage.setItem(EVENT_ATTENDANCE_OVERRIDES_KEY, JSON.stringify(next));
          return next;
        });

        return { ...event, isAttending, attendees: newAttendees };
      })
    );

    setBookedEventIds((prev) => {
      const next = new Set(prev);
      if (isAttending) {
        next.add(eventId);
      } else {
        next.delete(eventId);
      }
      void AsyncStorage.setItem(BOOKED_EVENTS_STORAGE_KEY, JSON.stringify(Array.from(next)));
      return next;
    });

    try {
      await apiService.rsvpEvent(eventId, isAttending);
      // Update the timestamp after successful API call
      recentUpdatesRef.current[eventId] = Date.now();
    } catch {
      // Keep optimistic state; backend sync/poll will reconcile later.
    }
  }, []);

  /**
   * Sync all data from the portal
   * Call this on app launch or when user navigates to home
   */
  const syncAllData = useCallback(async () => {
    await Promise.all([fetchEvents(), fetchChapters()]);
  }, [fetchEvents, fetchChapters]);

  /**
   * Subscribe to real-time chapter changes from Supabase
   * When admin creates/updates/deletes a chapter on the website, 
   * the app will receive the update immediately
   */
  const subscribeToChapters = useCallback(() => {
    // Clean up existing subscription if any
    if (chaptersSubscriptionRef.current) {
      supabase.removeChannel(chaptersSubscriptionRef.current);
    }

    const subscription = supabase
      .channel('data-context-chapters')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chapters',
        },
        (payload) => {
          console.log('[DataContext] Real-time chapter update:', payload.eventType, payload.new);
          
          if (payload.eventType === 'INSERT') {
            // Only add if chapter is visible
            if (payload.new.visible !== false) {
              const newChapter: Chapter = {
                id: payload.new.id,
                chapterName: payload.new.chapter_name || payload.new.name || '',
                description: payload.new.description || '',
                memberCount: payload.new.team_member_count ?? payload.new.team_members ?? payload.new.member_count ?? payload.new.members ?? payload.new.team ?? 0,
                teamMemberCount: payload.new.team_member_count ?? payload.new.team_members ?? payload.new.team ?? 0,
                eventCount: payload.new.event_count ?? payload.new.events ?? 0,
                followerCount: payload.new.follower_count ?? 0,
                matchCount: payload.new.match_count ?? 0,
                image: payload.new.cover_image || payload.new.image || payload.new.image_url || '',
                isMain: Boolean(payload.new.is_main ?? payload.new.isMain ?? false),
                city: payload.new.city || '',
                country: payload.new.country || '',
                location: payload.new.location || (payload.new.city && payload.new.country ? `${payload.new.city}, ${payload.new.country}` : payload.new.city || payload.new.country || ''),
              };
              
              setChapters((prev) => {
                // Check if already exists (prevent duplicates)
                if (prev.some((c) => c.id === newChapter.id)) {
                  return prev;
                }
                console.log('[DataContext] Adding new chapter from real-time:', newChapter.chapterName);
                return [...prev, newChapter];
              });
            }
          } else if (payload.eventType === 'UPDATE') {
            setChapters((prev) =>
              prev.map((c) => {
                if (c.id !== payload.new.id) return c;
                return {
                  ...c,
                  chapterName: payload.new.chapter_name || payload.new.name || c.chapterName,
                  description: payload.new.description || c.description,
                  memberCount: payload.new.team_member_count ?? payload.new.team_members ?? payload.new.member_count ?? payload.new.members ?? payload.new.team ?? c.memberCount ?? 0,
                  teamMemberCount: payload.new.team_member_count ?? payload.new.team_members ?? payload.new.team ?? c.teamMemberCount ?? 0,
                  eventCount: payload.new.event_count ?? payload.new.events ?? c.eventCount ?? 0,
                  followerCount: payload.new.follower_count ?? c.followerCount ?? 0,
                  matchCount: payload.new.match_count ?? c.matchCount ?? 0,
                  image: payload.new.cover_image || payload.new.image || payload.new.image_url || c.image,
                  isMain: Boolean(payload.new.is_main ?? payload.new.isMain ?? c.isMain ?? false),
                  city: payload.new.city || c.city,
                  country: payload.new.country || c.country,
                  location: payload.new.location || (payload.new.city && payload.new.country ? `${payload.new.city}, ${payload.new.country}` : payload.new.city || payload.new.country || c.location),
                };
              })
            );
          } else if (payload.eventType === 'DELETE') {
            setChapters((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    chaptersSubscriptionRef.current = subscription;

    // Return unsubscribe function
    return () => {
      if (chaptersSubscriptionRef.current) {
        supabase.removeChannel(chaptersSubscriptionRef.current);
        chaptersSubscriptionRef.current = null;
      }
    };
  }, []);

  // ── AUTO-SYNC ON MOUNT ──
  useEffect(() => {
    void fetchEvents();
    void fetchChapters();

    // Subscribe to real-time chapter updates
    const unsubscribeChapters = subscribeToChapters();
    
    // Subscribe to events/matches changes so chapter activity counts stay in sync
    if (activitiesSubscriptionRef.current) {
      supabase.removeChannel(activitiesSubscriptionRef.current);
    }

    const activitySubscription = supabase
      .channel('data-context-activities')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'events' },
        () => {
          void fetchEvents();
          void fetchChapters();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matches' },
        () => {
          void fetchChapters();
        }
      )
      .subscribe();

    activitiesSubscriptionRef.current = activitySubscription;

    // Poll every 5 minutes as fallback.
    const interval = setInterval(() => {
      void fetchEvents();
      void fetchChapters();
    }, 5 * 60 * 1000);

    return () => {
      clearInterval(interval);
      unsubscribeChapters();
      if (activitiesSubscriptionRef.current) {
        supabase.removeChannel(activitiesSubscriptionRef.current);
        activitiesSubscriptionRef.current = null;
      }
    };
  }, [fetchEvents, fetchChapters, subscribeToChapters]);

  const value: DataContextType = {
    // State
    announcements,
    events,
    chapters,
    notifications,
    unreadNotificationCount,

    // Loading states
    isLoadingAnnouncements,
    isLoadingEvents,
    isLoadingChapters,
    isLoadingNotifications,

    // Error states
    errorAnnouncements,
    errorEvents,
    errorChapters,
    errorNotifications,

    // Methods
    fetchAnnouncements,
    fetchEvents,
    fetchChapters,
    fetchNotifications,
    markNotificationAsRead,
    setEventAttendance,
    syncAllData,
    subscribeToChapters,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

/**
 * Hook to use the Data Context
 * Usage: const { announcements, fetchAnnouncements } = useData();
 */
export function useData(): DataContextType {
  const context = React.useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
