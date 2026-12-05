'use client';
import { Check, ChevronRight, Package, Star, Store, Truck } from 'lucide-react';
import { SmartImage } from '@/app/components/shared/SmartImage';
import { formatRupiah } from '@/lib/data';
import type { StoredOrder } from '@/lib/types';
import { formatOrderDate, getOrderSubStatus, SUB_STATUS_LABEL } from '@/lib/order-utils';
import { cn } from '@/lib/utils';
type StatusPresentation = {
    label: string;
    icon: typeof Truck;
    badge: string;
    bar: string;
};
function resolveStatus(order: StoredOrder): StatusPresentation {
    const sub = getOrderSubStatus(order);
    const os = order.orderStatus ?? '';
    const done = order.status === 'completed' || os === 'completed';
    const cancelled = os === 'cancelled' || os === 'refunded';
    if (cancelled) {
        return {
            label: 'Dibatalkan',
            icon: Package,
            badge: 'bg-cream-200 text-charcoal-700',
            bar: 'bg-charcoal-500',
        };
    }
    if (done) {
        return {
            label: SUB_STATUS_LABEL.selesai,
            icon: Check,
            badge: 'bg-success/15 text-success-foreground',
            bar: 'bg-success',
        };
    }
    if (sub === 'diantar' || sub === 'siap-diambil') {
        return {
            label: SUB_STATUS_LABEL[sub],
            icon: order.fulfillment === 'delivery' ? Truck : Store,
            badge: 'bg-primary/10 text-primary',
            bar: 'bg-primary',
        };
    }
    return {
        label: SUB_STATUS_LABEL[sub],
        icon: Package,
        badge: 'bg-warning/15 text-warning-strong',
        bar: 'bg-warning',
    };
}
export function OrderCard({ order, reviewed, onViewDetail, onTrack, highlighted = false, }: {
    order: StoredOrder;
    reviewed: boolean;
    onViewDetail: (order: StoredOrder) => void;
    onTrack?: (order: StoredOrder) => void;
    highlighted?: boolean;
}) {
    const status = resolveStatus(order);
    const StatusIcon = status.icon;
    const os = order.orderStatus ?? '';
    const isDelivered = order.status === 'completed' || os === 'completed';
    const canTrack = order.fulfillment === 'delivery' && os === 'out_for_delivery';
    const isPickup = order.fulfillment === 'pickup';
    return (<article className={cn('group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-colors duration-150', highlighted
        ? 'border-primary ring-2 ring-primary/15'
        : 'border-hairline hover:border-primary/40')}>
      <span className={cn('absolute inset-x-0 top-0 h-[3px]', status.bar)} aria-hidden/>
      <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4">
        <p className="min-w-0 truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {order.orderId}
        </p>
        <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold', status.badge)}>
          <StatusIcon className="h-3 w-3" aria-hidden/>
          {status.label}
        </span>
      </div>
      <div className="flex flex-1 gap-3 px-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-cream-100">
          <SmartImage src={order.image} alt={order.productName} sizes="80px"/>
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-pretty text-sm font-semibold leading-snug text-charcoal-900">
            {order.productName}
          </p>
          <p className="mt-0.5 truncate text-xs text-charcoal-500">
            {order.vendorName}
            {order.quantity > 1 ? ` · ${order.quantity} item` : ''}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-charcoal-500">
            <span className="inline-flex items-center gap-1 font-medium text-charcoal-700">
              {isPickup ? (<Store className="h-3.5 w-3.5 shrink-0" aria-hidden/>) : (<Truck className="h-3.5 w-3.5 shrink-0" aria-hidden/>)}
              {isPickup ? 'Ambil sendiri' : 'Diantar'}
            </span>
            <span className="tabular-nums">{formatOrderDate(order.createdAt)}</span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3 px-4">
        {isDelivered
            ? (<span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold', reviewed
                ? 'bg-cream-100 text-muted-foreground'
                : 'bg-primary/15 text-primary')}>
                <Star className={cn('h-3 w-3', reviewed ? 'fill-primary text-primary' : '')} aria-hidden/>
                {reviewed ? 'Sudah dinilai' : 'Belum dinilai'}
              </span>)
            : (<span/>)}
        <div className="text-right">
          <p className="text-[11px] text-charcoal-500">Total</p>
          <p className="text-base font-bold tabular-nums leading-tight text-charcoal-900">
            {formatRupiah(order.total)}
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2 border-t border-hairline px-4 py-3">
        {canTrack && onTrack && (<button type="button" onClick={() => onTrack(order)} className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full border border-hairline px-4 text-xs font-semibold text-charcoal-900 transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
            <Truck className="h-3.5 w-3.5" aria-hidden/>
            Lacak
          </button>)}
        <button type="button" onClick={() => onViewDetail(order)} className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground-strong transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          Lihat Detail
          <ChevronRight className="h-3.5 w-3.5" aria-hidden/>
        </button>
      </div>
    </article>);
}