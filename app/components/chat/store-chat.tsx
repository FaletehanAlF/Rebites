'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MessageCircle, Send, Store, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fetchWithAuth } from '@/lib/auth-token';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/app/components/ui/skeleton';
import { sellerStorePath } from '@/lib/seller-store-path';

export type ChatMode = 'buyer' | 'seller';

interface Thread {
    id: string;
    shopName: string;
    shopSlug: string | null;
    shopLogo: string | null;
    lastMessageAt: string | null;
    lastMessagePreview: string;
    unread: number;
}

interface ChatMessage {
    id: string;
    senderKind: string;
    body: string;
    createdAt: string | null;
    isMine: boolean;
}

export function chatListHref(mode: ChatMode, storeId?: string): string {
    return mode === 'seller' ? sellerStorePath(storeId, 'chat') : '/chat';
}

export function chatThreadHref(mode: ChatMode, threadId: string, storeId?: string): string {
    return `${chatListHref(mode, storeId)}/${encodeURIComponent(threadId)}`;
}

let channelCounter = 0;

function timeLabel(value: string | null): string {
    if (!value)
        return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime()))
        return '';
    const now = new Date();
    const sameDay = date.toDateString() === now.toDateString();
    return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        ...(sameDay ? {} : { day: 'numeric', month: 'short' }),
    });
}

