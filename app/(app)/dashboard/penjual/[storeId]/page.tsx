'use client';
import { SellerDashboardView } from '@/app/components/seller/dashboard-penjual/SellerDashboardView';
import { useStoreRouteId } from '@/hooks/use-store-route-id';
export default function VendorDashboardPage() {
    return <SellerDashboardView storeId={useStoreRouteId()} />;
}
