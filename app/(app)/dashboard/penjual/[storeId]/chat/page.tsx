"use client";
import { useParams } from 'next/navigation';
import { StoreChatList } from '@/app/components/chat/store-chat';
import { SellerShell } from '@/app/components/seller/dashboard-penjual/SellerShell';
import { useStoreRouteId } from '@/hooks/use-store-route-id';
export default function SellerChatPage() {
    const storeId = useStoreRouteId();
    return (<SellerShell>
      <StoreChatList mode="seller" storeId={storeId} />
    </SellerShell>);
}
