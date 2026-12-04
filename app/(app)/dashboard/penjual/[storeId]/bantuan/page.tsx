'use client';

import { ChatAdminCard } from '@/app/components/pengaturan/chat-admin-card';
import { SellerShell } from '@/app/components/seller/dashboard-penjual/SellerShell';

export default function SellerBantuanPage() {
    return (<SellerShell>
      <section className="max-w-3xl">
        <h1 className="font-display text-xl font-semibold tracking-tight text-primary">
          Bantuan
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Kirim pertanyaan atau kendalamu langsung ke tim ReBites.
        </p>
        <div className="mt-5">
          <ChatAdminCard />
        </div>
      </section>
    </SellerShell>);
}
