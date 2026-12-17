"use client";

import { buttonVariants } from "@/app/components/ui/button";
import { Switch } from "@/app/components/ui/switch";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import NumberFlow from "@number-flow/react";

export interface PricingPlan {
  id?: string;
  name: string;
  price: number;
  yearlyPrice: number;
  period: string;
  yearlyPeriod?: string;
  features: string[];
  description: string;
  buttonText: string;
  href: string;
  isPopular: boolean;
  monthlyNote?: string;
  yearlyNote?: string;
  yearlyBadge?: string;
}

interface PricingProps {
  plans: PricingPlan[];
  title?: string;
  description?: string;
  eyebrow?: string;
  onYearlyChange?: (yearly: boolean) => void;
}

const CONFETTI_FALLBACKS: Record<string, string> = {
  primary: "#247A4D",
  "primary-dark": "#185638",
  accent: "#DDF3E4",
  secondary: "#FFFFFF",
  muted: "#F5F8F4",
};

// canvas-confetti hanya mengurai warna heksadesimal; token tema berupa triplet HSL.
function readThemeColor(name: string): string {
  const fallback = CONFETTI_FALLBACKS[name] ?? "#247A4D";
  if (typeof document === "undefined") return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
  const match = raw.match(/^([\d.]+)\s+([\d.]+)%\s+([\d.]+)%$/);
  if (!match) return fallback;
  const h = Number(match[1]) / 360;
  const s = Number(match[2]) / 100;
  const l = Number(match[3]) / 100;
  const channel = (p: number, q: number, t: number) => {
    const value = ((t % 1) + 1) % 1;
    if (value < 1 / 6) return p + (q - p) * 6 * value;
    if (value < 1 / 2) return q;
    if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const toHex = (value: number) => Math.round(value * 255).toString(16).padStart(2, "0");
  return `#${toHex(channel(p, q, h + 1 / 3))}${toHex(channel(p, q, h))}${toHex(channel(p, q, h - 1 / 3))}`;
}

function fireConfetti(x: number, y: number) {
  void import("canvas-confetti")
    .then(({ default: confetti }) => {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: {
          x: x / window.innerWidth,
          y: y / window.innerHeight,
        },
        colors: [
          readThemeColor("primary"),
          readThemeColor("primary-dark"),
          readThemeColor("accent"),
          "#F2C94C",
        ],
        ticks: 200,
        gravity: 1.15,
        decay: 0.94,
        startVelocity: 28,
        shapes: ["circle"],
      });
    })
    .catch(() => {});
}

