'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Headset, Loader2, Send } from 'lucide-react';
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
    return (<section aria-labelledby="pengaturan-bantuan">
      <h2 id="pengaturan-bantuan" className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        Bantuan
      </h2>
      <div className="mt-3 rounded-2xl border border-border bg-white p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
            <Headset className="h-[18px] w-[18px]" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground">Butuh bantuan? Chat Admin</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Ceritakan kendalamu di sini. Pesanmu masuk ke kotak pesan admin ReBites.
            </p>
          </div>
        </div>
        {status === 'loading' ? (<p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden />
            Memuat percakapan…
          </p>) : null}
        {status === 'ready' ? (<div className="mt-4">
            {messages.length === 0 ? (<p className="text-xs leading-relaxed text-muted-foreground">
                Belum ada pesan. Kirim kendalamu lewat kolom di bawah.
              </p>) : (<ul className="flex max-h-72 flex-col gap-3 overflow-y-auto pr-1">
              {messages.map((item) => {
                  const fromUser = item.senderKind === 'user';
                  const fromSystem = item.senderKind === 'system';
                  return (<li key={item.id} className={fromUser ? 'flex justify-end' : 'flex justify-start'}>
                    <div className={fromSystem
                            ? 'max-w-[85%] rounded-xl border border-dashed border-sage-500/50 bg-sage-100/60 px-3.5 py-2.5'
                            : fromUser
                                ? 'max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5'
                                : 'max-w-[85%] rounded-2xl rounded-bl-md border border-border bg-secondary px-3.5 py-2.5'}>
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
            <form onSubmit={handleSubmit} className="mt-4 border-t border-border pt-4">
              <label htmlFor="support-message" className="sr-only">
                Pesan untuk admin
              </label>
              <textarea id="support-message" value={draft} onChange={(event) => setDraft(event.target.value.slice(0, SUPPORT_MESSAGE_MAX))} rows={3} maxLength={SUPPORT_MESSAGE_MAX} placeholder="Tulis kendalamu…" className="w-full rounded-lg border border-border bg-white px-3.5 py-3 text-[14px] leading-relaxed text-foreground outline-none transition-colors focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button type="submit" disabled={sending || !draft.trim()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-[12px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60">
                  {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden /> : <Send className="h-3.5 w-3.5" aria-hidden />}
                  {sending ? 'Mengirim…' : 'Kirim pesan'}
                </button>
              </div>
            </form>
          </div>) : null}
        {status === 'error' || error ? (<div role="alert" className="mt-4">
            <p className="rounded-lg border border-destructive/25 bg-destructive/10 px-3.5 py-3 text-[13px] leading-relaxed text-destructive">
              {error || 'Gagal memuat percakapan.'}
            </p>
            {status === 'error' ? (<button type="button" onClick={() => void load()} className="mt-2 text-[12px] font-semibold text-primary underline underline-offset-4">
                Coba lagi
              </button>) : null}
          </div>) : null}
      </div>
    </section>);
}