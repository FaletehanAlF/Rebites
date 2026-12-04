'use client';
import { useEffect, useState } from 'react';
import { getSellerOrders, ORDERS_UPDATED_EVENT } from '@/lib/order-storage';
import { getSellerProducts, PRODUCTS_UPDATED_EVENT } from '@/lib/product-storage';
import type { SellerProduct } from '@/lib/product-storage';
import type { FavoriteCategory, MonthCategoryData } from '@/app/components/seller/dashboard-penjual/types';
export interface AnalyticsDayPoint {
    key: string;
    day: string;
    terjual: number;
    tersisa: number;
    revenue: number;
}
export interface AnalyticsPayload {
    hydrated: boolean;
    hasOrders: boolean;
    days30: AnalyticsDayPoint[];
    months: Record<string, MonthCategoryData>;
    monthOptions: {
        value: string;
        label: string;
    }[];
}
const EMPTY: AnalyticsPayload = {
    hydrated: false,
    hasOrders: false,
    days30: [],
    months: {},
    monthOptions: [],
};
function startOfDay(date: Date): Date {
    const copy = new Date(date);
    copy.setHours(0, 0, 0, 0);
    return copy;
}
let cache: AnalyticsPayload | null = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 20000;
let inflight: Promise<AnalyticsPayload> | null = null;
function invalidateCache() {
    cache = null;
    cacheTimestamp = 0;
    inflight = null;
}
async function loadAnalytics(): Promise<AnalyticsPayload> {
    const now = Date.now();
    if (cache && now - cacheTimestamp < CACHE_TTL_MS)
        return cache;
    if (!inflight) {
        const current: Promise<AnalyticsPayload> = (async () => {
            const [orders, products] = await Promise.all([
                getSellerOrders(),
                getSellerProducts(),
            ]);
            const totalStock = products.reduce((sum, product: SellerProduct) => sum + (product.stock ?? 0), 0);
            const today = startOfDay(new Date());
            const buckets = new Map<string, AnalyticsDayPoint>();
            for (let i = 29; i >= 0; i -= 1) {
                const day = new Date(today);
                day.setDate(today.getDate() - i);
                const key = day.toISOString().slice(0, 10);
                buckets.set(key, {
                    key,
                    day: day.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
                    terjual: 0,
                    tersisa: totalStock,
                    revenue: 0,
                });
            }
            for (const order of orders) {
                const created = new Date(order.createdAt);
                const key = startOfDay(created).toISOString().slice(0, 10);
                const bucket = buckets.get(key);
                if (!bucket)
                    continue;
                bucket.terjual += order.quantity ?? 0;
                bucket.revenue += order.total ?? 0;
            }
            const days30 = Array.from(buckets.values());
            const categoryBySlug = new Map(products.map((product) => [product.id, product.category]));
            const monthMap = new Map<string, {
                label: string;
                total: number;
                byCategory: Map<string, number>;
            }>();
            for (let i = 2; i >= 0; i -= 1) {
                const cursor = new Date();
                cursor.setDate(1);
                cursor.setMonth(cursor.getMonth() - i);
                const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`;
                monthMap.set(key, {
                    label: cursor.toLocaleDateString('id-ID', {
                        month: 'long',
                        year: 'numeric',
                    }),
                    total: 0,
                    byCategory: new Map(),
                });
            }
            for (const order of orders) {
                const created = new Date(order.createdAt);
                const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}`;
                const entry = monthMap.get(key);
                if (!entry)
                    continue;
                entry.total += order.total ?? 0;
                const category = categoryBySlug.get(order.productId ?? '') ?? 'Lainnya';
                entry.byCategory.set(category, (entry.byCategory.get(category) ?? 0) + (order.total ?? 0));
            }
            const months: Record<string, MonthCategoryData> = {};
            const monthOptions: {
                value: string;
                label: string;
            }[] = [];
            Array.from(monthMap.entries()).forEach(([key, entry]) => {
                const categories: FavoriteCategory[] = Array.from(entry.byCategory.entries() as unknown as [
                    string,
                    number
                ][])
                    .map(([category, amount]) => ({
                    category,
                    percent: entry.total > 0
                        ? Math.round((amount / entry.total) * 100)
                        : 0,
                }))
                    .sort((a, b) => b.percent - a.percent);
                const top = categories.slice(0, 5);
                const restPercent = categories.slice(5).reduce((sum, item) => sum + item.percent, 0);
                if (restPercent > 0)
                    top.push({ category: 'Lainnya', percent: restPercent });
                months[key] = { label: entry.label, total: entry.total, categories: top };
                monthOptions.push({ value: key, label: entry.label });
            });
            return {
                hydrated: true,
                hasOrders: orders.length > 0,
                days30,
                months,
                monthOptions,
            };
        })();
        inflight = current;
        current.then((payload) => {
            if (inflight !== current)
                return;
            cache = payload;
            cacheTimestamp = Date.now();
            inflight = null;
        }, () => {
            if (inflight === current)
                inflight = null;
        });
    }
    try {
        return await inflight;
    }
    catch {
        return { ...EMPTY, hydrated: true };
    }
}
export function useSellerAnalytics(): AnalyticsPayload {
    const [payload, setPayload] = useState<AnalyticsPayload>(cache ?? EMPTY);
    useEffect(() => {
        let active = true;
        loadAnalytics().then((result) => {
            if (active)
                setPayload(result);
        });
        return () => {
            active = false;
        };
    }, []);
    useEffect(() => {
        const onUpdate = () => {
            invalidateCache();
            loadAnalytics().then((result) => setPayload(result));
        };
        window.addEventListener(ORDERS_UPDATED_EVENT, onUpdate);
        window.addEventListener(PRODUCTS_UPDATED_EVENT, onUpdate);
        return () => {
            window.removeEventListener(ORDERS_UPDATED_EVENT, onUpdate);
            window.removeEventListener(PRODUCTS_UPDATED_EVENT, onUpdate);
        };
    }, []);
    return payload;
}
