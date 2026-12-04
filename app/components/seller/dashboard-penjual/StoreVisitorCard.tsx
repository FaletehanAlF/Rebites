'use client';
import { useCallback, useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, } from 'recharts';
import { AlertCircle, Eye, RefreshCw, UsersRound } from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-token';
import { Card } from './Card';
import { Skeleton } from '@/app/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface VisitorPoint {
    day: string;
    visitors: number;
    visits: number;
}

interface VisitorStats {
    totalVisitors: number;
    totalVisits: number;
    today: number;
    yesterday: number;
    rangeVisitors: number;
    daily: VisitorPoint[];
}

const RENTANG = [
    { value: 7, label: '7 hari' },
    { value: 14, label: '14 hari' },
    { value: 30, label: '30 hari' },
] as const;

function angka(value: unknown): number {
    const parsed = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed) : 0;
}

function tanggal(iso: string): string {
    const date = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(date.getTime()))
        return iso;
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function TooltipPengunjung({ active, payload }: {
    active?: boolean;
    payload?: readonly { payload?: VisitorPoint }[];
}) {
    const point = active ? payload?.[0]?.payload : undefined;
    if (!point)
        return null;
    return (<div className="rounded-xl border border-border bg-white px-3 py-2 text-xs shadow-[0_12px_30px_-16px_rgba(30,42,34,0.5)]">
      <p className="font-semibold text-foreground">{tanggal(point.day)}</p>
      <p className="mt-1 tabular-nums text-foreground">
        <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-primary" aria-hidden/>
        {point.visitors} pengunjung unik
      </p>
      <p className="mt-0.5 tabular-nums text-muted-foreground">{point.visits} kunjungan</p>
    </div>);
}

export function StoreVisitorCard() {
    const [rentang, setRentang] = useState<number>(14);
    const [data, setData] = useState<VisitorStats | null>(null);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [pesan, setPesan] = useState('');
    const muat = useCallback(async () => {
        setStatus('loading');
        setPesan('');
        try {
            const res = await fetchWithAuth(`/api/seller/store-visitors?range=${rentang}`, {
                cache: 'no-store',
            });
            const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
            if (!res.ok) {
                setPesan(json && typeof json.error === 'string' ? json.error : 'Gagal memuat pengunjung toko.');
                setStatus('error');
                return;
            }
            if (!json) {
                setPesan('Data pengunjung tidak dapat dibaca.');
                setStatus('error');
                return;
            }
            const daily = Array.isArray(json.daily)
                ? json.daily.map((entry) => {
                    const row = entry && typeof entry === 'object' ? entry as Record<string, unknown> : {};
                    return {
                        day: typeof row.day === 'string' ? row.day : '',
                        visitors: angka(row.visitors),
                        visits: angka(row.visits),
                    };
                }).filter((point) => /^\d{4}-\d{2}-\d{2}$/.test(point.day))
                : [];
            setData({
                totalVisitors: angka(json.totalVisitors),
                totalVisits: angka(json.totalVisits),
                today: angka(json.today),
                yesterday: angka(json.yesterday),
                rangeVisitors: angka(json.rangeVisitors),
                daily,
            });
            setStatus('ready');
        }
        catch {
            setPesan('Tidak dapat menghubungi server. Periksa koneksimu, lalu coba lagi.');
            setStatus('error');
        }
    }, [rentang]);
    useEffect(() => {
        void muat();
        const intervalId = window.setInterval(() => {
            if (document.visibilityState === 'visible')
                void muat();
        }, 30000);
        const onVisible = () => {
            if (document.visibilityState === 'visible')
                void muat();
        };
        document.addEventListener('visibilitychange', onVisible);
        return () => {
            window.clearInterval(intervalId);
            document.removeEventListener('visibilitychange', onVisible);
        };
    }, [muat]);
    const points = data?.daily.map((point) => ({
        ...point,
        label: tanggal(point.day),
    })) ?? [];
    return (<Card>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Pengunjung Toko
          </p>
          <h2 className="mt-1 font-display text-lg font-medium tracking-tight text-primary">
            Siapa yang mampir ke tokomu
          </h2>
        </div>
        <div role="group" aria-label="Pilih rentang pengunjung" className="flex flex-wrap items-center gap-1.5">
          {RENTANG.map((option) => (<button key={option.value} type="button" onClick={() => setRentang(option.value)} aria-pressed={rentang === option.value} className={cn('inline-flex min-h-[36px] items-center rounded-full px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2', rentang === option.value ? 'bg-primary text-white' : 'bg-secondary text-foreground hover:bg-emerald-50 hover:text-primary')}>
            {option.label}
          </button>))}
        </div>
      </div>

      {status === 'loading' ? (<div role="status" aria-label="Memuat pengunjung toko" className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (<Skeleton key={i} className="h-20 rounded-2xl bg-secondary"/>))}
        </div>
        <Skeleton className="h-56 rounded-2xl bg-secondary"/>
      </div>) : status === 'error' ? (<div className="mt-5 flex flex-col items-start gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-5 w-5" aria-hidden/>
        </span>
        <p className="text-sm font-semibold text-foreground">Pengunjung belum termuat</p>
        <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">{pesan}</p>
        <button type="button" onClick={() => void muat()} className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden/>
          Coba lagi
        </button>
      </div>) : data ? (<>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-secondary p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <Eye className="h-3.5 w-3.5" aria-hidden/>
              Hari ini
            </p>
            <p className="mt-1.5 font-display text-2xl font-medium leading-none tabular-nums text-primary">
              {data.today.toLocaleString('id-ID')}
            </p>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Kemarin {data.yesterday.toLocaleString('id-ID')} pengunjung
            </p>
          </div>
          <div className="rounded-2xl bg-secondary p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <UsersRound className="h-3.5 w-3.5" aria-hidden/>
              Total pengunjung
            </p>
            <p className="mt-1.5 font-display text-2xl font-medium leading-none tabular-nums text-primary">
              {data.totalVisitors.toLocaleString('id-ID')}
            </p>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              {data.totalVisits.toLocaleString('id-ID')} kunjungan tercatat
            </p>
          </div>
          <div className="rounded-2xl bg-secondary p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Dalam {rentang} hari
            </p>
            <p className="mt-1.5 font-display text-2xl font-medium leading-none tabular-nums text-primary">
              {data.rangeVisitors.toLocaleString('id-ID')}
            </p>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Pengunjung unik, satu orang dihitung sekali
            </p>
          </div>
        </div>

        <div className="mt-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-foreground">
              Garis kunjungan {rentang} hari terakhir
            </p>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden/>
              Pengunjung unik
            </span>
          </div>
          {points.length === 0 ? (<p className="mt-4 rounded-2xl bg-secondary/60 px-4 py-10 text-center text-sm text-muted-foreground">
            Belum ada kunjungan pada rentang ini. Angka akan muncul saat pembeli membuka tokomu.
          </p>) : (<div className="mt-4 h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="warna-pengunjung-toko" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.22}/>
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.02}/>
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3"/>
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} dy={6} interval="preserveStartEnd" minTickGap={24}/>
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} width={36}/>
                <Tooltip content={<TooltipPengunjung/>}/>
                <Area type="monotone" dataKey="visitors" name="Pengunjung unik" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#warna-pengunjung-toko)" dot={false} activeDot={{ r: 4 }} isAnimationActive animationDuration={600}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>)}
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Angka diperbarui otomatis. Kunjungan admin tidak dihitung.
          </p>
        </div>
      </>) : null}
    </Card>);
}
