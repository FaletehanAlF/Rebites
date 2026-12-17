"use client";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { useInstallPrompt } from "@/hooks/use-install-prompt";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white";

// Tombol pemasangan PWA. Tidak merender apa pun bila browser belum
// menawarkan pemasangan (mis. iOS Safari atau sudah terpasang).
export function InstallAppButton({ collapsed = false }: { collapsed?: boolean }) {
  const { canInstall, install } = useInstallPrompt();
  if (!canInstall) return null;
  return (
    <button
      type="button"
      onClick={() => void install()}
      className={cn(
        "group flex min-h-[44px] w-full items-center gap-3 rounded-xl text-[13px] font-medium text-charcoal-900 transition-colors duration-150 hover:bg-emerald-50/60 hover:text-emerald-900",
        collapsed ? "justify-center px-0" : "px-3",
        FOCUS_RING
      )}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-muted-foreground shadow-[0_1px_2px_0_rgba(27,77,50,0.06)] transition-colors group-hover:text-emerald-800">
        <Download className="h-[18px] w-[18px]" aria-hidden />
      </span>
      <span className={cn("flex-1 text-left", collapsed && "sr-only")}>Instal Aplikasi</span>
    </button>
  );
}
