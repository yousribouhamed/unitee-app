/**
 * useRealtimeUpdates Hook - Handles real-time updates from the portal
 *
 * This hook provides real-time synchronization of data using:
 * 1. Supabase Realtime broadcast channels (preferred)
 * 2. Polling fallback (if Realtime is not available)
 *
 * Usage:
 * const { isConnected } = useRealtimeUpdates();
 */

import { useEffect, useRef, useState } from 'react';
import { useData } from './DataContext';
import { supabase } from './supabase';

export function useRealtimeUpdates() {
  const { syncAllData } = useData();

  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // ── CLEANUP ──

  useEffect(() => {
    const handleRealtimeEvent = () => {
      void syncAllData();
    };

    const announcementsChannel = supabase
      .channel('announcements-channel')
      .on('broadcast', { event: 'announcement_created' }, handleRealtimeEvent)
      .on('broadcast', { event: 'announcement_updated' }, handleRealtimeEvent)
      .on('broadcast', { event: 'announcement_deleted' }, handleRealtimeEvent)
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true);
          setError(null);
        }
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setError('Realtime connection issue. Using polling fallback.');
          setIsConnected(false);
        }
      });

    const eventsChannel = supabase
      .channel('events-channel')
      .on('broadcast', { event: 'event_created' }, handleRealtimeEvent)
      .on('broadcast', { event: 'event_updated' }, handleRealtimeEvent)
      .on('broadcast', { event: 'event_deleted' }, handleRealtimeEvent)
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setError('Realtime connection issue. Using polling fallback.');
          setIsConnected(false);
        }
      });

    // Poll every 30 seconds as fallback/safety.
    pollingIntervalRef.current = setInterval(() => {
      void syncAllData();
    }, 30 * 1000);

    return () => {
      supabase.removeChannel(announcementsChannel);
      supabase.removeChannel(eventsChannel);
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [syncAllData]);

  return {
    isConnected,
    error,
  };
}
