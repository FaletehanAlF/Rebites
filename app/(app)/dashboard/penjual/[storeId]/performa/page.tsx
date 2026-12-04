'use client';
import { SellerShell } from '@/app/components/seller/dashboard-penjual/SellerShell';
import { SellerActionCard, VerificationProgressCard } from '@/app/components/seller/dashboard-penjual/SellerActionCard';
import { StoreVisitorCard } from '@/app/components/seller/dashboard-penjual/StoreVisitorCard';

export default function PerformaTokoPage() {
    return (<SellerShell>
      <header className="min-w-0">
        <h1 className="font-display text-[clamp(1.35rem,4vw,1.75rem)] font-semibold leading-tight tracking-[-0.01em] text-primary">
          Performa Toko
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Pantau pengunjung dan syarat toko terverifikasi di satu tempat.
        </p>
      </header>
      <div className="mt-5 space-y-5 sm:mt-6 sm:space-y-6">
        <StoreVisitorCard />
        <SellerActionCard />
        <VerificationProgressCard />
      </div>
    </SellerShell>);
}
