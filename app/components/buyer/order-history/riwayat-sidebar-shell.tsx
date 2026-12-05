'use client';
import { BuyerShell } from '@/app/components/shared/buyer-shell';
export function RiwayatSidebarShell({ children, title = 'Riwayat Pesanan', description = 'Pantau pesanan yang sedang berjalan dan buka kembali pesanan yang sudah selesai.', }: {
    children: React.ReactNode;
    title?: string;
    description?: string;
}) {
    return (<BuyerShell>
      <div className="border-b border-hairline/70 bg-cream-50">
        <div className="mx-auto w-full max-w-6xl px-4 pb-6 pt-6 sm:px-6 lg:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sage-600">
            Akun saya
          </p>
          <h1 className="mt-2 text-balance font-display text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 max-w-prose text-pretty text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-14">
        {children}
      </main>
    </BuyerShell>);
}