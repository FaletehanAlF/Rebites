'use client';
import { useState } from 'react';
import { SellerShell } from '@/app/components/seller/dashboard-penjual/SellerShell';
import { SellerActionCard, VerificationProgressCard } from '@/app/components/seller/dashboard-penjual/SellerActionCard';
import { SalesStatsCard } from '@/app/components/seller/dashboard-penjual/SalesStatsCard';
import { StoreVisitorCard } from '@/app/components/seller/dashboard-penjual/StoreVisitorCard';
import type { StatsPeriod } from '@/app/components/seller/dashboard-penjual/DetailedReportCard';

export default function PerformaTokoPage() {
    const [period, setPeriod] = useState<StatsPeriod>('7-hari');
    return (<SellerShell>
      <header className="min-w-0">
        <h1 className="font-display text-[clamp(1.35rem,4vw,1.75rem)] font-semibold leading-tight tracking-[-0.01em] text-primary">
          Performa Toko
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Pantau penjualan, pengunjung, dan syarat toko terverifikasi di satu tempat.
        </p>
      </header>
      <div className="mt-5 space-y-5 sm:mt-6 sm:space-y-6">
        <SalesStatsCard period={period} onPeriodChange={setPeriod}/>
        <StoreVisitorCard />
        <SellerActionCard />
        <VerificationProgressCard />
      </div>
    </SellerShell>);
}
