import { Suspense } from 'react';
import { Skeleton } from "@/app/components/ui/skeleton";
import type { Metadata } from 'next';
import { OrderHistoryView } from '@/app/components/buyer/order-history/order-history-view';
import { RiwayatSidebarShell } from '@/app/components/buyer/order-history/riwayat-sidebar-shell';
import { RequireAuth } from '@/app/components/auth/require-auth';

export const metadata: Metadata = {
  title: 'Riwayat Pesanan | ReBites',
  description:
    'Lacak pesanan yang sedang berlangsung dan lihat riwayat belanja makanan di ReBites.',
};

export default function OrderHistoryPage() {
  return (
    <RequireAuth>
      <RiwayatSidebarShell>
        <Suspense
          fallback={
            <div className="space-y-5">
              <Skeleton className="h-14 w-56 rounded-xl bg-white ring-1 ring-border" />
              <Skeleton className="h-52 rounded-2xl bg-white ring-1 ring-border" />
            </div>
          }
        >
          <OrderHistoryView />
        </Suspense>
      </RiwayatSidebarShell>
    </RequireAuth>
  );
}
