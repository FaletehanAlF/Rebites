"use client";
import { StoreChatLayout } from '@/app/components/chat/store-chat';
import { BuyerShell } from '@/app/components/shared/buyer-shell';
import { RequireAuth } from '@/app/components/auth/require-auth';
export default function BuyerChatPage() {
    return (<RequireAuth>
      <BuyerShell showBottomNav={false}>
        <StoreChatLayout mode="buyer" />
      </BuyerShell>
    </RequireAuth>);
}
