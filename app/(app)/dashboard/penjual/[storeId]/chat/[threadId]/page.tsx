"use client";
import { useParams } from 'next/navigation';
import { StoreChatLayout } from '@/app/components/chat/store-chat';
import { SellerShell } from '@/app/components/seller/dashboard-penjual/SellerShell';
import { useStoreRouteId } from '@/hooks/use-store-route-id';
export default function SellerChatThreadPage() {
    const params = useParams<{ threadId?: string }>();
    const storeId = useStoreRouteId();
    const threadId = typeof params?.threadId === 'string' ? params.threadId : '';
    return (<SellerShell>
      <StoreChatLayout mode="seller" storeId={storeId} activeThreadId={threadId} />
    </SellerShell>);
}
