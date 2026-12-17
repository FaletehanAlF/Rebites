'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Coins, KeyRound, MapPin, PanelLeftClose, PanelLeftOpen, Store, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCurrentUser } from '@/lib/current-user';
import { useProfile } from '@/hooks/use-profile';
import { RequireAuth } from '@/app/components/auth/require-auth';
import { BuyerShell, getSidebarCollapsedPreference, setSidebarCollapsedPreference, SIDEBAR_COLLAPSED_CHANGED_EVENT } from '@/app/components/shared/buyer-shell';

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white';

const ACCOUNT_LINKS = [
    {
        href: "/profile",
        icon: User,
        title: 'Kelola Profil',
        description: 'Ubah nama, foto profil, dan informasi akun.',
    },
    {
        href: "/alamat",
        icon: MapPin,
        title: 'Alamat Pengiriman',
        description: 'Perbarui alamat utama untuk pengiriman pesanan.',
    },
    {
        href: "/pengaturan/coin",
        icon: Coins,
        title: 'ReBites Coin',
        description: 'Lihat saldo dan riwayat koin, termasuk yang diberikan tim ReBites.',
    },
    {
        href: "/toko-diikuti",
        icon: Store,
        title: 'Toko Diikuti',
        description: 'Kelola daftar toko yang kamu ikuti.',
    },
    {
        href: "/auth/forgotPassword",
        icon: KeyRound,
        title: 'Ubah Kata Sandi',
        description: 'Atur ulang kata sandi akunmu lewat email.',
    },
] as const;

function PengaturanView() {
    const { user, loading } = useCurrentUser();
    const { avatarUrl } = useProfile();
    const [compactSidebar, setCompactSidebar] = useState(false);

    useEffect(() => {
        setCompactSidebar(getSidebarCollapsedPreference());
        const sync = () => setCompactSidebar(getSidebarCollapsedPreference());
        window.addEventListener(SIDEBAR_COLLAPSED_CHANGED_EVENT, sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener(SIDEBAR_COLLAPSED_CHANGED_EVENT, sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    const handleToggleCompact = () => {
        const next = !compactSidebar;
        setCompactSidebar(next);
        setSidebarCollapsedPreference(next);
    };

    const name = user?.fullName ?? 'Pengguna ReBites';
    const email = user?.email ?? '';
    const initial = name.trim().charAt(0).toUpperCase() || 'R';

    return (
        <BuyerShell>
            <div className="border-b border-hairline/70 bg-cream-50">
                <div className="mx-auto w-full max-w-5xl px-4 pb-7 pt-6 sm:px-6 sm:pt-8 lg:px-8">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sage-600">
                        Akun saya
                    </p>
                    <h1 className="mt-2 text-balance font-display text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
                        Pengaturan
                    </h1>
                    <p className="mt-2 max-w-prose text-pretty text-sm leading-relaxed text-muted-foreground">
                        Kelola profil, alamat, dan preferensi tampilan akunmu.
                    </p>
                    <div className="mt-5 flex items-center gap-3.5 rounded-2xl border border-hairline bg-white p-4">
                        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-lg font-bold text-primary-foreground-strong">
                            {avatarUrl ? (
                                <Image src={avatarUrl} alt={name} fill sizes="48px" unoptimized className="object-cover" />
                            ) : (
                                initial
                            )}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-charcoal-900">
                                {loading ? 'Memuat…' : name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                {loading ? 'Mengambil data akun' : email || 'Email belum tersedia'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-14">
                <section aria-labelledby="pengaturan-akun">
                    <h2
                        id="pengaturan-akun"
                        className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground"
                    >
                        Akun
                    </h2>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {ACCOUNT_LINKS.map(({ href, icon: Icon, title, description }) => (
                            <Link
                                key={href}
                                href={href}
                                className={cn(
                                    'group flex min-h-[76px] items-start gap-3.5 rounded-2xl border border-hairline bg-white p-4 transition-colors duration-150 hover:border-primary/40',
                                    FOCUS_RING
                                )}
                            >
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-100 text-primary">
                                    <Icon className="h-[18px] w-[18px]" aria-hidden />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-bold text-charcoal-900">
                                        {title}
                                    </span>
                                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                        {description}
                                    </span>
                                </span>
                                <ArrowRight
                                    className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                                    aria-hidden
                                />
                            </Link>
                        ))}
                    </div>
                </section>

                <section aria-labelledby="pengaturan-preferensi" className="mt-7">
                    <h2
                        id="pengaturan-preferensi"
                        className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground"
                    >
                        Preferensi
                    </h2>
                    <div className="mt-3 rounded-2xl border border-hairline bg-white p-4 sm:p-5">
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-sm font-bold text-charcoal-900">
                                    Mode navigasi ringkas
                                </p>
                                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                                    Sidebar hanya menampilkan ikon supaya konten lebih lebar. Berlaku di desktop.
                                </p>
                            </div>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={compactSidebar}
                                aria-label="Aktifkan mode navigasi ringkas"
                                onClick={handleToggleCompact}
                                className={cn(
                                    'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150',
                                    compactSidebar ? 'bg-primary' : 'bg-cream-200',
                                    FOCUS_RING
                                )}
                            >
                                <span
                                    className={cn(
                                        'absolute h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150',
                                        compactSidebar ? 'translate-x-[1.4rem]' : 'translate-x-0.5'
                                    )}
                                />
                                <span className="sr-only">
                                    {compactSidebar ? 'Aktif' : 'Nonaktif'}
                                </span>
                            </button>
                        </div>
                        <p className="mt-3 flex items-center gap-1.5 border-t border-hairline pt-3 text-[11px] text-muted-foreground">
                            {compactSidebar ? (
                                <>
                                    <PanelLeftClose className="h-3.5 w-3.5" aria-hidden />
                                    Sidebar ringkas aktif
                                </>
                            ) : (
                                <>
                                    <PanelLeftOpen className="h-3.5 w-3.5" aria-hidden />
                                    Sidebar penuh aktif
                                </>
                            )}
                        </p>
                    </div>
                </section>
            </main>
        </BuyerShell>
    );
}

export default function PengaturanPage() {
    return (
        <RequireAuth>
            <PengaturanView />
        </RequireAuth>
    );
}
