'use client';
import { useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import { isValidNewPassword, NEW_PASSWORD_MIN_LENGTH } from '@/lib/account-password';
const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white';
export function UbahKataSandiCard() {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (loading)
            return;
        setError('');
        setSuccess(false);
        if (!currentPassword) {
            setError('Kata sandi saat ini wajib diisi.');
            return;
        }
        if (!isValidNewPassword(newPassword)) {
            setError(`Kata sandi baru minimal ${NEW_PASSWORD_MIN_LENGTH} karakter dan harus memuat huruf serta angka.`);
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('Konfirmasi kata sandi baru tidak cocok.');
            return;
        }
        setLoading(true);
        try {
            const { supabase } = await import('@/lib/supabase');
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) {
                setError('Sesi tidak ditemukan. Silakan login ulang.');
                return;
            }
            const res = await fetch('/api/profile/password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ currentPassword, newPassword }),
            });
            const json = (await res.json().catch(() => null)) as { error?: string } | null;
            if (!res.ok) {
                setError(json?.error ?? 'Kata sandi gagal diperbarui. Coba lagi.');
                return;
            }
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setSuccess(true);
        }
        catch {
            setError('Tidak dapat menghubungi server. Periksa koneksimu, lalu coba lagi.');
        }
        finally {
            setLoading(false);
        }
    };
    return (<section aria-labelledby="pengaturan-kata-sandi">
      <h2 id="pengaturan-kata-sandi" className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        Keamanan akun
      </h2>
      <div className="mt-3 rounded-2xl border border-border bg-white p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
            <KeyRound className="h-[18px] w-[18px]" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground">Ubah Kata Sandi</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Masukkan kata sandi saat ini untuk memverifikasi, lalu tentukan kata sandi baru.
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4" noValidate>
          <div>
            <label htmlFor="current-password" className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Kata sandi saat ini
            </label>
            <div className="group flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2.5 transition-colors focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/15">
              <input id="current-password" name="currentPassword" type={showCurrent ? 'text' : 'password'} autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="w-full bg-transparent py-1 text-[14px] leading-none text-foreground outline-none" />
              <button type="button" onClick={() => setShowCurrent((value) => !value)} aria-label={showCurrent ? 'Sembunyikan kata sandi saat ini' : 'Tampilkan kata sandi saat ini'} className="shrink-0 rounded-sm p-0.5 text-muted-foreground/55 hover:text-primary">
                {showCurrent ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="new-password-settings" className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Kata sandi baru
            </label>
            <div className="group flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2.5 transition-colors focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/15">
              <input id="new-password-settings" name="newPassword" type={showNew ? 'text' : 'password'} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="w-full bg-transparent py-1 text-[14px] leading-none text-foreground outline-none" />
              <button type="button" onClick={() => setShowNew((value) => !value)} aria-label={showNew ? 'Sembunyikan kata sandi baru' : 'Tampilkan kata sandi baru'} className="shrink-0 rounded-sm p-0.5 text-muted-foreground/55 hover:text-primary">
                {showNew ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="confirm-new-password-settings" className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Konfirmasi kata sandi baru
            </label>
            <div className="group flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2.5 transition-colors focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/15">
              <input id="confirm-new-password-settings" name="confirmPassword" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full bg-transparent py-1 text-[14px] leading-none text-foreground outline-none" />
              <button type="button" onClick={() => setShowConfirm((value) => !value)} aria-label={showConfirm ? 'Sembunyikan konfirmasi kata sandi' : 'Tampilkan konfirmasi kata sandi'} className="shrink-0 rounded-sm p-0.5 text-muted-foreground/55 hover:text-primary">
                {showConfirm ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
              </button>
            </div>
          </div>
          {error && (<p role="alert" className="rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-[12px] leading-relaxed text-destructive">
            {error}
          </p>)}
          {success && (<p role="status" className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-[12px] leading-relaxed text-primary">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
            Kata sandi berhasil diperbarui.
          </p>)}
          <button type="submit" disabled={loading} className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[12px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-70 ${FOCUS_RING}`}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
            {loading ? 'Menyimpan…' : 'Simpan Kata Sandi'}
          </button>
        </form>
      </div>
    </section>);
}