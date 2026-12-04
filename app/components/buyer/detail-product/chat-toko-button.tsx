"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { fetchWithAuth } from "@/lib/auth-token";

export function ChatTokoButton({ storeKey, storeName }: { storeKey: string; storeName: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!storeKey) return null;
  const open = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchWithAuth("/api/store-chat/threads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ store: storeKey }),
      });
      if (!res.ok) {
        setError("Gagal membuka chat. Coba lagi.");
        return;
      }
      const json = (await res.json()) as { threadId?: string };
      if (!json.threadId) {
        setError("Gagal membuka chat. Coba lagi.");
        return;
      }
      router.push(`/chat/${encodeURIComponent(json.threadId)}`);
    }
    catch {
      setError("Gagal membuka chat. Coba lagi.");
    }
    finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex flex-col items-stretch">
      <button type="button" onClick={() => void open()} disabled={loading} aria-label={`Chat ${storeName}`} className="group inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-primary/30 px-4 py-2 text-sm font-semibold text-primary transition-colors duration-200 hover:bg-primary-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
        <MessageCircle className="h-4 w-4 text-warning-strong" aria-hidden />
        Chat Toko
      </button>
      {error && <p className="mt-1 text-center text-[11px] text-destructive">{error}</p>}
    </div>
  );
}
