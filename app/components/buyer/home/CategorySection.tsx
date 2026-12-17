"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { fetchCategoryCounts } from "@/lib/catalog";
import { CategoryPhotoCard } from "@/app/components/shared/CategoryPhotoCard";

export function CategorySection() {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    let active = true;
    fetchCategoryCounts().then((result) => {
      if (active) setCounts(result);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleCategories = counts
    ? CATEGORIES.filter((category) => (counts[category.name] ?? 0) > 0)
    : CATEGORIES;

  if (counts && visibleCategories.length === 0) {
    return null;
  }

  return (
    <section
      id="kategori"
      data-nav="neutral"
      className="relative scroll-mt-20 bg-white py-10 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <h2 className="font-sans text-lg font-semibold tracking-tight text-foreground sm:text-[22px] lg:text-[28px]">
            Jelajahi Kategori
          </h2>
          <p className="mt-1 max-w-md font-sans text-xs text-muted-foreground sm:text-sm">
            Temukan berbagai makanan sesuai seleramu yang masih layak dinikmati.
          </p>
        </div>

        {/*
          Dua kolom di ponsel supaya kartu foto tetap terbaca tanpa geser
          mendatar, tiga kolom di tablet, empat kolom di layar lebar karena
          sidebar pembeli memakan ruang.
        */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-6 xl:grid-cols-4">
          {visibleCategories.map((category) => (
            <CategoryPhotoCard
              key={category.id}
              category={category}
              href={`/makanan/${category.id}`}
              sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 30vw, (min-width: 640px) 31vw, 46vw"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
