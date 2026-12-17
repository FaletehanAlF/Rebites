import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function baca(path: string): string {
    return readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}

const BOTTOM_NAV = baca('app/components/shared/MobileBottomNav.tsx');
const BUYER_DRAWER = baca('app/components/shared/MobileNavbar.tsx');
const BUYER_SIDEBAR = baca('app/components/shared/profile-sidebar-nav.tsx');
const NOTIFICATION_VIEW = baca('app/components/shared/notification/buyer-notification-view.tsx');
const SELLER_BOTTOM_NAV = baca('app/components/seller/dashboard-penjual/MobileSellerNav.tsx');
const SELLER_SIDEBAR = baca('app/components/seller/dashboard-penjual/Sidebar.tsx');
const ADMIN_SHELL = baca('app/components/admin/admin-shell.tsx');
const ADMIN_SIDEBAR = baca('app/components/admin/admin-sidebar.tsx');

test('drawer pembeli tidak mengulang menu yang sudah ada di navigasi bawah', () => {
    const bottomHrefs = [...BOTTOM_NAV.matchAll(/href: "([^"]+)"/g)].map((match) => match[1]);
    assert.ok(bottomHrefs.length >= 4, 'navigasi bawah pembeli harus punya beberapa tujuan');
    for (const href of bottomHrefs) {
        assert.equal(
            BUYER_DRAWER.includes(`href: "${href}"`),
            false,
            `${href} sudah ada di navigasi bawah, tidak perlu diulang di drawer`
        );
    }
    const adminTriggers = BUYER_DRAWER.match(/<BuyerChatAdminTrigger/g) ?? [];
    assert.equal(adminTriggers.length, 1, 'tombol chat admin cukup satu di drawer');
});

test('drawer penjual menyaring tujuan yang sudah ada di navigasi bawah', () => {
    assert.match(SELLER_BOTTOM_NAV, /export function sellerBottomNavItems/);
    assert.match(SELLER_SIDEBAR, /sellerBottomNavItems\(storeId\)/);
    assert.match(SELLER_SIDEBAR, /hideBottomNavItems/);
    assert.match(SELLER_SIDEBAR, /navItems\.filter\(\(item\) => !bottomNavHrefs\.has\(item\.href\)\)/);
    assert.match(SELLER_SIDEBAR, /<SidebarContent[^>]*hideBottomNavItems/);
});

test('admin tidak punya bottom bar sehingga drawer tetap satu-satunya navigasi', () => {
    assert.doesNotMatch(ADMIN_SHELL, /MobileBottomNav|bottom-0.*nav/i);
    assert.match(ADMIN_SIDEBAR, /aria-label="Navigasi dashboard admin"/);
});

test('paginasi menu unggulan di ponsel hanya menampilkan halaman aktif', () => {
    const DEALS = baca('app/components/buyer/home/UrgentDealsSection.tsx');
    assert.match(DEALS, /aria-current=\{active \? "page" : undefined\}/);
    assert.match(DEALS, /hidden border border-border bg-white text-muted-foreground[\s\S]{0,120}sm:flex/);
});

test('kartu toko memotong teks panjang dan menyejajarkan tombol', () => {
    const CARD = baca('app/components/buyer/home/VendorCard.tsx');
    assert.match(CARD, /<h3 className="truncate/);
    assert.match(CARD, /<p className="mt-0\.5 truncate/);
    assert.match(CARD, /whitespace-nowrap/);
    assert.match(CARD, /min-h-\[2\.25rem\]/);
    assert.match(CARD, /mt-auto pt-3/);
    assert.match(CARD, /Lihat Toko/);
});

test('menu instal dan ReBites Coin tidak diulang setelah login', () => {
    assert.doesNotMatch(BUYER_SIDEBAR, /InstallAppButton/);
    assert.doesNotMatch(BUYER_DRAWER, /InstallAppButton/);
    assert.doesNotMatch(BUYER_DRAWER, /href: "\/pengaturan\/coin"/);
});

test('ikon menu aktif berwarna hijau agar posisi halaman jelas', () => {
    assert.match(BUYER_SIDEBAR, /bg-emerald-50 font-semibold text-primary/);
    assert.match(BUYER_SIDEBAR, /\? "text-primary"/);
    assert.match(BUYER_DRAWER, /active \? "bg-accent text-primary"/);
    assert.match(BUYER_DRAWER, /pathname\?\.startsWith\("\/notifikasi"\) \? "bg-accent text-primary"/);
});

test('filter notifikasi sejajar satu baris dan bisa digeser ke samping', () => {
    assert.match(NOTIFICATION_VIEW, /flex snap-x flex-nowrap gap-2 overflow-x-auto/);
    assert.match(NOTIFICATION_VIEW, /shrink-0 snap-start rounded-full/);
    assert.doesNotMatch(NOTIFICATION_VIEW, /flex flex-wrap gap-2" role="tablist"/);
});