export function StoreChatList({ mode, storeId }: { mode: ChatMode; storeId?: string }) {
    const [threads, setThreads] = useState<Thread[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await fetchWithAuth('/api/store-chat/threads');
                if (!res.ok) {
                    if (active) {
                        setError('Gagal memuat percakapan.');
                        setLoading(false);
                    }
                    return;
                }
                const json = (await res.json()) as { threads?: Thread[] };
                if (active) {
                    setThreads(json.threads ?? []);
                    setError(null);
                    setLoading(false);
                }
            }
            catch {
                if (active) {
                    setError('Gagal memuat percakapan.');
                    setLoading(false);
                }
            }
        };
        void load();
        channelCounter += 1;
        const channel = supabase
            .channel(`rebites-store-chat-list-${channelCounter}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'store_chat_threads',
            }, () => void load())
            .subscribe();
        return () => {
            active = false;
            void supabase.removeChannel(channel);
        };
    }, []);
    return (<div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <h1 className="font-display text-xl font-semibold text-primary">Chat Toko</h1>
      <p className="mt-1 text-xs text-muted-foreground">
        {mode === 'seller' ? 'Balas pesan pembeli yang menghubungi tokomu.' : 'Percakapanmu dengan toko yang kamu hubungi.'}
      </p>
      <div className="mt-5 space-y-2">
        {loading ? (
            Array.from({ length: 3 }).map((_, index) => (<Skeleton key={index} className="h-[76px] rounded-2xl"/>))
        ) : error ? (
            <div className="rounded-2xl border border-border bg-white p-5 text-sm text-muted-foreground">
              {error}
            </div>
        ) : threads.length === 0 ? (
            <div className="rounded-2xl border border-border bg-white p-8 text-center">
              <MessageCircle className="mx-auto h-7 w-7 text-muted-foreground" aria-hidden/>
              <p className="mt-3 text-sm font-semibold text-foreground">Belum ada percakapan</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {mode === 'seller'
                    ? 'Pembeli yang menghubungi tokomu akan muncul di sini.'
                    : 'Buka menu makanan lalu tekan Chat Toko untuk mulai bertanya.'}
              </p>
            </div>
        ) : threads.map((thread) => (
            <Link key={thread.id} href={chatThreadHref(mode, thread.id, storeId)} className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-border bg-white px-4 py-3 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                {thread.shopLogo ? (<img src={thread.shopLogo} alt="" className="h-11 w-11 rounded-full object-cover"/>) : (<Store className="h-5 w-5" aria-hidden/>)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-foreground">{thread.shopName}</span>
                  <span className="ml-auto shrink-0 text-[10px] text-muted-foreground">{timeLabel(thread.lastMessageAt)}</span>
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {thread.lastMessagePreview || 'Mulai percakapan'}
                </span>
              </span>
              {thread.unread > 0 && (<span aria-label={`${thread.unread} pesan belum dibaca`} className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-warning px-1.5 text-[10px] font-bold text-warning-foreground">
                {thread.unread > 99 ? '99+' : thread.unread}
              </span>)}
            </Link>
        ))}
      </div>
    </div>);
}

export function StoreChatThread({ mode, storeId, threadId }: { mode: ChatMode; storeId?: string; threadId: string }) {
    const router = useRouter();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [shopName, setShopName] = useState('Toko');
    const [draft, setDraft] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const listRef = useRef<HTMLDivElement | null>(null);
    const load = useCallback(async () => {
        try {
            const res = await fetchWithAuth(`/api/store-chat/threads/${encodeURIComponent(threadId)}`);
            if (!res.ok) {
                setError('Gagal memuat percakapan.');
                return;
            }
            const json = (await res.json()) as { messages?: ChatMessage[]; shop?: { name?: string } };
            setMessages(json.messages ?? []);
            setShopName(json.shop?.name ?? 'Toko');
            setError(null);
        }
        catch {
            setError('Gagal memuat percakapan.');
        }
        finally {
            setLoading(false);
        }
    }, [threadId]);
    useEffect(() => {
        void load();
        channelCounter += 1;
        const channel = supabase
            .channel(`rebites-store-chat-thread-${channelCounter}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'store_chat_messages',
                filter: `thread_id=eq.${threadId}`,
            }, () => void load())
            .subscribe();
        return () => {
            void supabase.removeChannel(channel);
        };
    }, [load, threadId]);
    useEffect(() => {
        const el = listRef.current;
        if (el)
            el.scrollTop = el.scrollHeight;
    }, [messages]);
    const send = async () => {
        const body = draft.trim();
        if (!body || sending)
            return;
        setSending(true);
        try {
            const res = await fetchWithAuth(`/api/store-chat/threads/${encodeURIComponent(threadId)}`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ message: body }),
            });
            if (!res.ok) {
                setError('Gagal mengirim pesan.');
                return;
            }
            const json = (await res.json()) as { message?: ChatMessage };
            if (json.message)
                setMessages((current) => [...current, json.message as ChatMessage]);
            setDraft('');
            setError(null);
        }
        catch {
            setError('Gagal mengirim pesan.');
        }
        finally {
            setSending(false);
        }
    };
    return (<div className="flex h-[calc(100dvh-3.5rem)] min-h-[420px] flex-col bg-secondary lg:h-[calc(100dvh-4rem)]">
      <div className="flex shrink-0 items-center gap-3 border-b border-border bg-white px-4 py-2.5">
        <button type="button" onClick={() => router.push(chatListHref(mode, storeId))} aria-label="Kembali ke daftar chat" className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <ArrowLeft className="h-5 w-5" aria-hidden/>
        </button>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-primary">
          <Store className="h-4 w-4" aria-hidden/>
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{shopName}</p>
          <p className="text-[10px] text-muted-foreground">{mode === 'seller' ? 'Pembeli' : 'Toko ReBites'}</p>
        </div>
      </div>
      <div ref={listRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-4">
        {loading ? (<Skeleton className="h-20 rounded-2xl"/>) : error && messages.length === 0 ? (
            <div className="rounded-2xl bg-white p-5 text-center text-sm text-muted-foreground">{error}</div>
        ) : messages.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center">
              <User className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden/>
              <p className="mt-2 text-sm font-semibold text-foreground">Belum ada pesan</p>
            </div>
        ) : messages.map((item) => (
            <div key={item.id} className={cn('flex', item.isMine ? 'justify-end' : 'justify-start')}>
              <div className={cn(
                'max-w-[78%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed',
                item.isMine ? 'rounded-br-md bg-primary text-white' : 'rounded-bl-md border border-border bg-white text-foreground'
              )}>
                <p className="whitespace-pre-wrap break-words">{item.body}</p>
                <p className={cn('mt-1 text-right text-[10px]', item.isMine ? 'text-white/70' : 'text-muted-foreground')}>
                  {timeLabel(item.createdAt)}
                </p>
              </div>
            </div>
        ))}
      </div>
      <div className="shrink-0 border-t border-border bg-white px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
        {error && messages.length > 0 && (<p className="mb-1.5 text-center text-[11px] text-destructive">{error}</p>)}
        <div className="flex items-center gap-2">
          <input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void send();
              }
          }} placeholder="Tulis pesan…" aria-label="Tulis pesan" maxLength={2000} className="h-11 min-w-0 flex-1 rounded-full border border-border bg-secondary px-4 text-sm text-foreground outline-none focus:border-primary"/>
          <button type="button" onClick={() => void send()} disabled={!draft.trim() || sending} aria-label="Kirim pesan" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
            <Send className="h-4 w-4" aria-hidden/>
          </button>
        </div>
      </div>
    </div>);
}
