"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, Home, MessageCircle, ReceiptText, Store, User, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/lib/current-user";
import { useOrderBadge } from "@/hooks/buyer/use-order-badge";
import { useStoreChatBadge } from "@/lib/store-chat-badge";
import { useSellerStatus } from "@/hooks/seller/use-seller-status";
const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white";
interface BottomNavItem {
    href: string;
    label: string;
    icon: LucideIcon;
    badge?: boolean;
    sellerAware?: boolean;
}
const ITEMS: readonly BottomNavItem[] = [
    { href: "/home", label: "Beranda", icon: Home },
    { href: "/flash-sale", label: "Flash Sale", icon: Flame },
    { href: "/riwayatPesanan", label: "Pesanan", icon: ReceiptText, badge: true },
    { href: "/chat", label: "Chat", icon: MessageCircle, badge: true },
    { href: "/dashboard/penjual", label: "Toko Saya", icon: Store, sellerAware: true },
    { href: "/profile", label: "Profil", icon: User },
];
export function MobileBottomNav() {
    const pathname = usePathname();
    const { userId } = useCurrentUser();
    const { isSeller } = useSellerStatus();
    const orderBadge = useOrderBadge(userId);
    const chatBadge = useStoreChatBadge().buyer;
    const isActive = (href: string) => {
        if (!pathname)
            return false;
        if (href === "/home")
            return pathname === "/home";
        return pathname === href || pathname.startsWith(`${href}/`);
    };
    return (<nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Navigasi bawah">
      <div className="mx-auto flex max-w-md items-center justify-between gap-0.5 px-1 py-1.5">
        {ITEMS.map((item) => {
            const href = item.sellerAware
                ? isSeller ? "/dashboard/penjual" : "/auth/register/penjual"
                : item.href;
            const label = item.sellerAware && !isSeller ? "Mulai Jual" : item.label;
            const Icon = item.icon;
            const active = isActive(href);
            const badgeCount = item.badge
                ? item.href === "/chat" ? chatBadge : orderBadge
                : 0;
            return (<Link key={item.href} href={href} aria-current={active ? "page" : undefined} className={cn("flex min-h-[48px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-0.5 py-1 text-[10px]", active ? "bg-accent" : "bg-transparent", FOCUS_RING)}>
              <span className="relative">
                <Icon className={cn("h-5 w-5", active ? "text-primary" : "text-muted-foreground")} strokeWidth={2} aria-hidden/>
                {badgeCount > 0 && (<span aria-label={item.href === "/chat" ? `${badgeCount} pesan belum dibaca` : `${badgeCount} pesanan baru belum dilihat`} className={cn("absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white", item.href === "/chat" ? "bg-primary text-white" : "bg-red-600", active && "hidden")}>
                    {badgeCount > 99 ? "99+" : badgeCount}
                  </span>)}
              </span>
              <span className={cn("max-w-full truncate", active ? "font-bold text-primary" : "font-semibold text-muted-foreground")}>{label}</span>
            </Link>);
        })}
      </div>
    </nav>);
}
