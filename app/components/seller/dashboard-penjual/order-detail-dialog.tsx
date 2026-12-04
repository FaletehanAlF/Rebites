'use client';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/components/ui/dialog';
import { SmartImage } from '@/app/components/shared/SmartImage';
import { formatRupiah } from '@/lib/data';
import type { StoredOrder } from '@/lib/types';
import { formatOrderDateTime, getOrderSubStatus } from '@/lib/order-utils';
import { getStatusLabel } from '@/lib/order-state-machine';

export function OrderDetailDialog({ open, onOpenChange, order }: {
    open: boolean;
    onOpenChange: (next: boolean) => void;
    order: StoredOrder;
}) {
    return (<Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[min(32rem,calc(100vw-2rem))] overflow-y-auto p-0">
        <div className="border-b border-border px-5 py-4">
          <DialogTitle className="font-display text-lg text-primary">Detail Pesanan</DialogTitle>
          <DialogDescription className="mt-0.5 text-xs text-muted-foreground">
            {order.orderId} · {formatOrderDateTime(order.createdAt)}
          </DialogDescription>
        </div>
        <div className="space-y-4 px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
              <SmartImage src={order.image} alt={`Foto ${order.productName}`} sizes="64px"/>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-foreground">
                {order.productName}{order.quantity > 1 ? ` × ${order.quantity}` : ''}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{order.vendorName}</p>
              <p className="mt-1 text-xs font-semibold text-primary">
                {getStatusLabel(order.orderStatus ?? 'pending')} · {getOrderSubStatus(order)}
              </p>
            </div>
          </div>
          <div className="space-y-2 rounded-xl bg-secondary p-3 text-xs">
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Subtotal</span><span className="font-semibold text-foreground">{formatRupiah(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between gap-3"><span className="text-muted-foreground">Diskon</span><span className="font-semibold text-foreground">−{formatRupiah(order.discount)}</span></div>}
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Biaya admin</span><span className="font-semibold text-foreground">{formatRupiah(order.serviceFee)}</span></div>
            {order.deliveryFee > 0 && <div className="flex justify-between gap-3"><span className="text-muted-foreground">Ongkir</span><span className="font-semibold text-foreground">{formatRupiah(order.deliveryFee)}</span></div>}
            {(order.coinUsed ?? 0) > 0 && <div className="flex justify-between gap-3"><span className="text-muted-foreground">ReBites Coin</span><span className="font-semibold text-foreground">−{formatRupiah(order.coinUsed ?? 0)}</span></div>}
            <div className="flex justify-between gap-3 border-t border-border pt-2"><span className="font-bold text-foreground">Total</span><span className="font-bold text-primary">{formatRupiah(order.total)}</span></div>
          </div>
          <div className="space-y-1 text-xs">
            <p className="text-muted-foreground">Pengambilan: {order.fulfillment === 'delivery' ? 'Diantar' : 'Ambil sendiri'}</p>
            {order.addressSnapshot && <p className="break-words text-foreground">{order.addressSnapshot.fullAddress}</p>}
            {order.estimatedCompletionAt && <p className="text-muted-foreground">Estimasi selesai: {formatOrderDateTime(order.estimatedCompletionAt)}</p>}
          </div>
        </div>
      </DialogContent>
    </Dialog>);
}
