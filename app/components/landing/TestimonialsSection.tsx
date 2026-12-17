import { SectionHeading } from '@/app/components/landing/SectionHeading';
import TestimonialMarqueeDemo from '@/app/components/ui/marquee-01';

export function TestimonialsSection() {
  return (
    <section
      id="ulasan"
      aria-labelledby="testimonials-heading"
      className="border-t border-border bg-white"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <SectionHeading
          id="testimonials-heading"
          heading="Cerita dari Pembeli dan UMKM."
          description="Dua perspektif tentang makanan surplus: pembeli yang mencari pilihan hemat, dan penjual yang ingin mengurangi sisa produksi."
        />

        <div className="mt-10 sm:mt-12">
          <TestimonialMarqueeDemo />
        </div>
      </div>
    </section>
  );
}
