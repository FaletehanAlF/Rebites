"use client";
import { useParams } from 'next/navigation';
import { StoreChatThread } from '@/app/components/chat/store-chat';
import { SellerShell } from '@/app/components/seller/dashboard-penjual/SellerShell';
import { useStoreRouteId } from '@/hooks/use-store-route-id';
export default function SellerChatThreadPage() {
    const params = useParams<{ threadId?: string }>();
    const storeId = useStoreRouteId();
    const threadId = typeof params?.threadId === 'string' ? params.threadId : '';
    return (<SellerShell>
      <StoreChatThread mode="seller" storeId={storeId} threadId={threadId} />
    </SellerShell>);
}
