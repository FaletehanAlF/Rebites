"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCatalog } from "@/lib/catalog";
import { FoodCard } from "@/app/components/shared/FoodCard";
import { FoodCardSkeleton } from "@/app/components/shared/FoodCardSkeleton";
import { cn } from "@/lib/utils";
const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const ITEMS_PER_PAGE = 4;

export function UrgentDealsSection({ onViewDetail, }: {
    onViewDetail?: (id: string) => void;
    from?: "landing" | "home";
}) {
    const { foodItems, loading, error: catalogError, refresh: refreshCatalog } = useCatalog();
    const railRef = useRef<HTMLDivElement>(null);
    const [page, setPage] = useState(1);
    const items = useMemo(() => [...foodItems].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)), [foodItems]);
    const pageCount = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
    const halaman = useMemo(
        () => Array.from({ length: pageCount }, (_, index) => items.slice(index * ITEMS_PER_PAGE, (index + 1) * ITEMS_PER_PAGE)),
        [items, pageCount]
    );
    useEffect(() => {
        setPage((current) => Math.min(Math.max(1, current), pageCount));
    }, [pageCount]);
    useEffect(() => {
        const rail = railRef.current;
        if (!rail)
            return;
        const onScroll = () => {
            const lebar = rail.clientWidth || 1;
            const berikut = Math.min(pageCount, Math.max(1, Math.round(rail.scrollLeft / lebar) + 1));
            setPage(berikut);
        };
        rail.addEventListener("scroll", onScroll, { passive: true });
        return () => rail.removeEventListener("scroll", onScroll);
    }, [pageCount]);
    const goToPage = (next: number) => {
        const clamped = Math.min(Math.max(1, next), pageCount);
        const rail = railRef.current;
        if (rail)
            rail.scrollTo({ left: (clamped - 1) * rail.clientWidth, behavior: "smooth" });
        setPage(clamped);
    };
    return (<section id="rekomendasi" data-nav="neutral" className="scroll-mt-20 py-10 sm:py-12 lg:py-14">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-sans text-lg font-bold tracking-tight text-foreground sm:text-[22px] lg:text-[26px]">
              Menu unggulan hari ini
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {!loading && items.length > ITEMS_PER_PAGE && (<>
                <button type="button" onClick={() => goToPage(page - 1)} disabled={page <= 1} aria-label="Halaman menu sebelumnya" className={cn("flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-primary transition-colors duration-150 hover:border-primary/40 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:bg-white", FOCUS_RING)}>
                  <ChevronLeft className="h-5 w-5" aria-hidden/>
                </button>
                <button type="button" onClick={() => goToPage(page + 1)} disabled={page >= pageCount} aria-label="Halaman menu berikutnya" className={cn("flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-primary transition-colors duration-150 hover:border-primary/40 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:bg-white", FOCUS_RING)}>
                  <ChevronRight className="h-5 w-5" aria-hidden/>
                </button>
              </>)}
          </div>
        </div>

        {loading && (<div role="status" aria-label="Memuat menu" className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (<FoodCardSkeleton key={index}/>))}
          </div>)}

        {!loading && catalogError && (<div role="alert" className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/[0.06] px-6 py-10 text-center">
            <p className="font-sans text-sm font-semibold text-foreground">
              Gagal memuat daftar menu
            </p>
            <p className="mt-1 font-sans text-xs text-muted-foreground">
              {catalogError}
            </p>
            <button type="button" onClick={() => void refreshCatalog()} className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-6 font-sans text-sm font-semibold text-white transition-colors hover:bg-primary-dark">
              Coba lagi
            </button>
          </div>)}

        {!loading && !catalogError && items.length === 0 && (<div className="mt-6 rounded-2xl border border-dashed border-border px-6 py-10 text-center">
            <p className="font-sans text-sm font-semibold text-foreground">
              Belum ada menu tersedia
            </p>
            <p className="mt-1 font-sans text-xs text-muted-foreground">
              Menu surplus akan muncul di sini begitu penjual menambahkannya.
            </p>
          </div>)}

        {!loading && !catalogError && items.length > 0 && (<>
            <div ref={railRef} className="mt-6 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {halaman.map((kumpulan, index) => (
                <div key={index} className="grid w-full shrink-0 snap-start grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
                  {kumpulan.map((item) => (<FoodCard key={item.id} item={item} onViewDetail={onViewDetail}/>))}
                </div>
              ))}
            </div>

            {pageCount > 1 && (<nav aria-label="Halaman menu" className="mt-6 flex flex-wrap items-center justify-start gap-2">
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => {
                    const active = pageNumber === page;
                    return (<button key={pageNumber} type="button" onClick={() => goToPage(pageNumber)} aria-current={active ? "page" : undefined} aria-label={`Ke halaman menu ${pageNumber}`} className={cn("flex h-11 w-11 items-center justify-center rounded-full font-sans text-sm font-semibold tabular-nums transition-colors duration-150", active
                            ? "bg-primary text-white"
                            : "border border-border bg-white text-muted-foreground hover:border-primary/40 hover:text-primary", FOCUS_RING)}>
                        {pageNumber}
                      </button>);
                })}
              </nav>)}
          </>)}
      </div>
    </section>);
}
