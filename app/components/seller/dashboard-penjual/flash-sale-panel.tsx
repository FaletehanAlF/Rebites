'use client';
import { useState } from 'react';
import { CalendarDays, CheckCircle2, Clock, Pencil, Trash2, TriangleAlert, XCircle, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatRupiah } from '@/lib/data';
import { toScheduleDateInput } from '@/lib/menu-schedule';
import { addWibDays, FLASH_SLOTS, flashSlotRange, formatFlashScheduleLabel, isFlashSlotPast, removeFlashSale, resolveFlashSaleStatus, setFlashSale, slotFromStartIso, todayWibDate, validateFlashSaleSchedule, type FlashSaleStatus } from '@/lib/flash-sale';
import type { UrgentSlot } from '@/lib/types';
import type { SellerProduct } from '@/lib/product-storage';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';

function formatPeriodLabel(iso: string): string {
    const date = new Date(iso);
    const timeParts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).formatToParts(date);
    const pick = (type: Intl.DateTimeFormatPartTypes) => timeParts.find((part) => part.type === type)?.value ?? '00';
    return `${date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
    })} · ${pick('hour')}:${pick('minute')} WIB`;
}
function toInputParts(value: Date) {
    return {
        date: `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`,
        time: `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`,
    };
}
const FLASH_STATUS_META: Record<Exclude<FlashSaleStatus, 'inactive'>, {
    label: string;
    className: string;
}> = {
    scheduled: { label: 'Terjadwal', className: 'bg-primary/15 text-foreground' },
    active: { label: 'Sedang berlangsung', className: 'bg-primary/10 text-primary' },
    ended: {
        label: 'Berakhir',
        className: 'border border-border bg-secondary text-muted-foreground',
    },
};
function FlashStatusBadge({ status }: {
    status: FlashSaleStatus;
}) {
    if (status === 'inactive') {
        return (<span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-border bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        Tidak aktif
      </span>);
    }
    const meta = FLASH_STATUS_META[status];
    return (<span className={cn('inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider', meta.className)}>
      {status === 'active' && (<span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary/100"/>)}
      {meta.label}
    </span>);
}
interface FlashSalePanelProps {
    product: SellerProduct;
    quota: number;
    used: number;
    onUpgradeClick: () => void;
    onQuotaBlocked: () => void;
}
export function FlashSalePanel({ product, quota, used, onUpgradeClick, onQuotaBlocked, }: FlashSalePanelProps) {
    const cfg = product.flashSale ?? null;
    const status = resolveFlashSaleStatus(product);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState('');
    const [price, setPrice] = useState('');
    const [selectedSlot, setSelectedSlot] = useState<UrgentSlot>('09-12');
    const [saleDate, setSaleDate] = useState(() => todayWibDate());
    const [saving, setSaving] = useState(false);
    const isBasic = quota === 0;
    const occupiesSlot = cfg != null;
    const canEnable = !isBasic && (occupiesSlot || used < quota);
    const firstAvailableSlot = (date: string): UrgentSlot | null => FLASH_SLOTS.find((slot) => !isFlashSlotPast(date, slot.key))?.key ?? null;
    const handleDateChange = (value: string) => {
        if (!value)
            return;
        setSaleDate(value);
        setError('');
        if (isFlashSlotPast(value, selectedSlot)) {
            const next = firstAvailableSlot(value);
            if (next)
                setSelectedSlot(next);
        }
    };
    const startEditing = () => {
        setPrice(cfg ? String(cfg.price) : String(Math.max(1000, Math.round(product.surplusPrice * 0.8))));
        const date = (cfg ? toScheduleDateInput(cfg.startIso) : '') || todayWibDate();
        setSaleDate(date);
        const preferred = cfg ? slotFromStartIso(cfg.startIso) : '09-12';
        setSelectedSlot(isFlashSlotPast(date, preferred) ? firstAvailableSlot(date) ?? preferred : preferred);
        setError('');
        setEditing(true);
    };
    const handleToggle = () => {
        if (isBasic) {
            onUpgradeClick();
            return;
        }
        if (!canEnable) {
            onQuotaBlocked();
            return;
        }
        startEditing();
    };
    const handleSave = () => {
        setError('');
        const priceNum = Number(price);
        if (!Number.isFinite(priceNum) || priceNum <= 0) {
            setError('Harga Flash Sale tidak valid.');
            return;
        }
        if (priceNum >= product.surplusPrice) {
            setError('Harga Flash Sale harus lebih rendah dari harga normal.');
            return;
        }
        const range = flashSlotRange(saleDate, selectedSlot);
        if (!range) {
            setError('Tanggal atau slot Flash Sale tidak valid.');
            return;
        }
        const scheduleError = validateFlashSaleSchedule({
            startIso: range.startIso,
            endIso: range.endIso,
            scheduledStart: product.scheduledStart,
            scheduledEnd: product.scheduledEnd,
        });
        if (scheduleError) {
            setError(scheduleError);
            return;
        }
        setSaving(true);
        setFlashSale(product.id, {
            price: priceNum,
            startIso: range.startIso,
            endIso: range.endIso,
        })
            .then((result) => {
            if (!result.ok) {
                setError(result.error ?? 'Gagal menyimpan Flash Sale.');
                return;
            }
            setEditing(false);
        })
            .finally(() => setSaving(false));
    };
    const draftDiscount = cfg && product.surplusPrice > 0
        ? Math.max(0, Math.round((1 - cfg.price / product.surplusPrice) * 100))
        : 0;
    const previewPrice = Number(price);
    const previewDiscount = Number.isFinite(previewPrice) &&
        previewPrice > 0 &&
        previewPrice < product.surplusPrice &&
        product.surplusPrice > 0
        ? Math.round((1 - previewPrice / product.surplusPrice) * 100)
        : null;
    const todayDate = todayWibDate();
    const tomorrowDate = addWibDays(todayDate, 1);
    const todayHasSlot = firstAvailableSlot(todayDate) != null;
    const previewRange = flashSlotRange(saleDate, selectedSlot);
    const previewScheduleError = previewRange
        ? validateFlashSaleSchedule({
            startIso: previewRange.startIso,
            endIso: previewRange.endIso,
            scheduledStart: product.scheduledStart,
            scheduledEnd: product.scheduledEnd,
        })
        : 'Tanggal atau slot Flash Sale tidak valid.';
    return (<div className="mt-3 border-t border-border/70 pt-3">
      <div className="flex items-center gap-2">
        <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', occupiesSlot || editing ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground')}>
          <Zap aria-hidden className="h-3.5 w-3.5"/>
        </span>
        <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-foreground">
          Flash Sale
        </span>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <FlashStatusBadge status={status}/>
          <button type="button" onClick={handleToggle} aria-label={`Atur Flash Sale ${product.name}`} title="Atur Flash Sale" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-charcoal-500 transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30">
            <Pencil aria-hidden className="h-3.5 w-3.5"/>
          </button>
        </div>
      </div>

      {isBasic ? (<p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Tidak tersedia di paket Basic. Upgrade ke Standar untuk mengikuti Flash Sale.
        </p>) : cfg ? (<div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
          <span className="flex items-baseline gap-1.5">
            <span className="text-xs font-bold text-charcoal-900">
              {formatRupiah(cfg.price)}
            </span>
            {draftDiscount > 0 && (<span className="text-[10px] font-bold text-primary">−{draftDiscount}%</span>)}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-sage-500">
            <CalendarDays className="h-3 w-3 shrink-0" aria-hidden/>
            {formatFlashScheduleLabel(cfg.startIso)}
          </span>
        </div>) : !canEnable ? (<p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Kuota Flash Sale paket Standar sudah digunakan.
        </p>) : null}

      {editing && (<Dialog open onOpenChange={(open) => !open && setEditing(false)}>
          <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto rounded-2xl border-sage-100 bg-white p-5">
            <DialogHeader>
              <DialogTitle className="font-display text-base font-semibold text-charcoal-900">
                Atur Flash Sale
              </DialogTitle>
              <DialogDescription className="text-xs leading-relaxed text-sage-500">
                {product.name}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2.5">
          <div className="rounded-xl bg-white p-2.5">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-foreground">
              Harga Flash Sale
            </label>
            <div className="mt-1 flex items-center gap-2">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-muted-foreground">
                  Rp
                </span>
                <input type="number" min={0} value={price} onChange={(event) => {
                setPrice(event.target.value);
                setError('');
            }} className="h-8 w-full rounded-lg border border-border bg-white pl-7 pr-2 text-xs font-bold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"/>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[10px] font-medium text-muted-foreground line-through">
                  {formatRupiah(product.surplusPrice)}
                </p>
                {previewDiscount !== null && (<p className="text-[10px] font-bold text-primary">
                    Diskon {previewDiscount}%
                  </p>)}
              </div>
            </div>
          </div>

          
          <div className="rounded-xl border border-sage-100 bg-secondary/40 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`flash-date-${product.id}`} className="text-[10px] font-semibold uppercase tracking-wider text-foreground">
                Tanggal Flash Sale
              </label>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-sage-500">
                <CalendarDays className="h-3 w-3" aria-hidden/>
                WIB
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <button type="button" disabled={!todayHasSlot} onClick={() => handleDateChange(todayDate)} className={cn('h-8 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors', saleDate === todayDate
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-white text-foreground hover:border-primary', !todayHasSlot && 'cursor-not-allowed opacity-50')}>
                Hari ini
              </button>
              <button type="button" onClick={() => handleDateChange(tomorrowDate)} className={cn('h-8 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors', saleDate === tomorrowDate
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-white text-foreground hover:border-primary')}>
                Besok
              </button>
              <input id={`flash-date-${product.id}`} type="date" min={todayDate} value={saleDate} onChange={(event) => handleDateChange(event.target.value)} className="h-8 min-w-[9.5rem] flex-1 rounded-lg border border-border bg-white px-2 text-[11px] font-semibold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"/>
            </div>
            {!todayHasSlot && (<p className="mt-1.5 text-[10px] leading-relaxed text-caramel-dark">
                Semua slot hari ini sudah lewat. Pilih tanggal berikutnya.
              </p>)}
          </div>

          
          <div className="rounded-xl border border-sage-100 bg-white p-2.5">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-foreground">
              Slot Waktu
            </label>
            <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
              Pilih jam tayang promo di beranda. Slot sudah lewat pada tanggal ini dinonaktifkan.
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {FLASH_SLOTS.map((slot) => {
                const active = selectedSlot === slot.key;
                const past = isFlashSlotPast(saleDate, slot.key);
                return (<button key={slot.key} type="button" disabled={past} aria-pressed={active} onClick={() => {
                        setSelectedSlot(slot.key);
                        setError('');
                    }} className={cn('rounded-xl border px-3 py-2.5 text-left transition-colors', active
                        ? 'border-primary bg-primary text-white shadow-sm'
                        : past
                            ? 'cursor-not-allowed border-border bg-secondary text-muted-foreground opacity-70'
                            : 'border-border bg-white text-foreground hover:border-primary hover:bg-primary-dark/20')}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{slot.label}</span>
                      {past && (<span className="rounded-full bg-white px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                          Lewat
                        </span>)}
                    </span>
                    <span className={cn('mt-0.5 block text-[11px]', active ? 'text-white/80' : 'text-muted-foreground')}>
                      {slot.range}
                    </span>
                  </button>);
            })}
            </div>
          </div>

          <div className="rounded-xl border border-primary/10 bg-primary/[0.03] p-2.5">
            <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-primary">
              <Clock className="h-3 w-3" aria-hidden/>
              Jadwal promo
            </p>
            {previewRange ? (<dl className="mt-1.5 space-y-0.5 text-[11px]">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-muted-foreground">Mulai</dt>
                  <dd className="text-right font-semibold text-foreground">
                    {formatPeriodLabel(previewRange.startIso)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-muted-foreground">Berakhir</dt>
                  <dd className="text-right font-semibold text-foreground">
                    {formatPeriodLabel(previewRange.endIso)}
                  </dd>
                </div>
              </dl>) : (<p className="mt-1.5 text-[11px] text-muted-foreground">
                Pilih tanggal dan slot yang valid.
              </p>)}
            {previewScheduleError && (<p className="mt-1.5 flex items-start gap-1.5 text-[10px] font-medium leading-relaxed text-caramel-dark">
                <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden/>
                {previewScheduleError}
              </p>)}
          </div>

          {error && (<p className="inline-flex items-center gap-1.5 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-[11px] font-medium text-destructive">
              <XCircle className="h-3.5 w-3.5 shrink-0"/>
              {error}
            </p>)}

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleSave} disabled={saving || previewScheduleError != null} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-primary/20 transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50">
              <CheckCircle2 className="h-3.5 w-3.5"/>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
            {cfg && (<button type="button" onClick={() => {
                    removeFlashSale(product.id);
                    setEditing(false);
                }} className="inline-flex items-center gap-1.5 rounded-full border border-destructive/25 px-4 py-2 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10">
                <Trash2 className="h-3.5 w-3.5"/>
                Keluar dari Flash Sale
              </button>)}
            <button type="button" onClick={() => setEditing(false)} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary">
              Batal
            </button>
          </div>
            </div>
          </DialogContent>
        </Dialog>)}
    </div>);
}