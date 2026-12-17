'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, Check, CheckCheck, MessageCircle, MoreHorizontal, Search, Send, Store, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fetchWithAuth } from '@/lib/auth-token';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/app/components/ui/skeleton';
import { ChatAdminCard } from '@/app/components/pengaturan/chat-admin-card';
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
    readByOtherAt: string | null;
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

function ChatAvatar({ name, src }: { name: string; src: string | null }) {
    const initials = name
        .split(' ')
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join('')
        .toUpperCase();
    return (<span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-xs font-semibold text-primary">
      {src ? (<img src={src} alt="" className="h-full w-full object-cover"/>) : initials || <Store className="h-5 w-5" aria-hidden/>}
    </span>);
}

export function StoreChatLayout({ mode, storeId, activeThreadId }: {
    mode: ChatMode;
    storeId?: string;
    activeThreadId?: string;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const listHref = chatListHref(mode, storeId);
    const [threads, setThreads] = useState<Thread[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState('');
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [shopName, setShopName] = useState('Toko');
    const [draft, setDraft] = useState('');
    const [sending, setSending] = useState(false);
    const [threadError, setThreadError] = useState<string | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [clearing, setClearing] = useState(false);
    const [confirmClear, setConfirmClear] = useState(false);
    const [adminActive, setAdminActive] = useState(false);
    const messageListRef = useRef<HTMLDivElement | null>(null);
    const loadThreads = useCallback(async () => {
        try {
            const res = await fetchWithAuth(`/api/store-chat/threads?mode=${mode}`);
            if (!res.ok)
                return;
            const json = (await res.json()) as { threads?: Thread[] };
            setThreads(json.threads ?? []);
            setError(null);
        }
        catch {
            setError('Gagal memuat percakapan. Periksa koneksi lalu buka lagi.');
        }
        finally {
            setLoading(false);
        }
    }, []);
    const loadThread = useCallback(async () => {
        if (!activeThreadId) {
            setMessages([]);
            setShopName('Toko');
            setThreadError(null);
            return;
        }
        try {
            const res = await fetchWithAuth(`/api/store-chat/threads/${encodeURIComponent(activeThreadId)}`);
            if (!res.ok) {
                setThreadError('Gagal memuat pesan. Buka lagi percakapan ini.');
                return;
            }
            const json = (await res.json()) as { messages?: ChatMessage[]; shop?: { name?: string } };
            setMessages(json.messages ?? []);
            setShopName(json.shop?.name ?? 'Toko');
            setThreadError(null);
        }
        catch {
            setThreadError('Gagal memuat pesan. Periksa koneksi lalu buka lagi.');
        }
    }, [activeThreadId]);
    useEffect(() => {
        void loadThreads();
        channelCounter += 1;
        const channel = supabase
            .channel(`rebites-store-chat-list-${channelCounter}`)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'store_chat_threads' }, () => void loadThreads())
            .subscribe();
        return () => {
            void supabase.removeChannel(channel);
        };
    }, [loadThreads]);
    useEffect(() => {
        void loadThread();
        if (!activeThreadId)
            return;
        channelCounter += 1;
        const channel = supabase
            .channel(`rebites-store-chat-thread-${channelCounter}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'store_chat_messages',
                filter: `thread_id=eq.${activeThreadId}`,
            }, () => void loadThread())
            .subscribe();
        return () => {
            void supabase.removeChannel(channel);
        };
    }, [activeThreadId, loadThread]);
    useEffect(() => {
        const el = messageListRef.current;
        if (el)
            el.scrollTop = el.scrollHeight;
    }, [messages]);
    const send = async () => {
        const body = draft.trim();
        if (!body || !activeThreadId || sending)
            return;
        setSending(true);
        try {
            const res = await fetchWithAuth(`/api/store-chat/threads/${encodeURIComponent(activeThreadId)}`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ message: body }),
            });
            if (!res.ok) {
                setThreadError('Gagal mengirim pesan. Coba lagi.');
                return;
            }
            const json = (await res.json()) as { message?: ChatMessage };
            if (json.message)
                setMessages((current) => [...current, json.message as ChatMessage]);
            setDraft('');
            setThreadError(null);
        }
        catch {
            setThreadError('Gagal mengirim pesan. Periksa koneksi lalu coba lagi.');
        }
        finally {
            setSending(false);
        }
    };
    const clearThread = async () => {
        if (!activeThreadId || clearing)
            return;
        setClearing(true);
        try {
            const res = await fetchWithAuth(`/api/store-chat/threads/${encodeURIComponent(activeThreadId)}`, {
                method: 'DELETE',
            });
            if (!res.ok) {
                setThreadError('Gagal membersihkan obrolan. Coba lagi.');
                return;
            }
            setConfirmClear(false);
            setMenuOpen(false);
            await loadThreads();
            router.push(listHref);
        }
        catch {
            setThreadError('Gagal membersihkan obrolan. Periksa koneksi lalu coba lagi.');
        }
        finally {
            setClearing(false);
        }
    };
    const filtered = threads.filter((thread) => thread.shopName.toLowerCase().includes(query.trim().toLowerCase()));
    return (<main className={cn('flex min-h-[420px] overflow-hidden bg-secondary lg:h-[calc(100dvh-4rem)]', mode === 'seller' ? 'h-[calc(100dvh-8rem)]' : 'h-[calc(100dvh-3.5rem)]')}>
      <section className={cn('flex min-h-0 w-full flex-col border-r border-border bg-white md:w-[340px] md:shrink-0 lg:w-[380px]', (activeThreadId || adminActive) && 'hidden md:flex')}>
        <div className="shrink-0 px-4 pb-3 pt-4 lg:pt-6">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => router.push('/home')} aria-label="Kembali ke beranda" className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden">
              <ArrowLeft className="h-5 w-5" aria-hidden/>
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-xl font-semibold text-primary">Chat</h1>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {mode === 'seller' ? 'Pesan pembeli masuk ke sini.' : 'Percakapanmu dengan toko.'}
              </p>
            </div>
          </div>
          <label className="relative mt-4 block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden/>
            <span className="sr-only">Cari toko</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari toko" aria-label="Cari toko" className="h-11 w-full rounded-full border border-border bg-secondary pl-10 pr-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:bg-white"/>
            {query && (<button type="button" onClick={() => setQuery('')} aria-label="Hapus pencarian" className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <X className="h-4 w-4" aria-hidden/>
            </button>)}
          </label>
        </div>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:px-3 md:pb-4">
          <button type="button" onClick={() => { setAdminActive(true); setMenuOpen(false); }} aria-current={adminActive ? 'page' : undefined} className={cn('mb-1 flex min-h-[76px] w-full items-center gap-3 rounded-xl border border-primary/15 px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary', adminActive ? 'bg-accent' : 'bg-accent/40 hover:bg-accent/70')}>
            <ChatAvatar name="ReBites Admin" src="/logo.avif"/>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-foreground">ReBites Admin</span>
                <span className="ml-auto shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary">Admin</span>
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">Bantuan pesanan, pembayaran, dan akun.</span>
            </span>
          </button>
          {loading ? (
              Array.from({ length: 4 }).map((_, index) => (<Skeleton key={index} className="h-[76px] rounded-xl"/>))
          ) : error && threads.length === 0 ? (
              <div className="rounded-xl border border-border bg-secondary p-4 text-sm text-muted-foreground">{error}</div>
          ) : filtered.length === 0 ? (
              <div className="rounded-xl border border-border bg-secondary p-6 text-center">
                <MessageCircle className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden/>
                <p className="mt-2 text-sm font-semibold text-foreground">Belum ada percakapan</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {query ? 'Toko dengan nama itu belum ada dalam daftar.' : mode === 'seller' ? 'Pembeli yang menghubungi tokomu akan muncul di sini.' : 'Buka menu makanan lalu tekan Chat untuk mulai bertanya.'}
                </p>
              </div>
          ) : filtered.map((thread) => {
              const href = chatThreadHref(mode, thread.id, storeId);
              return (<Link key={thread.id} href={href} onClick={() => setAdminActive(false)} aria-current={pathname === href ? 'page' : undefined} className={cn('flex min-h-[76px] items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary', pathname === href ? 'bg-accent/70' : 'bg-white')}>
                <ChatAvatar name={thread.shopName} src={thread.shopLogo}/>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-foreground">{thread.shopName}</span>
                    <span className="ml-auto shrink-0 text-[10px] text-muted-foreground">{timeLabel(thread.lastMessageAt)}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">{thread.lastMessagePreview || 'Mulai percakapan'}</span>
                </span>
                {thread.unread > 0 && (<span aria-label={`${thread.unread} pesan belum dibaca`} className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-white">
                  {thread.unread > 99 ? '99+' : thread.unread}
                </span>)}
              </Link>);
          })}
        </div>
      </section>
      <section className={cn('flex min-h-0 min-w-0 flex-1 flex-col bg-secondary', !activeThreadId && !adminActive && 'hidden md:flex')}>
        {adminActive ? (
            <div className="flex h-full min-h-0 flex-col">
              <div className="flex shrink-0 items-center gap-2 border-b border-border bg-white px-3 py-2 md:hidden">
                <button type="button" onClick={() => setAdminActive(false)} aria-label="Kembali ke daftar chat" className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <ArrowLeft className="h-5 w-5" aria-hidden/>
                </button>
                <span className="text-sm font-semibold text-foreground">ReBites Admin</span>
              </div>
              <div className="min-h-0 flex-1">
                <ChatAdminCard embedded />
              </div>
            </div>
        ) : !activeThreadId ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-primary">
                <MessageCircle className="h-6 w-6" aria-hidden/>
              </span>
              <p className="text-sm font-semibold text-foreground">Pilih percakapan</p>
              <p className="max-w-[240px] text-xs text-muted-foreground">Pilih toko di daftar untuk melihat pesan dan membalasnya.</p>
            </div>
        ) : (
            <>
              <div className="flex shrink-0 items-center gap-3 border-b border-border bg-white px-4 py-3">
                <button type="button" onClick={() => router.push(listHref)} aria-label="Kembali ke daftar chat" className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden">
                  <ArrowLeft className="h-5 w-5" aria-hidden/>
                </button>
                <ChatAvatar name={shopName} src={threads.find((thread) => thread.id === activeThreadId)?.shopLogo ?? null}/>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{shopName}</p>
                  <p className="text-[10px] text-muted-foreground">{mode === 'seller' ? 'Pembeli' : 'Toko ReBites'}</p>
                </div>
                <div className="relative">
                  <button type="button" onClick={() => setMenuOpen((value) => !value)} aria-label="Opsi percakapan" aria-expanded={menuOpen} className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    <MoreHorizontal className="h-5 w-5" aria-hidden/>
                  </button>
                  {menuOpen && (<div className="absolute right-0 top-11 z-20 w-56 rounded-xl border border-border bg-white p-1.5 shadow-lg">
                    <button type="button" onClick={() => { setMenuOpen(false); setConfirmClear(true); }} className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                      <Trash2 className="h-4 w-4" aria-hidden/>
                      Bersihkan obrolan
                    </button>
                  </div>)}
                </div>
              </div>
              {confirmClear && (<div className="border-b border-border bg-amber-50 px-4 py-3">
                <p className="text-xs font-semibold text-foreground">Hapus percakapan ini dari daftar?</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">Percakapan akan hilang dari daftar semua peserta. Arsip pesan tetap tersimpan dan hanya bisa dihapus admin.</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => setConfirmClear(false)} className="min-h-[36px] rounded-full border border-border bg-white px-4 text-xs font-semibold text-foreground">Batal</button>
                  <button type="button" onClick={() => void clearThread()} disabled={clearing} className="min-h-[36px] rounded-full bg-destructive px-4 text-xs font-semibold text-white disabled:opacity-60">{clearing ? 'Memproses…' : 'Ya, bersihkan'}</button>
                </div>
              </div>)}
              <div ref={messageListRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-4">
                {threadError ? (
                    <div className="rounded-xl bg-white p-5 text-center text-sm text-muted-foreground">{threadError}</div>
                ) : messages.length === 0 ? (
                    <div className="rounded-xl bg-white p-6 text-center">
                      <p className="text-sm font-semibold text-foreground">Belum ada pesan</p>
                    </div>
                ) : messages.map((item) => (
                    <div key={item.id} className={cn('flex', item.isMine ? 'justify-end' : 'justify-start')}>
                      <div className={cn('max-w-[78%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed', item.isMine ? 'rounded-br-md bg-primary text-white' : 'rounded-bl-md border border-border bg-white text-foreground')}>
                        <p className="whitespace-pre-wrap break-words">{item.body}</p>
                        <p className={cn('mt-1 flex items-center justify-end gap-1 text-right text-[10px]', item.isMine ? 'text-white/70' : 'text-muted-foreground')}>
                          {timeLabel(item.createdAt)}
                          {item.isMine && (item.readByOtherAt
                            ? (<CheckCheck className="h-3.5 w-3.5" aria-label="Pesan terbaca" />)
                            : (<Check className="h-3.5 w-3.5" aria-label="Pesan terkirim" />))}
                        </p>
                      </div>
                    </div>
                ))}
              </div>
              <div className="shrink-0 border-t border-border bg-white px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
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
            </>
        )}
      </section>
    </main>);
}
