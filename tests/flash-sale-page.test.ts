import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
function baca(path: string): string {
    return readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}
function ada(path: string): boolean {
    return existsSync(fileURLToPath(new URL(`../${path}`, import.meta.url)));
}
const HALAMAN = baca('app/(app)/flash-sale/page.tsx');
const BERANDA = baca('app/(app)/home/page.tsx');
const SIDEBAR = baca('app/components/shared/profile-sidebar-nav.tsx');
const DRAWER = baca('app/components/shared/MobileNavbar.tsx');
const BAWAH = baca('app/components/shared/MobileBottomNav.tsx');
const HERO = baca('app/components/buyer/home/Hero.tsx');
const VENDOR = baca('app/components/buyer/home/VendorSection.tsx');
const DASHBOARD = baca('app/components/seller/dashboard-penjual/SellerDashboardView.tsx');
test('Flash Sale punya halaman sendiri dan tidak lagi di beranda', () => {
    assert.ok(ada('app/(app)/flash-sale/page.tsx'));
    assert.match(HALAMAN, /FlashSaleSection/);
    assert.doesNotMatch(BERANDA, /FlashSaleSection/);
});
test('semua pintasan Flash Sale menuju halaman baru', () => {
    assert.match(SIDEBAR, /href="\/flash-sale"/);
    assert.match(BAWAH, /href: "\/flash-sale"/);
    assert.match(HERO, /router\.push\("\/flash-sale"\)/);
    assert.doesNotMatch(SIDEBAR, /\/home#flashSale/);
    assert.doesNotMatch(DRAWER, /\/home#flashSale/);
    assert.doesNotMatch(HERO, /scrollToId\("flashSale"\)/);
});
test('slide toko beranda mulus seperti menu unggulan', () => {
    assert.match(VENDOR, /ref=\{railRef\}/);
    assert.match(VENDOR, /snap-x snap-mandatory/);
    assert.match(VENDOR, /scroll-smooth/);
    assert.match(VENDOR, /rail\.scrollTo\(\{[\s\S]*behavior: "smooth"/);
    assert.doesNotMatch(VENDOR, /useSwipePager/);
    assert.doesNotMatch(VENDOR, /AnimatePresence/);
});
test('dashboard penjual satu alur, aksi jelas, tanpa widget berlebih', () => {
    assert.match(DASHBOARD, /Aksi penjual/);
    assert.match(DASHBOARD, /Tambah Menu/);
    assert.match(DASHBOARD, /Pesanan Masuk/);
    assert.match(DASHBOARD, /SalesStatsCard/);
    assert.match(DASHBOARD, /Tambah/);
    assert.match(DASHBOARD, /Pesanan/);
    assert.doesNotMatch(DASHBOARD, /StoreCard|StoreVisitorCard|DemandAnalyticsCard|FeaturedPromoCard/);
});
