'use client';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, BadgeCheck } from 'lucide-react';
import { ChatAdminCard } from '@/app/components/pengaturan/chat-admin-card';

// Halaman chat admin meniru tata letak chat toko: daftar kontak di kiri,
// percakapan di kanan. Di ponsel hanya percakapan yang tampil.
export function ChatAdminPageView() {
    return (<main className="flex h-[100dvh] min-h-0 flex-col overflow-hidden bg-secondary">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-white px-4 md:hidden">
        <Link href="/chat" aria-label="Kembali ke daftar chat" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <ArrowLeft className="h-5 w-5" aria-hidden/>
        </Link>
        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-primary">
          <Image src="/logo.avif" alt="" fill sizes="36px" className="object-cover"/>
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 truncate text-sm font-semibold text-foreground">
            ReBites Admin
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden/>
          </p>
          <p className="truncate text-[11px] text-muted-foreground">Tim dukungan resmi</p>
        </div>
      </header>

      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 overflow-hidden md:px-4 md:py-4">
        <div className="flex min-h-0 w-full overflow-hidden bg-white md:rounded-2xl md:border md:border-border">
          <aside className="hidden w-[320px] shrink-0 flex-col border-r border-border bg-white md:flex">
            <div className="px-4 pb-2 pt-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Kontak utama
              </p>
            </div>
            <div className="mx-2 flex items-center gap-3 rounded-xl bg-accent/60 px-3 py-3">
              <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-primary ring-1 ring-primary/20">
                <Image src="/logo.avif" alt="ReBites" fill sizes="44px" className="object-cover"/>
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1 truncate text-sm font-semibold text-foreground">
                  ReBites Admin
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden/>
                </p>
                <p className="truncate text-xs text-muted-foreground">Tim dukungan resmi</p>
              </div>
            </div>
            <p className="mx-4 mt-3 text-[11px] leading-relaxed text-muted-foreground">
              Satu-satunya kanal bantuan resmi ReBites. Balasan masuk ke utas ini.
            </p>
            <Link href="/chat" className="mx-4 mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-primary underline-offset-2 hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden/>
              Kembali ke daftar chat
            </Link>
          </aside>

          <div className="min-h-0 min-w-0 flex-1">
            <ChatAdminCard embedded />
          </div>
        </div>
      </div>
    </main>);
}
