'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, CheckCircle2, Clock3, MessageCircle, Package, ShoppingBag, Utensils } from 'lucide-react';
import { Card } from './Card';
import { Skeleton } from '@/app/components/ui/skeleton';
import { SalesEmptyState } from './SalesEmptyState';
import { useSellerOrders } from '@/hooks/seller/use-seller-orders';
import { useSellerProducts } from '@/hooks/seller/use-seller-products';
import { useStoreChatBadge } from '@/lib/store-chat-badge';
import { sellerStorePath } from '@/lib/seller-store-path';
import { useStoreRouteId } from '@/hooks/use-store-route-id';
import { getSellerReviews, REVIEWS_UPDATED_EVENT } from '@/lib/review-storage';
import { VERIFICATION_MIN_ORDERS, VERIFICATION_MIN_PRODUCTS, VERIFICATION_MIN_RATING } from '@/lib/verification-requirements';

export function SellerActionCard() {
    const storeId = useStoreRouteId();
    const { orders, hydrated: ordersHydrated } = useSellerOrders();
    const { products, hydrated: productsHydrated } = useSellerProducts();
    const chatUnread = useStoreChatBadge().seller;

    const needAction = orders.filter((order) => {
        const status = (order.orderStatus ?? order.status ?? '').toLowerCase();
        return status === 'paid' || status === 'processing';
    }).length;
    const outOfStock = products.filter((product) => Number(product.stock ?? 0) <= 0).length;
    const awaitingReview = products.filter((product) => product.verificationStatus === 'pending').length;

    const rows = [
        { label: 'Pesanan perlu diproses', value: needAction, href: sellerStorePath(storeId, 'pesanan'), icon: ShoppingBag },
        { label: 'Menu menunggu verifikasi', value: awaitingReview, href: sellerStorePath(storeId, 'menu'), icon: Utensils },
        { label: 'Menu kehabisan stok', value: outOfStock, href: sellerStorePath(storeId, 'menu'), icon: Package },
        { label: 'Chat belum dibalas', value: chatUnread, href: sellerStorePath(storeId, 'chat'), icon: MessageCircle },
    ];

    if (!ordersHydrated || !productsHydrated) {
        return (
            <Card>
                <Skeleton className="h-6 w-40 rounded-lg bg-muted" />
                <div className="mt-4 space-y-2">
                    {[0, 1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-12 rounded-xl bg-muted" />
                    ))}
                </div>
            </Card>
        );
    }

    return (
        <Card>
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        Yang Perlu Dilakukan
                    </p>
                    <h2 className="mt-1 font-display text-lg font-medium tracking-tight text-primary">
                        Kerja hari ini
                    </h2>
                </div>
                <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-secondary px-3 text-[11px] font-semibold text-foreground">
                    <Clock3 className="h-3.5 w-3.5 text-primary" aria-hidden />
                    Diperbarui otomatis
                </span>
            </div>

            {rows.every((row) => row.value === 0) ? (
                <div className="mt-4">
                    <SalesEmptyState
                        title="Semua sudah beres"
                        description="Tidak ada pesanan yang menunggu, menu yang ditunda, stok habis, atau chat belum dibalas."
                    />
                </div>
            ) : (
                <ul className="mt-4 space-y-2">
                    {rows.filter((row) => row.value > 0).map((row) => {
                        const Icon = row.icon;
                        return (
                            <li key={row.label}>
                                <Link
                                    href={row.href}
                                    className="flex min-h-[56px] items-center gap-3 rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-2.5 transition-colors hover:border-primary hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                                >
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary">
                                        <Icon className="h-4 w-4" aria-hidden />
                                    </span>
                                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                                        {row.label}
                                    </span>
                                    <span className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-xs font-bold tabular-nums text-primary-foreground">
                                        {row.value}
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}

            <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                Angka di sini berasal dari pesanan, menu, dan pesan yang benar-benar ada di tokomu.
            </p>
        </Card>
    );
}

interface VerificationState {
    products: number;
    orders: number;
    rating: number | null;
    reviews: number;
    loaded: boolean;
}

export function VerificationProgressCard() {
    const storeId = useStoreRouteId();
    const { products, hydrated: productsHydrated } = useSellerProducts();
    const { orders, hydrated: ordersHydrated } = useSellerOrders();
    const [state, setState] = useState<VerificationState>({ products: 0, orders: 0, rating: null, reviews: 0, loaded: false });

    useEffect(() => {
        let active = true;
        const load = async () => {
            const reviews = await getSellerReviews();
            if (!active) return;
            const ratings = reviews
                .map((review) => Number(review.rating ?? 0))
                .filter((value) => value >= 1 && value <= 5);
            setState({
                products: products.filter((product) => product.verificationStatus === 'approved').length,
                orders: orders.filter((order) => (order.orderStatus ?? '').toLowerCase() === 'completed').length,
                rating: ratings.length > 0
                    ? Math.round((ratings.reduce((sum, value) => sum + value, 0) / ratings.length) * 10) / 10
                    : null,
                reviews: ratings.length,
                loaded: true,
            });
        };
        if (productsHydrated && ordersHydrated) void load();
        window.addEventListener(REVIEWS_UPDATED_EVENT, load);
        return () => {
            active = false;
            window.removeEventListener(REVIEWS_UPDATED_EVENT, load);
        };
    }, [products, orders, productsHydrated, ordersHydrated]);

    const items = [
        { label: 'Menu disetujui', hint: `Minimal ${VERIFICATION_MIN_PRODUCTS} menu lolos verifikasi admin`, value: state.products, target: VERIFICATION_MIN_PRODUCTS, done: state.products >= VERIFICATION_MIN_PRODUCTS },
        { label: 'Pesanan selesai', hint: `Lebih dari ${VERIFICATION_MIN_ORDERS} pesanan berhasil diselesaikan`, value: state.orders, target: VERIFICATION_MIN_ORDERS + 1, done: state.orders > VERIFICATION_MIN_ORDERS },
        { label: 'Rating ulasan', hint: `Minimal ${VERIFICATION_MIN_RATING} dari ulasan pembeli`, value: state.rating ?? 0, target: VERIFICATION_MIN_RATING, done: state.rating !== null && state.rating >= VERIFICATION_MIN_RATING },
    ];
    const ready = items.every((item) => item.done);
    const remaining = items.filter((item) => !item.done).length;

    return (
        <Card>
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        Syarat Toko Terverifikasi
                    </p>
                    <h2 className="mt-1 font-display text-lg font-medium tracking-tight text-primary">
                        {ready ? 'Semua syarat terpenuhi' : `Lengkapi ${remaining} syarat lagi`}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Toko yang memenuhi syarat mendapat badge Terverifikasi di katalog ReBites.
                    </p>
                </div>
                <span className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold ${ready ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground'}`}>
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                    {state.reviews} ulasan
                </span>
            </div>

            {!state.loaded ? (
                <div className="mt-4 space-y-2">
                    {[0, 1, 2].map((i) => (
                        <Skeleton key={i} className="h-20 rounded-xl bg-muted" />
                    ))}
                </div>
            ) : (
                <ul className="mt-4 space-y-2.5">
                    {items.map((item, index) => {
                        const percent = Math.min(100, Math.max(0, (item.value / item.target) * 100));
                        const shownValue = typeof item.value === 'number' && !Number.isInteger(item.value) ? item.value.toFixed(1) : item.value;
                        return (
                            <li key={item.label} className="rounded-xl border border-border bg-white p-3">
                                <div className="flex items-start gap-2.5">
                                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${item.done ? 'bg-primary text-white' : 'bg-secondary text-muted-foreground'}`} aria-hidden>
                                        {item.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-baseline justify-between gap-2">
                                            <p className="text-xs font-semibold text-foreground">{item.label}</p>
                                            <p className="shrink-0 text-xs font-bold tabular-nums text-primary">
                                                {shownValue} / {item.target}
                                            </p>
                                        </div>
                                        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{item.hint}</p>
                                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted" role="img" aria-label={`${item.label}: ${shownValue} dari ${item.target}`}>
                                            <div className={`h-full rounded-full transition-[width] duration-300 ${item.done ? 'bg-primary' : 'bg-primary/40'}`} style={{ width: `${percent}%` }} />
                                        </div>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
            <Link href={sellerStorePath(storeId, 'ulasan')} className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                Lihat ulasan toko
            </Link>
        </Card>
    );
}
