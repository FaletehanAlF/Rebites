import Link from 'next/link';
import { SmartImage } from '@/app/components/shared/SmartImage';
import { cn } from '@/lib/utils';
import type { BrowseCategory } from '@/lib/categories';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background';

interface CategoryPhotoCardProps {
  category: BrowseCategory;
  // Tanpa href, kartu hanya tampilan (dipakai di landing page).
  href?: string;
  sizes: string;
  className?: string;
}

export function CategoryPhotoCard({
  category,
  href,
  sizes,
  className,
}: CategoryPhotoCardProps) {
  const content = (
    <>
      <SmartImage
        src={category.image}
        alt={`Makanan kategori ${category.name}`}
        sizes={sizes}
        className="transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
      />
      <span className="absolute inset-x-0 bottom-0 p-3 font-sans text-xs font-semibold leading-snug text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] sm:p-4 sm:text-sm lg:text-[15px]">
        {category.name}
      </span>
    </>
  );

  const classes = cn(
    'group relative flex aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted transition-colors duration-300',
    href ? `hover:border-primary/60 ${FOCUS_RING}` : 'cursor-default',
    className,
  );

  if (!href) {
    return (
      <div className={classes} aria-label={`Kategori ${category.name}`}>
        {content}
      </div>
    );
  }

  return (
    <Link
      href={href}
      aria-label={`Lihat makanan kategori ${category.name}`}
      className={classes}
    >
      {content}
    </Link>
  );
}
