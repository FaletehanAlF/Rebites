'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Crown } from 'lucide-react';
import { SellerShell } from '@/app/components/seller/dashboard-penjual/SellerShell';
import { Skeleton } from '@/app/components/ui/skeleton';
import { TopCategoryCard } from '@/app/components/seller/dashboard-penjual/TopCategoryCard';
import { useStoreRouteId } from '@/hooks/use-store-route-id';
import { sellerStorePath } from '@/lib/seller-store-path';
const SalesActivityChartCard = dynamic(() => import('@/app/components/seller/dashboard-penjual/SalesActivityChartCard').then((m) => m.SalesActivityChartCard), {
    ssr: false,
    loading: () => <Skeleton className="h-[340px] rounded-3xl"/>,
});
export default function PerformaTokoPage() {
    const storeId = useStoreRouteId();
    return (<SellerShell>
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(1.35rem,4vw,1.75rem)] font-semibold leading-tight tracking-[-0.01em] text-primary">
            Performa Toko
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Lihat tren penjualan dan kategori menu yang paling diminati pembeli.
          </p>
        </div>
        <Link href={sellerStorePath(storeId, 'langganan')} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-primary px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          <Crown className="h-3.5 w-3.5" aria-hidden/>
          Kelola Paket Langganan
        </Link>
      </header>
      <div className="mt-5 space-y-5 sm:mt-6 sm:space-y-6">
        <SalesActivityChartCard />
        <TopCategoryCard />
      </div>
    </SellerShell>);
}
