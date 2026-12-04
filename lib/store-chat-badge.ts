'use client';
import { useSyncExternalStore } from 'react';
import { supabase } from './supabase';
import { fetchWithAuth } from './auth-token';
export interface ChatBadgeCounts {
    buyer: number;
    seller: number;
}
type Listener = () => void;
let counts: ChatBadgeCounts = { buyer: 0, seller: 0 };
let listeners: Listener[] = [];
let started = false;
let channel: ReturnType<typeof supabase.channel> | null = null;
let timer: number | null = null;
function emit(): void {
    for (const listener of listeners) listener();
}
async function refresh(): Promise<void> {
    try {
        const res = await fetchWithAuth('/api/store-chat/threads');
        if (!res.ok)
            return;
        const json = (await res.json()) as { totals?: ChatBadgeCounts };
        const next = json.totals ?? { buyer: 0, seller: 0 };
        if (next.buyer !== counts.buyer || next.seller !== counts.seller) {
            counts = next;
            emit();
        }
    }
    catch {
    }
}
function start(): void {
    if (started)
        return;
    started = true;
    void refresh();
    channel = supabase
        .channel('rebites-store-chat-badge')
        .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'store_chat_threads',
        }, () => void refresh())
        .subscribe();
    timer = window.setInterval(() => void refresh(), 20000);
}
function subscribe(listener: Listener): () => void {
    listeners = [...listeners, listener];
    start();
    return () => {
        listeners = listeners.filter((item) => item !== listener);
        if (listeners.length === 0 && channel) {
            void supabase.removeChannel(channel);
            channel = null;
            if (timer !== null) {
                window.clearInterval(timer);
                timer = null;
            }
            started = false;
        }
    };
}
function getSnapshot(): ChatBadgeCounts {
    return counts;
}
const SERVER_SNAPSHOT: ChatBadgeCounts = { buyer: 0, seller: 0 };
function getServerSnapshot(): ChatBadgeCounts {
    return SERVER_SNAPSHOT;
}
export function useStoreChatBadge(): ChatBadgeCounts {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
