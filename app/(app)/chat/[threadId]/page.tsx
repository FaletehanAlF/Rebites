"use client";
import { useParams } from 'next/navigation';
import { StoreChatLayout } from '@/app/components/chat/store-chat';
import { BuyerShell } from '@/app/components/shared/buyer-shell';
import { RequireAuth } from '@/app/components/auth/require-auth';
export default function BuyerChatThreadPage() {
    const params = useParams<{ threadId?: string }>();
    const threadId = typeof params?.threadId === 'string' ? params.threadId : '';
    return (<RequireAuth>
      <BuyerShell showBottomNav={false}>
        <StoreChatLayout mode="buyer" activeThreadId={threadId} />
      </BuyerShell>
    </RequireAuth>);
}
