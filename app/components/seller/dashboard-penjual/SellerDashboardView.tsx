'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { BadgeCheck, Crown, MessageCircle, Plus, ShoppingBag } from 'lucide-react';
import { Skeleton } from '@/app/components/ui/skeleton';
import { BestSellingMenuRow } from './BestSellingMenuRow';
import { DetailedReportCard, type StatsPeriod } from './DetailedReportCard';
import { SellerShell } from './SellerShell';
import { StoreRatingCard } from './StoreRatingCard';
import { useStoreChatBadge } from '@/lib/store-chat-badge';
import { useSellerPlan } from '@/lib/seller-plan';
import { sellerStorePath } from '@/lib/seller-store-path';
const SalesStatsCard = dynamic(() => import('./SalesStatsCard').then((m) => m.SalesStatsCard), {
    ssr: false,
    loading: () => <Skeleton className="h-[300px] rounded-3xl"/>,
});
export function SellerDashboardView({ storeId }: { storeId: string }) {
    const [period, setPeriod] = useState<StatsPeriod>('7-hari');
    const { plan } = useSellerPlan();
    const chatBadge = useStoreChatBadge().seller;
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
          <h1 className="font-display text-[clamp(1.35rem,4vw,1.75rem)] font-semibold leading-tight tracking-[-0.01em] text-primary">
            Halo, <span className="font-extralight italic">{firstName || 'Penjual'}</span>
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Pantau penjualan dan pesanan masuk tokomu.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {plan.verifiedBadge && (<span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-primary/10 px-3 text-[11px] font-semibold text-primary">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden/>
            Terverifikasi
          </span>)}
          <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-secondary px-3 text-[11px] font-semibold text-foreground">
            <Crown className="h-3.5 w-3.5 text-primary" aria-hidden/>
            {plan.label}
          </span>
        </div>
      </header>

      <nav aria-label="Aksi penjual" className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <Link href={sellerStorePath(storeId, 'tambahMenu')} aria-label="Tambah Menu" title="Tambah Menu" className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          <Plus className="h-4 w-4" aria-hidden/>
          Tambah
        </Link>
        <Link href={sellerStorePath(storeId, 'pesanan')} aria-label="Pesanan Masuk" title="Pesanan Masuk" className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-border bg-white px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          <ShoppingBag className="h-4 w-4" aria-hidden/>
          Pesanan
        </Link>
        <Link href={sellerStorePath(storeId, 'chat')} aria-label="Chat Toko" title="Chat Toko" className="relative inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-border bg-white px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          <MessageCircle className="h-4 w-4 text-warning-strong" aria-hidden/>
          Chat
          {chatBadge > 0 && (<span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-warning px-0.5 text-[9px] font-bold leading-none text-warning-foreground" aria-label={`${chatBadge} pesan belum dibaca`}>
            {chatBadge > 9 ? '9+' : chatBadge}
          </span>)}
        </Link>
        <Link href={sellerStorePath(storeId, 'langganan')} aria-label="Kelola Paket Langganan" title="Kelola Paket Langganan" className="inline-flex min-h-[44px] items-center justify-center rounded-full px-2 text-[11px] font-semibold text-primary transition-colors hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:ml-auto">
          Kelola Paket
        </Link>
      </nav>

      <div className="mt-5 space-y-5 sm:mt-6 sm:space-y-6">
        <SalesStatsCard period={period} onPeriodChange={setPeriod}/>
        <DetailedReportCard />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
          <StoreRatingCard />
          <BestSellingMenuRow />
        </div>
      </div>
    </SellerShell>);
}
