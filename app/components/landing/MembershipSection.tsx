'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Reveal } from '@/app/components/shared/reveal';
import { Pricing, type PricingPlan } from '@/app/components/ui/pricing';
import {
  SUBSCRIPTION_PLANS,
  getYearlyMultiplier,
  getYearlyPerMonth,
  type BillingCycle,
  type SubscriptionPlan,
} from '@/lib/subscription-plans';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background';

function formatRupiah(value: number): string {
  return `Rp${value.toLocaleString('id-ID')}`;
}

function toPricingPlan(plan: SubscriptionPlan, billing: BillingCycle): PricingPlan {
  const yearlyMultiplier = getYearlyMultiplier(plan);
  const yearlyPerMonth = getYearlyPerMonth(plan);
  const isFree = plan.monthly <= 0;
  return {
    id: plan.slug,
    name: `ReBites ${plan.name}`,
    price: plan.monthly,
    yearlyPrice: plan.yearly,
    period: 'bulan',
    yearlyPeriod: 'tahun',
    features: plan.features,
    description: plan.tagline,
    buttonText: plan.cta,
    href: `/auth/register/penjual?plan=${plan.slug}&billing=${billing}`,
    isPopular: plan.popular,
    monthlyNote: isFree ? 'Tidak perlu langganan' : `atau ${formatRupiah(plan.yearly)} / tahun`,
    yearlyNote: isFree
      ? 'Tidak perlu langganan'
      : yearlyPerMonth !== null
        ? `Setara ${formatRupiah(yearlyPerMonth)} / bulan`
        : `Total ${formatRupiah(plan.yearly)} / tahun`,
    yearlyBadge: isFree || !yearlyMultiplier ? undefined : `Bayar ${yearlyMultiplier} bulan`,
  };
}

export function MembershipSection() {
  const [billing, setBilling] = useState<BillingCycle>('monthly');
  const plans = useMemo(() => SUBSCRIPTION_PLANS.map((plan) => toPricingPlan(plan, billing)), [billing]);

  return (
    <section
      id="langganan"
      aria-label="Paket langganan ReBites"
      className="relative overflow-hidden border-t border-border bg-muted/60"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-[radial-gradient(ellipse_at_top,hsl(var(--accent))_0%,transparent_65%)] opacity-80"
      />
      <div className="relative">
        <Pricing
          plans={plans}
          headingTag="h2"
          title="Paket Langganan untuk Kebutuhan Usahamu."
          description="Setiap paket menentukan seberapa banyak produk yang bisa ditampilkan. Pembeli tidak dikenakan biaya langganan - cukup buat akun dan mulai memesan."
          eyebrow="Paket Penjual UMKM"
          onYearlyChange={(yearly) => setBilling(yearly ? 'yearly' : 'monthly')}
        />

        <Reveal delay={0.08}>
          <div className="mx-auto -mt-2 flex w-full max-w-7xl flex-col items-center gap-3 px-4 pb-14 text-center sm:px-6 lg:px-8">
            <p className="text-sm text-muted-foreground">
              Masih punya pertanyaan tentang paket langganan?
            </p>
            <Link
              href="/hubungi-kami"
              className={`group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-secondary text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-dark ${FOCUS_RING}`}
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              Hubungi Kami
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
