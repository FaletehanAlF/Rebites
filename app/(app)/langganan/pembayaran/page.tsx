import { Suspense } from 'react';
import { Skeleton } from '@/app/components/ui/skeleton';
import type { Metadata } from 'next';
import { SubscriptionCheckoutView } from '@/app/components/seller/subscription/subscription-checkout-view';
import { RequireAuth } from '@/app/components/auth/require-auth';

export const metadata: Metadata = {
  title: 'Pembayaran Langganan | ReBites',
  description:
    'Selesaikan langganan paket penjual ReBites untuk mengaktifkan toko UMKM kamu.',
};

export default function SubscriptionPaymentPage() {
  return (
    <RequireAuth>
    <main className="min-h-screen bg-secondary px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-[980px]">
        <Suspense
          fallback={
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="h-[420px] bg-white p-8">
                  <Skeleton className="h-6 w-32 rounded-full" />
                  <div className="mt-6 space-y-3">
                    <Skeleton className="h-4 w-full rounded-full" />
                    <Skeleton className="h-4 w-3/4 rounded-full" />
                  </div>
                </div>
                <div className="h-[420px] bg-muted p-8">
                  <Skeleton className="h-32 w-full rounded-full" />
                </div>
              </div>
            </div>
          }
        >
          <SubscriptionCheckoutView />
        </Suspense>
      </div>
    </main>
    </RequireAuth>
  );
}