export function Pricing({
  plans,
  title = "Langganan",
  description = "Paket penjual ReBites. Pilih paket yang sesuai kebutuhan Anda, dibayar bulanan atau tahunan.",
  eyebrow = "Paket Penjual UMKM",
  onYearlyChange,
}: PricingProps) {
  const [isYearly, setIsYearly] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const prefersReducedMotion = useReducedMotion();
  const switchRef = useRef<HTMLButtonElement>(null);
  const savingsMonths = (() => {
    for (const plan of plans) {
      if (plan.price > 0 && plan.yearlyPrice > 0) {
        const saved = 12 - plan.yearlyPrice / plan.price;
        if (saved > 0.5) return Math.round(saved);
      }
    }
    return null;
  })();

  const handleToggle = (checked: boolean) => {
    if (checked === isYearly) return;
    setIsYearly(checked);
    onYearlyChange?.(checked);
    if (checked && !prefersReducedMotion && switchRef.current) {
      const rect = switchRef.current.getBoundingClientRect();
      fireConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
  };

  return (
    <section className="relative mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-accent px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-primary-dark">
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          {eyebrow}
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>

      <div className="mt-8 flex flex-col items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white p-1.5 pl-2 shadow-[0_18px_40px_-30px_rgba(24,86,56,0.55)] sm:gap-3 sm:pl-3">
          <button
            type="button"
            onClick={() => handleToggle(false)}
            aria-pressed={!isYearly}
            className={cn(
              "cursor-pointer rounded-full px-2 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              !isYearly ? "text-primary" : "text-muted-foreground hover:text-primary"
            )}
          >
            Bulanan
          </button>
          <Switch
            id="billing-cycle-switch"
            ref={switchRef}
            checked={isYearly}
            onCheckedChange={handleToggle}
            aria-label="Aktifkan tagihan tahunan"
          />
          <button
            type="button"
            onClick={() => handleToggle(true)}
            aria-pressed={isYearly}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-full py-1.5 pl-2 pr-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:pr-3",
              isYearly ? "text-primary" : "text-muted-foreground hover:text-primary"
            )}
          >
            Tahunan
            {savingsMonths !== null && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-primary">
                Hemat {savingsMonths} bulan
              </span>
            )}
          </button>
        </div>
        {savingsMonths !== null && (
          <p className="text-xs text-muted-foreground">
            Tagihan tahunan menghemat {savingsMonths} bulan dibanding bayar bulanan.
          </p>
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 pb-4 pt-3 md:grid-cols-3 md:gap-4 lg:gap-6">
        {plans.map((plan, index) => {
          const priceValue = isYearly ? plan.yearlyPrice : plan.price;
          const period = isYearly ? plan.yearlyPeriod ?? "tahun" : plan.period;
          const note = isYearly ? plan.yearlyNote : plan.monthlyNote;
          const desktopLayout = {
            y: plan.isPopular ? -20 : 0,
            opacity: 1,
            x: index === 0 ? 26 : index === plans.length - 1 ? -26 : 0,
            scale: plan.isPopular ? 1 : 0.95,
          };
          const mobileLayout = { y: 0, opacity: 1, x: 0, scale: 1 };

          return (
            <motion.div
              key={plan.id ?? plan.name}
              initial={prefersReducedMotion ? false : { y: 50, opacity: 0 }}
              whileInView={isDesktop ? desktopLayout : mobileLayout}
              viewport={{ once: true, amount: 0.2 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      type: "spring",
                      stiffness: 100,
                      damping: 26,
                      mass: 0.9,
                      delay: 0.12 + index * 0.08,
                      opacity: { duration: 0.45, delay: 0.1 + index * 0.08 },
                    }
              }
              className={cn(
                "relative flex h-full flex-col rounded-[1.75rem] border bg-white p-6 text-center transition-shadow duration-300 hover:shadow-[0_30px_60px_-38px_rgba(24,86,56,0.55)] sm:p-7",
                plan.isPopular
                  ? "z-10 border-primary border-2 shadow-[0_30px_64px_-38px_rgba(24,86,56,0.6)]"
                  : "z-0 border-border shadow-[0_18px_40px_-34px_rgba(24,86,56,0.4)]",
                index === 0 && "origin-right",
                index === plans.length - 1 && "origin-left"
              )}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 right-5 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-white shadow-sm shadow-primary/25">
                  <Star className="h-3 w-3 fill-current" aria-hidden />
                  Populer
                </div>
              )}

              <div className="flex flex-1 flex-col">
                <p className="text-sm font-semibold tracking-wide text-muted-foreground">
                  {plan.name}
                </p>

                <div className="mt-5 flex items-end justify-center gap-1.5 text-foreground">
                  {priceValue === 0 ? (
                    <span className="text-4xl font-bold leading-none tracking-tight sm:text-[2.75rem]">
                      Gratis
                    </span>
                  ) : (
                    <span className="text-4xl font-bold leading-none tracking-tight tabular-nums sm:text-[2.75rem]">
                      <NumberFlow
                        value={priceValue}
                        locales="id-ID"
                        prefix="Rp"
                        format={{ maximumFractionDigits: 0 }}
                        transformTiming={{ duration: 500, easing: "ease-out" }}
                        willChange
                      />
                    </span>
                  )}
                  <span className="pb-1 text-xs font-semibold text-muted-foreground">
                    /{period}
                  </span>
                </div>

                <p className="mt-2 flex min-h-[1.5rem] flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] leading-5 text-muted-foreground">
                  {note && <span>{note}</span>}
                  {isYearly && plan.yearlyBadge && (
                    <span className="inline-flex shrink-0 items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.05em] text-primary">
                      {plan.yearlyBadge}
                    </span>
                  )}
                </p>

                <ul className="mt-5 flex flex-col gap-2.5 border-t border-border pt-5 text-left">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-[13px] leading-snug text-foreground/85">
                      <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-7">
                  <hr className="mb-5 w-full border-border" />
                  <Link
                    href={plan.href}
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "group relative h-11 w-full gap-2 rounded-full text-sm font-semibold tracking-tight transition-all duration-300 ease-out hover:ring-2 hover:ring-primary hover:ring-offset-2",
                      plan.isPopular
                        ? "border-primary bg-primary text-white shadow-[0_14px_28px_-16px_rgba(24,86,56,0.7)] hover:bg-primary-dark hover:text-white"
                        : "border-primary/35 bg-white text-primary hover:bg-primary hover:text-white"
                    )}
                  >
                    {plan.buttonText}
                  </Link>
                  <p className="mt-4 text-xs leading-5 text-muted-foreground">
                    {plan.description}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
