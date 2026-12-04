'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { AlertCircle, Headset, Loader2, Send } from 'lucide-react';
import { Skeleton } from '@/app/components/ui/skeleton';
import { SUPPORT_MESSAGE_MAX, supportSenderLabel } from '@/lib/support';
interface SupportMessage {
    id: string;
    senderKind: string;
    channel: string;
    body: string;
    createdAt: string | null;
}
function formatWaktu(iso: string | null): string {
    if (!iso)
        return '';
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime()))
        return '';
    try {
        return parsed.toLocaleString('id-ID', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        });
    }
    catch {
        return '';
    }
}
export function ChatAdminCard() {
    const [messages, setMessages] = useState<SupportMessage[]>([]);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [error, setError] = useState('');
    const [draft, setDraft] = useState('');
    const [sending, setSending] = useState(false);
    const [infoOpen, setInfoOpen] = useState(false);
    const requestIdRef = useRef(0);
    const load = useCallback(async () => {
        const requestId = requestIdRef.current + 1;
        requestIdRef.current = requestId;
        try {
            const { supabase } = await import('@/lib/supabase');
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) {
                if (requestId !== requestIdRef.current)
                    return;
                setStatus('error');
                setError('Sesi tidak ditemukan. Silakan login ulang.');
                return;
            }
            const res = await fetch('/api/support/thread', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (requestId !== requestIdRef.current)
                return;
            if (!res.ok) {
                setStatus('error');
                setError('Gagal memuat percakapan. Coba lagi.');
                return;
            }
            const json = (await res.json().catch(() => null)) as {
                messages?: SupportMessage[];
            } | null;
            setMessages(json && Array.isArray(json.messages) ? json.messages : []);
            setStatus('ready');
            setError('');
        }
        catch {
            if (requestId !== requestIdRef.current)
                return;
            setStatus('error');
            setError('Tidak dapat menghubungi server. Periksa koneksimu, lalu coba lagi.');
        }
    }, []);
    useEffect(() => {
        void load();
    }, [load]);
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (sending)
            return;
        const body = draft.trim();
        if (!body)
            return;
        setSending(true);
        try {
            const { supabase } = await import('@/lib/supabase');
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) {
                setError('Sesi tidak ditemukan. Silakan login ulang.');
                return;
            }
            const res = await fetch('/api/support/thread', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ message: body }),
            });
            const json = (await res.json().catch(() => null)) as {
                error?: string;
            } | null;
            if (!res.ok) {
                setError(json?.error ?? 'Pesan gagal dikirim. Coba lagi sebentar lagi.');
                return;
            }
            setDraft('');
            setError('');
            await load();
        }
        catch {
            setError('Tidak dapat menghubungi server. Coba lagi.');
        }
        finally {
            setSending(false);
        }
    };
    return (<section aria-labelledby="bantuan-chat-judul" className="overflow-hidden rounded-2xl border border-border bg-white">
      <header className="flex items-center gap-3 border-b border-border bg-white px-4 py-4 sm:px-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Headset className="h-5 w-5" aria-hidden/>
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 id="bantuan-chat-judul" className="truncate text-sm font-bold text-foreground">
              Butuh bantuan? Chat Admin
            </h2>
            <span className="relative inline-flex">
              <button type="button" aria-label="Penjelasan chat admin" aria-expanded={infoOpen} aria-describedby={infoOpen ? 'bantuan-chat-info' : undefined} onMouseEnter={() => setInfoOpen(true)} onMouseLeave={() => setInfoOpen(false)} onFocus={() => setInfoOpen(true)} onBlur={() => setInfoOpen(false)} onKeyDown={(event) => { if (event.key === 'Escape') setInfoOpen(false); }} className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors duration-150 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden/>
              </button>
              {infoOpen && (<span role="tooltip" id="bantuan-chat-info" className="absolute left-1/2 top-[calc(100%+10px)] z-30 w-[min(16rem,calc(100vw-3rem))] -translate-x-1/2 rounded-xl bg-charcoal-900 px-3.5 py-3 shadow-[0_16px_36px_-16px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
                <span className="block text-[11px] font-bold text-white">Cara kerja chat admin</span>
                <span className="mt-1 block text-[11px] font-normal leading-relaxed text-white/75">Pesanmu masuk ke kotak tim ReBites dan dibalas di utas ini. Jangan kirim kata sandi, OTP, atau data pribadi lain.</span>
                <span aria-hidden className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 bg-charcoal-900"/>
              </span>)}
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            Ceritakan kendalamu. Tim kami membalas di utas ini.
          </p>
        </div>
      </header>

      <div className="flex min-h-[320px] flex-col gap-3 bg-secondary/40 px-4 py-5 sm:px-5">
        {status === 'loading' ? (<div role="status" aria-label="Memuat percakapan" className="flex flex-1 flex-col justify-center gap-3">
          <Skeleton className="h-16 w-[72%] rounded-2xl"/>
          <Skeleton className="h-12 w-[58%] self-end rounded-2xl"/>
          <Skeleton className="h-16 w-[66%] rounded-2xl"/>
        </div>) : status === 'error' ? (<div className="flex flex-1 flex-col items-start justify-center gap-3 text-left">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" aria-hidden/>
          </span>
          <p className="text-sm font-semibold text-foreground">Percakapan belum termuat</p>
          <p className="max-w-[280px] text-xs leading-relaxed text-muted-foreground">{error || 'Gagal memuat percakapan.'}</p>
          <button type="button" onClick={() => void load()} className="inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
            Coba lagi
          </button>
        </div>) : messages.length === 0 ? (<div className="flex flex-1 flex-col items-start justify-center gap-3 text-left">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Headset className="h-6 w-6" aria-hidden/>
          </span>
          <p className="text-sm font-semibold text-foreground">Belum ada percakapan</p>
          <p className="max-w-[280px] text-xs leading-relaxed text-muted-foreground">Tulis kendalamu di kolom bawah. Pesan pertamamu akan muncul di sini setelah dikirim.</p>
        </div>) : (<ul className="flex flex-col gap-3">
          {messages.map((item) => {
              const fromUser = item.senderKind === 'user';
              const fromSystem = item.senderKind === 'system';
              const fromAdmin = item.senderKind === 'admin';
              return (<li key={item.id} className={fromUser ? 'flex justify-end' : 'flex items-start gap-2 justify-start'}>
                {fromAdmin ? (<Image src="/logo.avif" alt="ReBites" width={28} height={28} className="mt-5 h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-primary/20"/>) : null}
                <div className={fromSystem
                        ? 'max-w-[85%] rounded-xl border border-dashed border-sage-500/50 bg-sage-100/60 px-3.5 py-2.5'
                        : fromUser
                            ? 'max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5'
                            : 'max-w-[85%] rounded-2xl rounded-bl-md border border-border bg-white px-3.5 py-2.5'}>
                  <p className={fromUser
                        ? 'text-[11px] font-semibold uppercase tracking-[0.1em] text-white/70'
                        : 'text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground'}>
                    {supportSenderLabel(item.senderKind)}
                    {item.createdAt ? ` · ${formatWaktu(item.createdAt)}` : ''}
                  </p>
                  <p className={fromUser
                        ? 'mt-1 whitespace-pre-wrap text-[14px] leading-relaxed text-white'
                        : 'mt-1 whitespace-pre-wrap text-[14px] leading-relaxed text-charcoal-900'}>
                    {item.body}
                  </p>
                </div>
              </li>);
          })}
        </ul>)}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-border bg-white px-4 py-4 sm:px-5">
        <label htmlFor="support-message" className="mb-2 block text-xs font-semibold text-foreground">
          Tulis pesanmu
        </label>
        <div className="flex items-end gap-2">
          <textarea id="support-message" value={draft} onChange={(event) => setDraft(event.target.value.slice(0, SUPPORT_MESSAGE_MAX))} rows={2} maxLength={SUPPORT_MESSAGE_MAX} placeholder="Ceritakan kendalamu…" className="min-h-[44px] w-full flex-1 resize-none rounded-xl border border-border bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-foreground outline-none transition-colors duration-150 focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"/>
          <button type="submit" disabled={sending || !draft.trim()} aria-label="Kirim pesan" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition-colors duration-150 hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
            {sending ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden/> : <Send className="h-4 w-4" aria-hidden/>}
          </button>
        </div>
        {error && status !== 'error' ? (<p role="alert" className="mt-2 text-xs leading-relaxed text-destructive">{error}</p>) : null}
      </form>
    </section>);
}
