"use client";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { BuyerShell } from "@/app/components/shared/buyer-shell";
import { FlashSaleSection } from "@/app/components/buyer/home/FlashSaleSection";
import { RequireAuth } from "@/app/components/auth/require-auth";

function FlashSalePageContent() {
    const router = useRouter();
    const handleViewDetail = useCallback((id: string) => {
        router.push(`/detail/product?id=${encodeURIComponent(id)}&from=flash-sale`);
    }, [router]);
    return (<BuyerShell>
      <main className="bg-white pb-20 lg:pb-0">
        <FlashSaleSection onViewDetail={handleViewDetail}/>
      </main>
    </BuyerShell>);
}

export default function FlashSalePage() {
    return (<RequireAuth>
      <FlashSalePageContent />
    </RequireAuth>);
}
