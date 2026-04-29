/**
 * Supabase Data Context - Real-time data management
 * Syncs events, announcements, chapters directly from Supabase
 * with real-time subscriptions
 */

import React, { createContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { supabase } from './supabase';
import { useAuth } from './AuthContext';

// Types (matching your existing interfaces)
export interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  chapter: string;
  attendees: number;
  image?: string;
  isAttending?: boolean;
}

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

export interface Chapter {
  id: string;
  chapterName: string;
  description: string;
  memberCount: number;
  eventCount?: number;
  image?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'announcement' | 'event' | 'message' | 'system';
  read: boolean;
  createdAt: string;
  relatedId?: string;
}

interface SupabaseDataContextType {
  // State
  events: Event[];
  announcements: Announcement[];
  chapters: Chapter[];
  notifications: Notification[];
  unreadNotificationCount: number;

  // Loading states
  isLoadingEvents: boolean;
  isLoadingAnnouncements: boolean;
  isLoadingChapters: boolean;
  isLoadingNotifications: boolean;

  // Error states
  errorEvents: string | null;
  errorAnnouncements: string | null;
  errorChapters: string | null;
  errorNotifications: string | null;

  // Methods
  fetchEvents: (params?: any) => Promise<void>;
  fetchAnnouncements: (params?: any) => Promise<void>;
  fetchChapters: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  rsvpEvent: (eventId: string, attending: boolean) => Promise<void>;
  subscribeToEvents: () => () => void; // Returns unsubscribe function
  subscribeToNotifications: () => () => void;
  subscribeToChapters: () => () => void; // Returns unsubscribe function
}

const SupabaseDataContext = createContext<SupabaseDataContextType | undefined>(undefined);

interface SupabaseDataProviderProps {
  children: ReactNode;
}

