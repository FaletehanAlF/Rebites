import { Suspense } from 'react';
import { Skeleton } from "@/app/components/ui/skeleton";
import type { Metadata } from 'next';
import { BuyerNotificationView } from '@/app/components/shared/notification/buyer-notification-view';
import { NotificationSidebarShell } from '@/app/components/shared/notification/notification-shell';
import { RequireAuth } from '@/app/components/auth/require-auth';

export const metadata: Metadata = {
  title: 'Notifikasi | ReBites',
  description: 'Lihat notifikasi pesanan dan promosi untuk pembeli ReBites.',
};

export default function BuyerNotificationPage() {
  return (
    <RequireAuth>
      <NotificationSidebarShell>
        <Suspense
          fallback={
            <div className="space-y-4">
              <Skeleton className="h-10 w-48 rounded-xl bg-white ring-1 ring-border" />
              <div className="flex gap-2">
                <Skeleton className="h-9 w-16 rounded-full bg-white ring-1 ring-border" />
                <Skeleton className="h-9 w-20 rounded-full bg-white ring-1 ring-border" />
              </div>
              {[1, 2, 3].map((i) => (
                <Skeleton
                  key={i}
                  className="h-24 rounded-2xl bg-white ring-1 ring-border"
                />
              ))}
            </div>
          }
        >
          <BuyerNotificationView />
        </Suspense>
      </NotificationSidebarShell>
    </RequireAuth>
  );
}
