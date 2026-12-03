'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Crown, Plus, ShoppingBag } from 'lucide-react';
import { Skeleton } from '@/app/components/ui/skeleton';
import { DetailedReportCard, type StatsPeriod } from './DetailedReportCard';
import { StoreCard } from './StoreCard';
import { SellerShell } from './SellerShell';
import { useSellerPlan } from '@/lib/seller-plan';
import { sellerStorePath } from '@/lib/seller-store-path';
const SalesStatsCard = dynamic(() => import('./SalesStatsCard').then((m) => m.SalesStatsCard), {
    ssr: false,
    loading: () => <Skeleton className="h-[300px] rounded-3xl"/>,
});
export function SellerDashboardView({ storeId }: { storeId: string }) {
    const [period, setPeriod] = useState<StatsPeriod>('7-hari');
    const { plan } = useSellerPlan();
    const [firstName, setFirstName] = useState('');
    useEffect(() => {
        let aktif = true;
        (async () => {
            const { supabase } = await import('@/lib/supabase');
            const { data: { session } } = await supabase.auth.getSession();
            if (!aktif) return;
            const nama = (session?.user.user_metadata?.full_name as string) ?? '';
            setFirstName(nama.split(' ')[0] || '');
        })();
        return () => {
            aktif = false;
        };
    }, []);
    return (<SellerShell>
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold leading-tight tracking-[-0.01em] text-primary">
            Halo, <span className="font-extralight italic">{firstName || 'Penjual'}</span>
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
           Lihat penjualan, lalu lanjutkan dengan menambah menu atau memeriksa pesanan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-foreground">
            <Crown className="h-3.5 w-3.5 text-primary" aria-hidden/>
            Paket Aktif · {plan.label}
          </span>
          <Link href={sellerStorePath(storeId, 'langganan')} className="inline-flex items-center gap-1.5 rounded-full border border-primary px-3.5 py-1.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
            Kelola Paket Langganan
          </Link>
        </div>
      </header>

      <nav aria-label="Aksi penjual" className="mt-5 grid grid-cols-2 gap-3">
        <Link href={sellerStorePath(storeId, 'tambahMenu')} className="group flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-dark">
          <Plus className="h-4 w-4" aria-hidden/>
          Tambah Menu
        </Link>
        <Link href={sellerStorePath(storeId, 'pesanan')} className="group flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary">
          <ShoppingBag className="h-4 w-4" aria-hidden/>
          Pesanan Masuk
        </Link>
      </nav>

      <div className="mt-6 space-y-6">
        <SalesStatsCard period={period} onPeriodChange={setPeriod}/>
        <DetailedReportCard />
        <StoreCard />
      </div>
    </SellerShell>);
}
