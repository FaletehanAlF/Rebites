'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { PackageCheck, PackageSearch, SearchX, TriangleAlert, RefreshCw, Truck, XCircle } from 'lucide-react';
import type { StoredOrder } from '@/lib/types';
import { getReviewFor } from '@/lib/review-storage';
import { useCurrentUser } from '@/lib/current-user';
import { useOrders } from '@/hooks/buyer/use-orders';
import { OrderToolbar, type StatusFilter, type FulfillmentFilter } from './order-toolbar';
import { OrderCard } from './order-card';
import { Skeleton } from '@/app/components/ui/skeleton';
const SKELETON_KEYS = ['a', 'b', 'c'];
const SUMMARY_ICONS = { ongoing: Truck, delivered: PackageCheck, cancelled: XCircle };
export function OrderHistoryView() {
    const { orders, activeOrders, completedOrders, cancelledOrders, loading, error, refetch, } = useOrders();
    const { userId } = useCurrentUser();
    const searchParams = useSearchParams();
    const router = useRouter();
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [query, setQuery] = useState('');
    const [fulfillment, setFulfillment] = useState<FulfillmentFilter>('all');
    const [highlightOrderId, setHighlightOrderId] = useState<string | null>(null);
    useEffect(() => {
        const param = searchParams.get('orderId');
        if (param)
            setHighlightOrderId(param);
    }, [searchParams]);
    useEffect(() => {
        if (!highlightOrderId)
            return;
        router.replace(`/riwayatPesanan/${encodeURIComponent(highlightOrderId)}`);
    }, [highlightOrderId, router]);
    const [reviewsTick, setReviewsTick] = useState(0);
    const [reviewedMap, setReviewedMap] = useState<Set<string>>(new Set());
    const reviewKey = useMemo(() => completedOrders.map((order) => order.orderId).join('|'), [completedOrders]);
    useEffect(() => {
        let mounted = true;
        if (!userId) {
            setReviewedMap(new Set());
            return;
        }
        const orderIds = reviewKey ? reviewKey.split('|') : [];
        (async () => {
            const map = new Set<string>();
            for (const orderId of orderIds) {
                const review = await getReviewFor(orderId, userId);
                if (review)
                    map.add(orderId);
            }
            if (mounted)
                setReviewedMap(map);
        })();
        return () => {
            mounted = false;
        };
    }, [reviewKey, reviewsTick, userId]);
    const baseList = useMemo<StoredOrder[]>(() => {
        if (statusFilter === 'ongoing')
            return activeOrders;
        if (statusFilter === 'delivered')
            return completedOrders;
        if (statusFilter === 'cancelled')
            return cancelledOrders;
        return orders;
    }, [statusFilter, activeOrders, completedOrders, cancelledOrders, orders]);
    const filteredList = useMemo(() => {
        const q = query.trim().toLowerCase();
        return baseList.filter((order) => {
            if (fulfillment !== 'all' && order.fulfillment !== fulfillment)
                return false;
            if (q) {
                const haystacks = [
                    order.orderId,
                    order.productName,
                    order.vendorName,
                    order.addressSnapshot?.receiverName ?? '',
                ];
                if (!haystacks.some((h) => h.toLowerCase().includes(q)))
                    return false;
            }
            return true;
        });
    }, [baseList, fulfillment, query]);
    const counts = {
        all: orders.length,
        ongoing: activeOrders.length,
        delivered: completedOrders.length,
        cancelled: cancelledOrders.length,
    };
    const clearFilters = () => {
        setQuery('');
        setFulfillment('all');
        setStatusFilter('all');
    };
    if (loading) {
        return (<div role="status" aria-label="Memuat pesanan" className="space-y-4">
        <Skeleton className="h-24 rounded-2xl"/>
        <Skeleton className="h-11 rounded-full"/>
        {[0, 1, 2].map((key) => (<Skeleton key={key} className="h-[228px] rounded-2xl"/>))}
      </div>);
    }
    if (error) {
        return (<div role="alert" className="flex flex-col items-center rounded-2xl border border-destructive/25 bg-destructive/[0.05] px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-destructive ring-1 ring-destructive/20">
          <TriangleAlert className="h-5 w-5" aria-hidden/>
        </span>
        <h2 className="mt-3 text-balance font-display text-base font-semibold text-charcoal-900">
          Pesanan gagal dimuat
        </h2>
        <p className="mt-1.5 max-w-sm text-pretty text-sm leading-relaxed text-charcoal-700">
          Data pesananmu tidak bisa diambil saat ini. Ini bukan berarti kamu belum punya
          pesanan — periksa koneksi lalu coba lagi.
        </p>
        <button type="button" onClick={() => refetch()} className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground-strong transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          <RefreshCw className="h-4 w-4" aria-hidden/>
          Coba lagi
        </button>
      </div>);
    }
    const isFiltering = query.trim() !== '' || fulfillment !== 'all' || statusFilter !== 'all';
    return (<div className="space-y-5">
      <dl className="grid grid-cols-3 gap-2 sm:gap-3">
        {(['ongoing', 'delivered', 'cancelled'] as const).map((key) => {
            const Icon = SUMMARY_ICONS[key];
            const label = key === 'ongoing' ? 'Berjalan' : key === 'delivered' ? 'Selesai' : 'Dibatalkan';
            return (<div key={key} className="rounded-2xl border border-hairline bg-white px-3 py-3 sm:px-4">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <Icon className="h-3.5 w-3.5 text-sage-600" aria-hidden/>
                  <span className="truncate">{label}</span>
                </dt>
                <dd className="mt-1 text-xl font-bold tabular-nums leading-none text-charcoal-900 sm:text-2xl">
                  {counts[key]}
                </dd>
              </div>);
        })}
      </dl>
      <OrderToolbar statusFilter={statusFilter} onStatusFilterChange={setStatusFilter} counts={counts} query={query} onQueryChange={setQuery} fulfillment={fulfillment} onFulfillmentChange={setFulfillment}/>
      {filteredList.length > 0
        ? (<div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {filteredList.map((order) => (<OrderCard key={order.orderId} order={order} reviewed={reviewedMap.has(order.orderId)} onViewDetail={(o) => router.push(`/riwayatPesanan/${encodeURIComponent(o.orderId)}`)} onTrack={(o) => router.push(`/riwayatPesanan/${encodeURIComponent(o.orderId)}#pengantaran`)} highlighted={order.orderId === highlightOrderId}/>))}
          </div>)
        : (<EmptyState variant={isFiltering ? 'no-result' : 'empty'} statusFilter={statusFilter} onClear={clearFilters}/>)}
    </div>);
}
function EmptyState({ variant, statusFilter, onClear, }: {
    variant: 'empty' | 'no-result';
    statusFilter: StatusFilter;
    onClear: () => void;
}) {
    if (variant === 'no-result') {
        return (<div className="flex flex-col items-center rounded-2xl border border-dashed border-hairline bg-cream-50 px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary ring-1 ring-hairline">
          <SearchX className="h-5 w-5" aria-hidden/>
        </span>
        <h2 className="mt-3 text-balance font-display text-base font-semibold text-charcoal-900">
          Tidak ada pesanan yang cocok
        </h2>
        <p className="mt-1.5 max-w-sm text-pretty text-sm text-charcoal-500">
          {statusFilter === 'cancelled'
                ? 'Belum ada pesanan dibatalkan pada filter ini.'
                : 'Coba kata kunci lain atau hapus filter yang sedang aktif.'}
        </p>
        <button type="button" onClick={onClear} className="mt-4 inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-white px-5 text-sm font-semibold text-charcoal-900 transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          Hapus filter
        </button>
      </div>);
    }
    return (<div className="flex flex-col items-center rounded-2xl border border-dashed border-hairline bg-cream-50 px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary ring-1 ring-hairline">
        <PackageSearch className="h-5 w-5" aria-hidden/>
      </span>
      <h2 className="mt-3 text-balance font-display text-base font-semibold text-charcoal-900">
        Belum ada pesanan
      </h2>
      <p className="mt-1.5 max-w-sm text-pretty text-sm leading-relaxed text-charcoal-500">
        Pesanan yang kamu buat akan muncul di sini lengkap dengan status dan detail
        pengantarannya.
      </p>
      <Link href="/home" className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground-strong transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
        Mulai belanja
      </Link>
    </div>);
}