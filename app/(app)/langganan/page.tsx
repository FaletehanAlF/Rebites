"use client";
import { useEffect, useMemo, useState } from "react";
import { BuyerShell } from "@/app/components/shared/buyer-shell";
import { RequireAuth } from "@/app/components/auth/require-auth";
import { Pricing, type PricingPlan } from "@/app/components/ui/pricing";
import {
    SUBSCRIPTION_PLANS,
    getYearlyMultiplier,
    getYearlyPerMonth,
    type BillingCycle,
} from "@/lib/subscription-plans";
import { useCurrentUser } from "@/lib/current-user";
import { getSellerStoreSettings } from "@/lib/store-settings-storage";

function formatPlanRupiah(value: number): string {
    return `Rp${value.toLocaleString("id-ID")}`;
}

function buildLanggananPlans({
    userId,
    hasStore,
    billing,
}: {
    userId: string | null | undefined;
    hasStore: boolean;
    billing: BillingCycle;
}): PricingPlan[] {
    return SUBSCRIPTION_PLANS.map((plan) => {
        const yearlyMultiplier = getYearlyMultiplier(plan);
        const yearlyPerMonth = getYearlyPerMonth(plan);
        const isFree = plan.monthly <= 0;
        const yearlyNote = isFree
            ? "Tidak perlu langganan"
            : yearlyPerMonth !== null
                ? `Setara ${formatPlanRupiah(yearlyPerMonth)} / bulan`
                : `Total ${formatPlanRupiah(plan.yearly)} / tahun`;
        return {
            id: plan.slug,
            name: `ReBites ${plan.name}`,
            price: plan.monthly,
            yearlyPrice: plan.yearly,
            period: "bulan",
            yearlyPeriod: "tahun",
            features: plan.features,
            description: plan.tagline,
            buttonText: plan.cta,
            href: userId && hasStore
                ? `/langganan/pembayaran?plan=${plan.slug}&billing=${billing}`
                : `/auth/register/penjual?plan=${plan.slug}&billing=${billing}`,
            isPopular: plan.popular,
            monthlyNote: isFree
                ? "Tidak perlu langganan"
                : `atau ${formatPlanRupiah(plan.yearly)} / tahun`,
            yearlyNote,
            yearlyBadge: isFree || !yearlyMultiplier ? undefined : `Bayar ${yearlyMultiplier} bulan`,
        };
    });
}

function LanggananView() {
    const { userId } = useCurrentUser();
    const [billing, setBilling] = useState<BillingCycle>("monthly");
    const [hasStore, setHasStore] = useState(false);
    useEffect(() => {
        let mounted = true;
        (async () => {
            const settings = await getSellerStoreSettings();
            if (mounted)
                setHasStore(!!settings);
        })();
        return () => {
            mounted = false;
        };
    }, [userId]);
    const plans = useMemo(
        () => buildLanggananPlans({ userId, hasStore, billing }),
        [userId, hasStore, billing]
    );
    return (<BuyerShell>
      <main className="relative overflow-hidden bg-muted/60 pb-28 lg:pb-12">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-[radial-gradient(ellipse_at_top,hsl(var(--accent))_0%,transparent_65%)] opacity-80"/>
        <div className="relative">
          <Pricing
            plans={plans}
            title="Langganan"
            description="Paket penjual ReBites. Pilih paket yang sesuai kebutuhan usaha Anda, dibayar bulanan atau tahunan."
            eyebrow="Paket Penjual UMKM"
            onYearlyChange={(yearly) => setBilling(yearly ? "yearly" : "monthly")}
          />
        </div>
      </main>
    </BuyerShell>);
}
export default function LanggananPage() {
    return (<RequireAuth>
      <LanggananView />
    </RequireAuth>);
}
