'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, Crown, MapPin, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SmartImage } from '@/app/components/shared/SmartImage';
import type { Vendor } from '@/lib/types';
import { isVendorReallyOpen } from '@/lib/store-status';
const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background';
export function VendorCard({ vendor, badgeLabel, }: {
    vendor: Vendor;
    badgeLabel?: string;
}) {
    const [isOpen, setIsOpen] = useState(true);
    useEffect(() => {
        setIsOpen(isVendorReallyOpen({ isOpen: vendor.isOpen, openHours: vendor.openHours }));
    }, [vendor.isOpen, vendor.openHours]);
    return (<div className={cn('group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white outline-none transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_18px_36px_-28px_rgba(27,77,50,0.5)]', FOCUS_RING)}>

      <Link href={`/detail/toko?id=${vendor.id}`} aria-label={isOpen
            ? `Lihat detail ${vendor.name}`
            : `Lihat detail ${vendor.name}, toko sudah tutup`} className="block">

        <div className="relative aspect-[4/3] overflow-hidden bg-muted">

          <SmartImage src={vendor.image} alt={`Foto tampilan ${vendor.name}`} sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw" className={cn('transition-transform duration-500 group-hover:scale-105', !isOpen && 'grayscale-[35%]')}/>



          

          {!isOpen && (<div className="absolute inset-0 flex items-center justify-center bg-forest-900/70 px-3">

              <p className="text-center font-sans text-[13px] font-bold leading-snug text-white">

                Toko sudah tutup

              </p>

            </div>)}



          

          {isOpen && (<div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold leading-none text-primary shadow-md">

              <span className="h-1.5 w-1.5 rounded-full bg-primary"/>

              Buka

            </div>)}



          

          {badgeLabel ? (<div className={cn('absolute left-3 flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-md', isOpen ? 'top-10' : 'top-3')}>

              <Crown className="h-3 w-3"/>

              {badgeLabel}

            </div>) : null}

        </div>

      </Link>



      <div className="flex flex-1 flex-col p-3 sm:p-4">

        <Link href={`/detail/toko?id=${vendor.id}`} className="group/title block min-w-0">

          <h3 className="truncate font-sans text-[13.5px] font-bold leading-snug text-foreground group-hover/title:text-primary sm:text-[15px]">

            {vendor.name}

          </h3>

        </Link>

        <p className="mt-0.5 truncate font-sans text-[11px] text-muted-foreground sm:text-[12.5px]">{vendor.category}</p>



        <div className="mt-1.5 flex min-h-[1.25rem] flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground sm:mt-2 sm:text-xs">

          {vendor.rating > 0 && (<>
            <span className="flex shrink-0 items-center gap-1 font-medium text-foreground">
              <Star className="h-3 w-3 fill-primary text-primary sm:h-3.5 sm:w-3.5"/>
              {vendor.rating.toFixed(1)}
            </span>
            <span className="hidden h-3 w-px shrink-0 bg-border sm:block"/>
          </>)}

          <span className="flex min-w-0 items-center gap-1 whitespace-nowrap">

            <Clock className="h-3 w-3 shrink-0 text-muted-foreground sm:h-3.5 sm:w-3.5"/>

            {vendor.openHours}

          </span>

        </div>

        <p className="mt-1.5 flex min-h-[2.25rem] items-start gap-1 text-[11px] leading-relaxed text-muted-foreground sm:min-h-[2.5rem] sm:text-xs">

          <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground sm:h-3.5 sm:w-3.5"/>

          <span className="line-clamp-2">{vendor.address}</span>

        </p>



        <div className="mt-auto pt-3">

          <Link href={`/detail/toko?id=${vendor.id}`} className={cn('inline-flex w-full items-center justify-center rounded-full bg-primary px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-primary-dark sm:text-sm', FOCUS_RING)}>

            Lihat Toko

          </Link>

        </div>

      </div>

    </div>);
}
