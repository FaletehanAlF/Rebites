"use client";
import { useParams } from 'next/navigation';
import { StoreChatThread } from '@/app/components/chat/store-chat';
import { RequireAuth } from '@/app/components/auth/require-auth';
export default function BuyerChatThreadPage() {
    const params = useParams<{ threadId?: string }>();
    const threadId = typeof params?.threadId === 'string' ? params.threadId : '';
    return (<RequireAuth>
      <StoreChatThread mode="buyer" threadId={threadId} />
    </RequireAuth>);
}
