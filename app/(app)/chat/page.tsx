"use client";
import { StoreChatList } from '@/app/components/chat/store-chat';
import { BuyerShell } from '@/app/components/shared/buyer-shell';
import { RequireAuth } from '@/app/components/auth/require-auth';
export default function BuyerChatPage() {
    return (<RequireAuth>
      <BuyerShell>
        <main className="min-h-[calc(100dvh-3.5rem)] bg-secondary pb-24 lg:pb-0">
          <StoreChatList mode="buyer" />
        </main>
      </BuyerShell>
    </RequireAuth>);
}
