'use client';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ChatAdminCard } from '@/app/components/pengaturan/chat-admin-card';

// Halaman chat admin sengaja tanpa sidebar/bottom nav: di ponsel popup
// diganti halaman penuh supaya ruang mengetik lebih lega.
export function ChatAdminPageView() {
    return (<main className="min-h-[100dvh] bg-secondary">
      <header className="sticky top-0 z-10 border-b border-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-3 px-4 sm:px-6">
          <Link href="/chat" aria-label="Kembali ke daftar chat" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <ArrowLeft className="h-5 w-5" aria-hidden/>
          </Link>
          <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-primary">
            <Image src="/logo.avif" alt="" fill sizes="40px" className="object-cover"/>
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">ReBites Admin</p>
            <p className="truncate text-[11px] text-muted-foreground">Tim dukungan ReBites</p>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-3xl px-3 py-4 sm:px-6">
        <ChatAdminCard />
      </div>
    </main>);
}
