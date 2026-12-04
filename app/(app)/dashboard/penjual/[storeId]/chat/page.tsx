"use client";
import { StoreChatLayout } from '@/app/components/chat/store-chat';
import { SellerShell } from '@/app/components/seller/dashboard-penjual/SellerShell';
import { useStoreRouteId } from '@/hooks/use-store-route-id';
export default function SellerChatPage() {
    const storeId = useStoreRouteId();
    return (<SellerShell>
      <StoreChatLayout mode="seller" storeId={storeId} />
    </SellerShell>);
}