export function SupabaseDataProvider({ children }: SupabaseDataProviderProps) {
  const { user } = useAuth();

  // Events
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [errorEvents, setErrorEvents] = useState<string | null>(null);

  // Announcements
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoadingAnnouncements, setIsLoadingAnnouncements] = useState(false);
  const [errorAnnouncements, setErrorAnnouncements] = useState<string | null>(null);

  // Chapters
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isLoadingChapters, setIsLoadingChapters] = useState(false);
  const [errorChapters, setErrorChapters] = useState<string | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [errorNotifications, setErrorNotifications] = useState<string | null>(null);

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  // Transform Supabase event to Event interface
  const transformEvent = (dbEvent: any, userRsvpMap?: Map<string, boolean>): Event => ({
    id: dbEvent.id,
    title: dbEvent.title,
    description: dbEvent.description || '',
    startDate: dbEvent.event_date || dbEvent.start_date,
    endDate: dbEvent.event_date || dbEvent.end_date,
    location: dbEvent.location || '',
    chapter: dbEvent.chapter || '',
    attendees: dbEvent.signups || 0,
    image: dbEvent.cover_image,
    isAttending: userRsvpMap?.get(dbEvent.id) || false,
  });

  // Transform Supabase chapter to Chapter interface
  const transformChapter = (dbChapter: any): Chapter => ({
    id: dbChapter.id,
    chapterName: dbChapter.chapter_name || dbChapter.name || '',
    description: dbChapter.description || '',
    memberCount: dbChapter.team_member_count ?? dbChapter.team_members ?? dbChapter.member_count ?? dbChapter.members ?? dbChapter.team ?? 0,
    eventCount: 0,
    image: dbChapter.cover_image || dbChapter.image || dbChapter.image_url || '',
  });

  // Fetch Events
  const fetchEvents = useCallback(
    async (params?: any) => {
      setIsLoadingEvents(true);
      setErrorEvents(null);
      try {
        // Fetch events first
        let query = supabase
          .from('events')
          .select('*')
          .order('event_date', { ascending: true });

        if (params?.limit) query = query.limit(params.limit);
        if (params?.offset) query = query.range(params.offset, params.offset + (params.limit || 50) - 1);

        const { data: dbEvents, error: eventsError } = await query;

        if (eventsError) {
          // Handle missing table gracefully
          if (eventsError.code === 'PGRST205' || eventsError.message?.includes('Could not find the table')) {
            console.warn('Events table not found, returning empty array');
            setEvents([]);
            return;
          }
          throw eventsError;
        }

        // Fetch user's RSVPs separately if user is logged in
        let userRsvpMap = new Map<string, boolean>();
        if (user?.id && dbEvents && dbEvents.length > 0) {
          const eventIds = dbEvents.map((e: any) => e.id);
          const { data: rsvps, error: rsvpError } = await supabase
            .from('rsvps')
            .select('event_id, attending')
            .eq('user_id', user.id)
            .in('event_id', eventIds);

          if (!rsvpError && rsvps) {
            rsvps.forEach((rsvp: any) => {
              userRsvpMap.set(rsvp.event_id, rsvp.attending);
            });
          }
        }

        const transformedEvents = (dbEvents || []).map((e: any) => transformEvent(e, userRsvpMap));
        setEvents(transformedEvents);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch events';
        setErrorEvents(message);
        console.error('Fetch events error:', err);
        // Return empty array on error to prevent UI crash
        setEvents([]);
      } finally {
        setIsLoadingEvents(false);
      }
    },
    [user?.id]
  );

  // Fetch Announcements
  const fetchAnnouncements = useCallback(
    async (params?: any) => {
      setIsLoadingAnnouncements(true);
      setErrorAnnouncements(null);
      try {
        let query = supabase
          .from('announcements')
          .select('*')
          .order('created_at', { ascending: false });

        if (params?.limit) query = query.limit(params.limit);

        const { data: dbAnnouncements, error } = await query;

        if (error) {
          // Handle missing table gracefully
          if (error.code === 'PGRST205' || error.message?.includes('Could not find the table')) {
            console.warn('Announcements table not found, returning empty array');
            setAnnouncements([]);
            return;
          }
          throw error;
        }

        const transformed = (dbAnnouncements || []).map((a: any) => ({
          id: a.id,
          title: a.title,
          content: a.content,
          category: a.category || 'general',
          author: a.author || 'Unitee',
          createdAt: a.created_at,
          updatedAt: a.updated_at,
          image: a.image,
        }));

        setAnnouncements(transformed);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch announcements';
        setErrorAnnouncements(message);
        console.error('Fetch announcements error:', err);
        // Return empty array on error to prevent UI crash
        setAnnouncements([]);
      } finally {
        setIsLoadingAnnouncements(false);
      }
    },
    []
  );

  // Fetch Chapters
  const fetchChapters = useCallback(async () => {
    setIsLoadingChapters(true);
    setErrorChapters(null);
    try {
      // Try simple query first (without joins)
      // Note: We filter .neq('visible', false) which allows both true AND NULL
      // This ensures chapters show even if website doesn't set visible column
      let query = supabase
        .from('chapters')
        .select('*')
        .order('name', { ascending: true });

      const { data: dbChapters, error } = await query;

      if (error) {
        // Handle missing table gracefully
        if (error.code === 'PGRST205' || error.message?.includes('Could not find the table')) {
          console.warn('Chapters table not found, returning empty array');
          setChapters([]);
          return;
        }
        throw error;
      }

      // Filter out only chapters explicitly marked as visible=false
      // Chapters with visible=true or visible=null will be shown
      const filteredChapters = (dbChapters || []).filter((c: any) => c.visible !== false);

      const transformed = filteredChapters.map((c: any) => ({
        id: c.id,
        chapterName: c.chapter_name || c.name || '',
        description: c.description || '',
        memberCount: c.team_member_count ?? c.team_members ?? c.member_count ?? c.members ?? c.team ?? 0,
        eventCount: 0,
        image: c.cover_image || c.image || c.image_url || '',
        isMain: Boolean(c.is_main ?? c.isMain ?? false),
        city: c.city || '',
        country: c.country || '',
        location: c.location || (c.city && c.country ? `${c.city}, ${c.country}` : c.city || c.country || ''),
      }));

      setChapters(transformed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch chapters';
      setErrorChapters(message);
      console.error('Fetch chapters error:', err);
      // Return empty array on error to prevent UI crash
      setChapters([]);
    } finally {
      setIsLoadingChapters(false);
    }
  }, []);

  // Fetch Notifications (requires auth)
  const fetchNotifications = useCallback(async () => {
    if (!user) return;

    setIsLoadingNotifications(true);
    setErrorNotifications(null);
    try {
      const { data: dbNotifications, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformed = (dbNotifications || []).map((n: any) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type || 'system',
        read: n.read,
        createdAt: n.created_at,
        relatedId: n.related_id,
      }));

      setNotifications(transformed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch notifications';
      setErrorNotifications(message);
      console.error('Fetch notifications error:', err);
    } finally {
      setIsLoadingNotifications(false);
    }
  }, [user]);

  // Mark notification as read
  const markNotificationAsRead = useCallback(async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error('Mark notification as read error:', err);
    }
  }, []);

  // RSVP to event
  const rsvpEvent = useCallback(
    async (eventId: string, attending: boolean) => {
      if (!user) throw new Error('User not authenticated');

      try {
        const { error } = await supabase.from('rsvps').upsert({
          event_id: eventId,
          user_id: user.id,
          attending,
        });

        if (error) throw error;

        // Update local state
        setEvents((prev) =>
          prev.map((e) =>
            e.id === eventId
              ? {
                  ...e,
                  isAttending: attending,
                  attendees: attending ? e.attendees + 1 : e.attendees - 1,
                }
              : e
          )
        );
      } catch (err) {
        console.error('RSVP event error:', err);
        throw err;
      }
    },
    [user]
  );

  // Subscribe to real-time events
  const subscribeToEvents = useCallback(() => {
    const subscription = supabase
      .channel('events-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'events',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setEvents((prev) => [...prev, transformEvent(payload.new)]);
          } else if (payload.eventType === 'UPDATE') {
            setEvents((prev) =>
              prev.map((e) => (e.id === payload.new.id ? transformEvent(payload.new) : e))
            );
          } else if (payload.eventType === 'DELETE') {
            setEvents((prev) => prev.filter((e) => e.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  // Subscribe to real-time notifications
  const subscribeToNotifications = useCallback(() => {
    if (!user) return () => {};

    const subscription = supabase
      .channel(`notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setNotifications((prev) => [
              {
                id: payload.new.id,
                title: payload.new.title,
                message: payload.new.message,
                type: payload.new.type || 'system',
                read: payload.new.read,
                createdAt: payload.new.created_at,
                relatedId: payload.new.related_id,
              },
              ...prev,
            ]);
          } else if (payload.eventType === 'UPDATE') {
            setNotifications((prev) =>
              prev.map((n) =>
                n.id === payload.new.id
                  ? {
                      id: payload.new.id,
                      title: payload.new.title,
                      message: payload.new.message,
                      type: payload.new.type || 'system',
                      read: payload.new.read,
                      createdAt: payload.new.created_at,
                      relatedId: payload.new.related_id,
                    }
                  : n
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [user]);

  // Subscribe to real-time chapters
  const subscribeToChapters = useCallback(() => {
    const subscription = supabase
      .channel('chapters-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chapters',
        },
        (payload) => {
          console.log('[Realtime] Chapter change detected:', payload.eventType, payload.new);
          
          if (payload.eventType === 'INSERT') {
            // Only add if chapter is visible
            if (payload.new.visible !== false) {
              setChapters((prev) => {
                // Check if already exists (prevent duplicates)
                if (prev.some((c) => c.id === payload.new.id)) {
                  return prev;
                }
                return [...prev, transformChapter(payload.new)];
              });
            }
          } else if (payload.eventType === 'UPDATE') {
            setChapters((prev) =>
              prev.map((c) => (c.id === payload.new.id ? transformChapter(payload.new) : c))
            );
          } else if (payload.eventType === 'DELETE') {
            setChapters((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  // Auto-fetch on mount and when user changes
  useEffect(() => {
    fetchEvents();
    fetchAnnouncements();
    fetchChapters();
  }, [fetchEvents, fetchAnnouncements, fetchChapters]);

  // Fetch notifications only when user is authenticated
  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, fetchNotifications]);

  // Subscribe to real-time changes
  useEffect(() => {
    const unsubscribeEvents = subscribeToEvents();
    const unsubscribeNotifications = subscribeToNotifications();
    const unsubscribeChapters = subscribeToChapters();

    return () => {
      unsubscribeEvents();
      unsubscribeNotifications();
      unsubscribeChapters();
    };
  }, [subscribeToEvents, subscribeToNotifications, subscribeToChapters]);

  const value: SupabaseDataContextType = {
    events,
    announcements,
    chapters,
    notifications,
    unreadNotificationCount,
    isLoadingEvents,
    isLoadingAnnouncements,
    isLoadingChapters,
    isLoadingNotifications,
    errorEvents,
    errorAnnouncements,
    errorChapters,
    errorNotifications,
    fetchEvents,
    fetchAnnouncements,
    fetchChapters,
    fetchNotifications,
    markNotificationAsRead,
    rsvpEvent,
    subscribeToEvents,
    subscribeToNotifications,
    subscribeToChapters,
  };

  return (
    <SupabaseDataContext.Provider value={value}>{children}</SupabaseDataContext.Provider>
  );
}

export function useSupabaseData(): SupabaseDataContextType {
  const context = React.useContext(SupabaseDataContext);
  if (!context) {
    throw new Error('useSupabaseData must be used within a SupabaseDataProvider');
  }
  return context;
}
