'use client';

import { RequireAuth } from '@/app/components/auth/require-auth';
import { ChatAdminCard } from '@/app/components/pengaturan/chat-admin-card';
import { BuyerShell } from '@/app/components/shared/buyer-shell';

function BantuanView() {
    return (
        <BuyerShell>
            <main className="min-h-screen bg-white pb-24 lg:pb-12">
                <section className="border-b border-border/70 bg-white">
                    <div className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
                        <h1 className="font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-tight tracking-[-0.03em] text-primary">
                            Bantuan
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                            Kirim pertanyaan atau kendalamu langsung ke tim ReBites.
                        </p>
                    </div>
                </section>
                <section className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                    <ChatAdminCard />
                </section>
            </main>
        </BuyerShell>
    );
}

export default function BantuanPage() {
    return (
        <RequireAuth>
            <BantuanView />
        </RequireAuth>
    );
}
