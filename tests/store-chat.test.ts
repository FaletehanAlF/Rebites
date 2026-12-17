import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isSellerNavActive } from '../lib/seller-store-path.ts';
function baca(path: string): string {
    return readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}
function ada(path: string): boolean {
    return existsSync(fileURLToPath(new URL(`../${path}`, import.meta.url)));
}
const MIGRASI = baca('supabase/migrations/20261204000000_store_chat.sql');
const MIGRASI_BACA = baca('supabase/migrations/20261204120000_store_chat_read_and_hide.sql');
const API_LIST = baca('app/api/store-chat/threads/route.ts');
const API_DETAIL = baca('app/api/store-chat/threads/[id]/route.ts');
const KOMPONEN = baca('app/components/chat/store-chat.tsx');
const TOMBOL = baca('app/components/buyer/detail-product/chat-toko-button.tsx');
const SIDEBAR = baca('app/components/seller/dashboard-penjual/Sidebar.tsx');
const NAV_PEMBELI = baca('app/components/shared/profile-sidebar-nav.tsx');
const NAV_BAWAH = baca('app/components/shared/MobileBottomNav.tsx');
const NAV_PENJUAL = baca('app/components/seller/dashboard-penjual/MobileSellerNav.tsx');
const DASHBOARD = baca('app/components/seller/dashboard-penjual/SellerDashboardView.tsx');
const LAPORAN = baca('app/components/seller/dashboard-penjual/DetailedReportCard.tsx');
const TOPBAR = baca('app/components/seller/dashboard-penjual/Topbar.tsx');
const CARI = baca('app/components/shared/BuyerSearchBar.tsx');
const TOKO = baca('app/components/buyer/detail-toko/store-hero-card.tsx');
test('tabel chat toko memakai RLS dan penghitung belum dibaca dua sisi', () => {
    assert.match(MIGRASI, /create table if not exists public\.store_chat_threads/);
    assert.match(MIGRASI, /create table if not exists public\.store_chat_messages/);
    assert.match(MIGRASI, /enable row level security/);
    assert.match(MIGRASI, /buyer_unread_count/);
    assert.match(MIGRASI, /seller_unread_count/);
    assert.match(MIGRASI, /revoke all/);
    assert.match(MIGRASI, /alter publication supabase_realtime add table public\.store_chat_messages/);
});
test('API chat hanya untuk peserta dan memvalidasi pesan', () => {
    assert.match(API_LIST, /getUserFromBearer/);
    assert.match(API_LIST, /createServiceClient/);
    assert.match(API_DETAIL, /Anda bukan peserta percakapan ini/);
    assert.match(API_DETAIL, /char_length|MAX_BODY/);
    assert.match(API_DETAIL, /seller_unread_count|buyer_unread_count/);
});
test('halaman chat pembeli dan penjual tersedia', () => {
    for (const p of [
        'app/(app)/chat/page.tsx',
        'app/(app)/chat/[threadId]/page.tsx',
        'app/(app)/dashboard/penjual/chat/page.tsx',
        'app/(app)/dashboard/penjual/[storeId]/chat/page.tsx',
        'app/(app)/dashboard/penjual/[storeId]/chat/[threadId]/page.tsx',
    ]) {
        assert.ok(ada(p), `${p} harus ada`);
    }
});
test('tombol Chat Toko di detail makanan membuka percakapan toko', () => {
    assert.match(TOMBOL, /api\/store-chat\/threads/);
    assert.match(TOMBOL, /router\.push/);
    assert.match(KOMPONEN, />Chat</);
    assert.doesNotMatch(KOMPONEN, /Chat Toko/);
});
test('halaman chat memakai dua panel dan pencarian toko', () => {
    assert.match(KOMPONEN, /StoreChatLayout/);
    assert.match(KOMPONEN, /md:w-\[340px\]/);
    assert.match(KOMPONEN, /Cari toko/);
    assert.match(KOMPONEN, /placeholder="Cari toko"/);
    assert.match(CARI, /modeChat/);
    assert.match(CARI, /const label = modeChat \? "Cari toko"/);
    assert.match(CARI, /fetchWithAuth\("\/api\/store-chat\/threads"/);
    assert.doesNotMatch(KOMPONEN, /mx-auto w-full max-w-3xl/);
});
test('tombol Chat Toko hijau dengan teks dan ikon putih', () => {
    assert.match(TOMBOL, /bg-primary px-4 py-2 text-sm font-semibold text-white/);
    assert.match(TOMBOL, /MessageCircle className="h-4 w-4 text-white"/);
    assert.match(TOKO, /<ChatTokoButton storeKey=\{vendor\.id\}/);
});
test('menu chat tersedia di kedua peran dengan badge', () => {
    assert.match(SIDEBAR, /label: 'Chat'/);
    assert.doesNotMatch(SIDEBAR, /Chat Toko/);
    assert.match(NAV_PEMBELI, /href="\/chat"/);
    assert.match(NAV_BAWAH, /href: "\/chat"/);
    assert.match(NAV_PENJUAL, /page\("chat"\)/);
    assert.match(DASHBOARD, /Chat/);
    assert.match(SIDEBAR, /pesan belum dibaca/);
});
test('centang baca dan bersihkan obrolan tidak menghapus data', () => {
    assert.match(MIGRASI_BACA, /add column if not exists hidden_at timestamptz/);
    assert.match(MIGRASI_BACA, /add column if not exists read_by_other_at timestamptz/);
    assert.match(MIGRASI_BACA, /hidden_at = null/);
    assert.match(API_LIST, /is\('hidden_at', null\)/);
    assert.match(API_DETAIL, /read_by_other_at/);
    assert.match(API_DETAIL, /method: 'DELETE'|export async function DELETE/);
    assert.match(API_DETAIL, /from\('store_chat_messages'\)/);
    assert.match(API_DETAIL, /last_message_preview: null/);
    assert.match(KOMPONEN, /CheckCheck/);
    assert.match(KOMPONEN, /Bersihkan obrolan/);
    assert.match(KOMPONEN, /Kontak toko tetap ada di daftar chat/);
});
test('menu Dashboard aktif setelah membuka toko', () => {
    assert.equal(isSellerNavActive('/dashboard/penjual', '/dashboard/penjual', true), true);
    assert.equal(isSellerNavActive('/dashboard/penjual/abc-123', '/dashboard/penjual', true), true);
    assert.equal(isSellerNavActive('/dashboard/penjual/abc-123/pesanan', '/dashboard/penjual', true), false);
    assert.equal(isSellerNavActive('/dashboard/penjual/abc-123/pesanan', '/dashboard/penjual/abc-123/pesanan'), true);
    assert.equal(isSellerNavActive('/home', '/dashboard/penjual', true), false);
    assert.match(SIDEBAR, /isSellerNavActive\(pathname, href, exact\)/);
    assert.match(NAV_PENJUAL, /isSellerNavActive\(pathname, href, exact\)/);
});
test('badge terverifikasi hanya satu dan label paket hilang dari penjualan harian', () => {
    assert.doesNotMatch(TOPBAR, /BadgeCheck|Terverifikasi/);
    assert.doesNotMatch(LAPORAN, /Paket \{plan\.label\}/);
    assert.match(DASHBOARD, /Terverifikasi/);
});
