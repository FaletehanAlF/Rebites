'use client';
import { Package, Search, Truck } from 'lucide-react';
export type StatusFilter = 'all' | 'ongoing' | 'delivered' | 'cancelled';
export type FulfillmentFilter = 'all' | 'delivery' | 'pickup';
const TABS: {
    key: StatusFilter;
    label: string;
}[] = [
    { key: 'all', label: 'Semua' },
    { key: 'ongoing', label: 'Berjalan' },
    { key: 'delivered', label: 'Selesai' },
    { key: 'cancelled', label: 'Dibatalkan' },
];
const METHODS: {
    key: FulfillmentFilter;
    label: string;
    icon: typeof Truck;
}[] = [
    { key: 'all', label: 'Semua metode', icon: Package },
    { key: 'delivery', label: 'Diantar', icon: Truck },
    { key: 'pickup', label: 'Ambil sendiri', icon: Package },
];
export function OrderToolbar({ statusFilter, onStatusFilterChange, counts, query, onQueryChange, fulfillment, onFulfillmentChange, }: {
    statusFilter: StatusFilter;
    onStatusFilterChange: (f: StatusFilter) => void;
    counts: {
        all: number;
        ongoing: number;
        delivered: number;
        cancelled: number;
    };
    query: string;
    onQueryChange: (q: string) => void;
    fulfillment: FulfillmentFilter;
    onFulfillmentChange: (f: FulfillmentFilter) => void;
}) {
    return (<div className="flex flex-col gap-3">
      <div className="flex gap-1 overflow-x-auto rounded-full border border-hairline bg-white p-1">
        {TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (<button key={tab.key} type="button" aria-pressed={active} onClick={() => onStatusFilterChange(tab.key)} className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${active
                ? 'bg-primary text-primary-foreground-strong'
                : 'text-charcoal-700 hover:bg-cream-100'}`}>
                {tab.label}
                <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${active ? 'bg-white/20' : 'bg-cream-200 text-charcoal-700'}`}>
                  {counts[tab.key]}
                </span>
              </button>);
        })}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="relative w-full sm:max-w-sm">
          <span className="sr-only">Cari pesanan</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden/>
          <input type="search" value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder="Cari kode, produk, atau toko" className="h-11 w-full rounded-full border border-hairline bg-white pl-10 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/25"/>
        </label>
        <label className="w-full sm:w-auto">
          <span className="sr-only">Filter metode pengiriman</span>
          <select value={fulfillment} onChange={(e) => onFulfillmentChange(e.target.value as FulfillmentFilter)} className="h-11 w-full rounded-full border border-hairline bg-white px-4 pr-9 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/25 sm:w-auto">
            {METHODS.map((m) => (<option key={m.key} value={m.key}>
                {m.label}
              </option>))}
          </select>
        </label>
      </div>
    </div>);
}