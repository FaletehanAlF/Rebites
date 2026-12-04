"use client";
import { StoreChatList } from '@/app/components/chat/store-chat';
import { SellerShell } from '@/app/components/seller/dashboard-penjual/SellerShell';
export default function SellerChatPage() {
    return (<SellerShell>
      <StoreChatList mode="seller" />
    </SellerShell>);
}
