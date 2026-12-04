"use client";
import { StoreChatLayout } from '@/app/components/chat/store-chat';
import { SellerShell } from '@/app/components/seller/dashboard-penjual/SellerShell';
export default function SellerChatPage() {
    return (<SellerShell>
      <StoreChatLayout mode="seller" />
    </SellerShell>);
}
