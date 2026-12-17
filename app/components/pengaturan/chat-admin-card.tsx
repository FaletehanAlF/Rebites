'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { AlertCircle, Check, Headset, Loader2, MoreHorizontal, Pencil, Send, Trash2, X } from 'lucide-react';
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
export function ChatAdminCard({ embedded = false }: {
    embedded?: boolean;
} = {}) {
    const [messages, setMessages] = useState<SupportMessage[]>([]);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [draft, setDraft] = useState('');
    const [sending, setSending] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editDraft, setEditDraft] = useState('');
    const [busyId, setBusyId] = useState<string | null>(null);
    const [infoOpen, setInfoOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [confirmClear, setConfirmClear] = useState(false);
    const [clearing, setClearing] = useState(false);
    const clearConversation = async () => {
        if (clearing)
            return;
        setClearing(true);
        setError('');
        try {
            const token = await getToken();
            if (!token) {
                setError('Sesi tidak ditemukan. Silakan login ulang.');
                return;
            }
            const editable = messages.filter((item, index) => item.senderKind === 'user' && !messages.slice(index + 1).some((next) => next.senderKind !== 'user'));
            if (editable.length === 0) {
                setError('Tidak ada pesan yang bisa dibersihkan. Balasan admin tetap tersimpan.');
                return;
            }
            for (const item of editable) {
                const res = await fetch('/api/support/thread', {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ messageId: item.id }),
                });
                if (!res.ok) {
                    const json = (await res.json().catch(() => null)) as {
                        error?: string;
                    } | null;
                    setError(json?.error ?? 'Sebagian pesan gagal dihapus.');
                    break;
                }
            }
            setConfirmClear(false);
            await load();
        }
        catch {
            setError('Tidak dapat menghubungi server. Coba lagi.');
        }
        finally {
            setClearing(false);
        }
    };
    const requestIdRef = useRef(0);
    const tokenRef = useRef<string | null>(null);
    const getToken = useCallback(async () => {
        if (tokenRef.current)
            return tokenRef.current;
        const { supabase } = await import('@/lib/supabase');
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token ?? null;
        tokenRef.current = token;
        return token;
    }, []);
    const load = useCallback(async () => {
        const requestId = requestIdRef.current + 1;
        requestIdRef.current = requestId;
        try {
            const token = await getToken();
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
    }, [getToken]);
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
        setNotice('');
        try {
            const token = await getToken();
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
            setNotice('Pesan terkirim.');
            await load();
        }
        catch {
            setError('Tidak dapat menghubungi server. Coba lagi.');
        }
        finally {
            setSending(false);
        }
    };
    const saveEdit = async (id: string) => {
        const body = editDraft.trim();
        if (!body || busyId)
            return;
        setBusyId(id);
        setNotice('');
        try {
            const token = await getToken();
            if (!token) {
                setError('Sesi tidak ditemukan. Silakan login ulang.');
                return;
            }
            const res = await fetch('/api/support/thread', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ messageId: id, message: body }),
            });
            const json = (await res.json().catch(() => null)) as { error?: string } | null;
            if (!res.ok) {
                setError(json?.error ?? 'Pesan gagal diubah.');
                return;
            }
            setEditingId(null);
            setEditDraft('');
            setError('');
            setNotice('Pesan diubah.');
            await load();
        }
        catch {
            setError('Tidak dapat menghubungi server. Coba lagi.');
        }
        finally {
            setBusyId(null);
        }
    };
    const removeMessage = async (id: string) => {
        if (busyId)
            return;
        setBusyId(id);
        setNotice('');
        try {
            const token = await getToken();
            if (!token) {
                setError('Sesi tidak ditemukan. Silakan login ulang.');
                return;
            }
            const res = await fetch('/api/support/thread', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ messageId: id }),
            });
            const json = (await res.json().catch(() => null)) as { error?: string } | null;
            if (!res.ok) {
                setError(json?.error ?? 'Pesan gagal dihapus.');
                return;
            }
            setEditingId(null);
            setError('');
            setNotice('Pesan dihapus.');
            await load();
        }
        catch {
            setError('Tidak dapat menghubungi server. Coba lagi.');
        }
        finally {
            setBusyId(null);
        }
    };
    return (<section aria-labelledby="bantuan-chat-judul" className={embedded
            ? 'flex h-full min-h-0 flex-col bg-white'
            : 'overflow-hidden rounded-2xl border border-border bg-white'}>
      <header className="flex items-center gap-3 border-b border-border bg-white px-4 py-4 sm:px-5">
        <Image src="/logo.avif" alt="ReBites" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-primary/20"/>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <h2 id="bantuan-chat-judul" className="truncate text-sm font-bold text-foreground">
              Butuh bantuan? Chat Admin
            </h2>
            <span className="relative inline-flex">
              <button type="button" aria-label="Penjelasan chat admin" aria-expanded={infoOpen} aria-describedby={infoOpen ? 'bantuan-chat-info' : undefined} onMouseEnter={() => setInfoOpen(true)} onMouseLeave={() => setInfoOpen(false)} onFocus={() => setInfoOpen(true)} onBlur={() => setInfoOpen(false)} onKeyDown={(event) => { if (event.key === 'Escape') setInfoOpen(false); }} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors duration-150 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden/>
              </button>
              {infoOpen && (<span role="tooltip" id="bantuan-chat-info" className="absolute left-1/2 top-[calc(100%+10px)] z-30 w-[min(16rem,calc(100vw-3rem))] -translate-x-1/2 rounded-xl bg-charcoal-900 px-3.5 py-3 shadow-[0_16px_36px_-16px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
                <span className="block text-[11px] font-bold text-white">Cara kerja chat admin</span>
                <span className="mt-1 block text-[11px] font-normal leading-relaxed text-white/75">Pesanmu masuk ke kotak tim ReBites dan dibalas di utas ini. Pesan bisa kamu ubah atau hapus sebelum dibalas. Jangan kirim kata sandi, OTP, atau data pribadi lain.</span>
                <span aria-hidden className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 bg-charcoal-900"/>
              </span>)}
            </span>
          </div>
          <div className="relative ml-auto shrink-0">
            <button type="button" onClick={() => setMenuOpen((value) => !value)} aria-label="Opsi percakapan" aria-expanded={menuOpen} className="flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <MoreHorizontal className="h-4 w-4" aria-hidden/>
            </button>
            {menuOpen && (<div className="absolute right-0 top-10 z-30 w-52 rounded-xl border border-border bg-white p-1.5 shadow-lg">
                <button type="button" onClick={() => { setMenuOpen(false); setConfirmClear(true); }} className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10">
                  <Trash2 className="h-4 w-4" aria-hidden/>
                  Bersihkan obrolan
                </button>
              </div>)}
          </div>
        </div>
      </header>

      {confirmClear && (<div className="border-b border-border bg-amber-50 px-4 py-3 sm:px-5">
          <p className="text-xs font-semibold text-foreground">Bersihkan obrolan ini?</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            Pesanmu yang belum dibalas admin akan dihapus. Balasan admin tetap tersimpan.
          </p>
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => setConfirmClear(false)} className="min-h-[36px] rounded-full border border-border bg-white px-4 text-xs font-semibold text-foreground">
              Batal
            </button>
            <button type="button" onClick={() => void clearConversation()} disabled={clearing} className="min-h-[36px] rounded-full bg-destructive px-4 text-xs font-semibold text-white disabled:opacity-60">
              {clearing ? 'Membersihkan…' : 'Ya, bersihkan'}
            </button>
          </div>
        </div>)}

      <div className={embedded
            ? 'flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-secondary/40 px-4 py-5 sm:px-5'
            : 'flex min-h-[320px] flex-col gap-3 bg-secondary/40 px-4 py-5 sm:px-5'}>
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
        </div>) : messages.length === 0 ? (<div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Headset className="h-6 w-6" aria-hidden/>
          </span>
          <p className="text-sm font-semibold text-foreground">Belum ada percakapan</p>
          <p className="max-w-[280px] text-xs leading-relaxed text-muted-foreground">Tulis kendalamu di kolom bawah. Pesan pertamamu akan muncul di sini setelah dikirim.</p>
        </div>) : (<ul className="flex flex-col gap-3">
          {messages.map((item, index) => {
              const fromUser = item.senderKind === 'user';
              const fromSystem = item.senderKind === 'system';
              const fromAdmin = item.senderKind === 'admin';
              const canEdit = fromUser && !messages.slice(index + 1).some((next) => next.senderKind !== 'user');
              return (<li key={item.id} className={fromUser ? 'flex justify-end' : 'flex items-start gap-2 justify-start'}>
                {fromAdmin ? (<Image src="/logo.avif" alt="ReBites" width={28} height={28} className="mt-5 h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-primary/20"/>) : null}
                <div className="flex max-w-[85%] flex-col items-end gap-1">
                  <div className={fromSystem
                        ? 'w-full rounded-xl border border-dashed border-sage-500/50 bg-sage-100/60 px-3.5 py-2.5'
                        : fromUser
                            ? 'w-full rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5'
                            : 'w-full rounded-2xl rounded-bl-md border border-border bg-white px-3.5 py-2.5'}>
                    <p className={fromUser
                        ? 'text-[11px] font-semibold uppercase tracking-[0.1em] text-white/70'
                        : 'text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground'}>
                      {supportSenderLabel(item.senderKind)}
                      {item.createdAt ? ` · ${formatWaktu(item.createdAt)}` : ''}
                    </p>
                    {editingId === item.id ? (<div className="mt-2 flex flex-col gap-2">
                      <textarea value={editDraft} onChange={(event) => setEditDraft(event.target.value.slice(0, SUPPORT_MESSAGE_MAX))} rows={2} maxLength={SUPPORT_MESSAGE_MAX} aria-label="Ubah pesan" className="w-full resize-none rounded-lg border border-white/40 bg-white px-2.5 py-2 text-[14px] text-charcoal-900 outline-none focus:border-primary"/>
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => setEditingId(null)} aria-label="Batal mengubah" className="flex h-9 w-9 items-center justify-center rounded-full text-white/80 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><X className="h-4 w-4" aria-hidden/></button>
                        <button type="button" onClick={() => void saveEdit(item.id)} disabled={busyId === item.id || !editDraft.trim()} aria-label="Simpan perubahan" className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-primary disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><Check className="h-4 w-4" aria-hidden/></button>
                      </div>
                    </div>) : (<p className={fromUser
                        ? 'mt-1 whitespace-pre-wrap text-[14px] leading-relaxed text-white'
                        : 'mt-1 whitespace-pre-wrap text-[14px] leading-relaxed text-charcoal-900'}>
                      {item.body}
                    </p>)}
                  </div>
                  {canEdit && editingId !== item.id && (<div className="flex gap-1">
                    <button type="button" onClick={() => { setEditingId(item.id); setEditDraft(item.body); }} aria-label="Ubah pesan" className="flex h-9 min-w-9 items-center justify-center rounded-full border border-border bg-white text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><Pencil className="h-3.5 w-3.5" aria-hidden/></button>
                    <button type="button" onClick={() => void removeMessage(item.id)} disabled={busyId === item.id} aria-label="Hapus pesan" className="flex h-9 min-w-9 items-center justify-center rounded-full border border-border bg-white text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" aria-hidden/></button>
                  </div>)}
                </div>
              </li>);
          })}
        </ul>)}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-border bg-white px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] sm:px-5">
        <div className="flex items-center gap-2">
          <input id="support-message" type="text" aria-label="Tulis pesan" value={draft} onChange={(event) => setDraft(event.target.value.slice(0, SUPPORT_MESSAGE_MAX))} maxLength={SUPPORT_MESSAGE_MAX} placeholder="Contoh: Pesanan saya belum sampai, bisa dibantu cek?" className="h-11 min-w-0 flex-1 rounded-full border border-border bg-secondary px-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"/>
          <button type="submit" disabled={sending || !draft.trim()} aria-label="Kirim pesan" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-colors duration-150 hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
            {sending ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden/> : <Send className="h-4 w-4" aria-hidden/>}
          </button>
        </div>
        {notice ? (<p role="status" className="mt-2 text-xs text-primary">{notice}</p>) : null}
        {error && status !== 'error' ? (<p role="alert" className="mt-2 text-xs leading-relaxed text-destructive">{error}</p>) : null}
      </form>
    </section>);
}
