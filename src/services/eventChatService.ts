/**
 * Event Group Chat Service
 *
 * Provides real-time group chat per event using Supabase.
 * Each event has one shared chat room — all attendees can read and write.
 *
 * Table: event_messages
 *   id          uuid primary key default gen_random_uuid()
 *   event_id    text not null
 *   user_id     text not null
 *   sender_name text not null
 *   sender_avatar text
 *   text        text not null
 *   created_at  timestamptz default now()
 *
 * To create this table in Supabase, run:
 *
 *   create table if not exists event_messages (
 *     id            uuid primary key default gen_random_uuid(),
 *     event_id      text not null,
 *     user_id       text not null,
 *     sender_name   text not null default 'Member',
 *     sender_avatar text,
 *     text          text not null,
 *     created_at    timestamptz not null default now()
 *   );
 *
 *   -- Index for efficient per-event queries
 *   create index if not exists event_messages_event_id_idx
 *     on event_messages (event_id, created_at asc);
 *
 *   -- Row-Level Security: anyone authenticated can read/insert
 *   alter table event_messages enable row level security;
 *
 *   create policy "Authenticated users can read event messages"
 *     on event_messages for select
 *     using (auth.role() = 'authenticated');
 *
 *   create policy "Authenticated users can insert event messages"
 *     on event_messages for insert
 *     with check (auth.uid()::text = user_id);
 */

import { supabase } from './supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';

export interface EventMessage {
    id: string;
    event_id: string;
    user_id: string;
    sender_name: string;
    sender_avatar?: string;
    text: string;
    created_at: string;
}

const PAGE_SIZE = 50;

/** Fetch the most recent messages for an event (newest last). */
export async function fetchEventMessages(
    eventId: string,
    limit = PAGE_SIZE
): Promise<EventMessage[]> {
    const { data, error } = await supabase
        .from('event_messages')
        .select('*')
        .eq('event_id', eventId)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) {
        console.warn('[EventChat] fetchEventMessages error:', error.message);
        return [];
    }

    // Reverse so oldest message is first (chat list order)
    return (data as EventMessage[]).reverse();
}

/** Insert a new message into the event chat. */
export async function sendEventMessage(params: {
    eventId: string;
    userId: string;
    senderName: string;
    senderAvatar?: string;
    text: string;
}): Promise<EventMessage | null> {
    const { data, error } = await supabase
        .from('event_messages')
        .insert({
            event_id: params.eventId,
            user_id: params.userId,
            sender_name: params.senderName,
            sender_avatar: params.senderAvatar,
            text: params.text,
        })
        .select()
        .single();

    if (error) {
        console.warn('[EventChat] sendEventMessage error:', error.message);
        return null;
    }

    return data as EventMessage;
}

/**
 * Subscribe to new messages for an event via Supabase Realtime.
 * Returns the channel so the caller can unsubscribe on unmount.
 */
export function subscribeToEventMessages(
    eventId: string,
    onNewMessage: (msg: EventMessage) => void
): RealtimeChannel {
    const channel = supabase
        .channel(`event_chat_${eventId}`)
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'event_messages',
                filter: `event_id=eq.${eventId}`,
            },
            (payload) => {
                onNewMessage(payload.new as EventMessage);
            }
        )
        .subscribe();

    return channel;
}

/** Unsubscribe from a previously subscribed channel. */
export function unsubscribeFromEventMessages(channel: RealtimeChannel): void {
    supabase.removeChannel(channel);
}
