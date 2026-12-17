import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
function baca(path: string): string {
    return readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}
const HALAMAN = baca('app/toko-diikuti/page.tsx');
const FOLLOWS = baca('lib/store-follows.ts');
const HOOK = baca('hooks/use-notifications.ts');
const PEMBELI = baca('app/components/shared/notification/buyer-notification-view.tsx');
const PENJUAL = baca('app/components/shared/notification/seller-notification-view.tsx');
const MOUNT = baca('app/components/chatbot/chatbot-mount.tsx');

test('rekomendasi tetap tampil meskipun ada toko yang diikuti', () => {
    assert.doesNotMatch(HALAMAN, /stores\.length === 0\s*\n\s*\(\s*\n\s*<div className="space-y-8"/);
    assert.match(HALAMAN, /Rekomendasi untukmu/);
    assert.match(HALAMAN, /status === 'ready' && !vendorsLoading && filteredRecommendations\.length > 0/);
    assert.match(HALAMAN, /<h2 className="font-display text-lg font-semibold text-foreground">\s*\n\s*Toko Diikuti/);
});
test('rekomendasi menyaring toko yang sudah diikuti', () => {
    assert.match(HALAMAN, /vendors\s*\n\s*\.filter\(\(vendor\) => !storeKeys\.has\(vendor\.id\)\)/);
});
test('foto profil toko diisi ulang dari umkm_profiles saat embed kosong', () => {
    assert.match(FOLLOWS, /function fetchUmkmProfile/);
    assert.match(FOLLOWS, /function fillMissingLogos/);
    assert.match(FOLLOWS, /stores\.filter\(\(s\) => !s\.logoUrl\)/);
    assert.match(FOLLOWS, /await fillMissingLogos\(remote\)/);
});
test('slug toko diselesaikan lewat kolom slug, UUID lewat kolom id', () => {
    assert.match(FOLLOWS, /const UMKM_ID_PATTERN =/);
    assert.match(FOLLOWS, /export function isUmkmId/);
    assert.match(FOLLOWS, /\.eq\(isUmkmId\(aman\) \? 'id' : 'slug', aman\)/);
    assert.doesNotMatch(
        FOLLOWS,
        /\.or\(`slug\.eq\.\$\{aman\},id\.eq\.\$\{aman\}`\)/,
        'filter or yang mencampur slug dengan kolom uuid gagal di PostgREST'
    );
});
test('hapus semua notifikasi hanya untuk userId dan role sendiri', () => {
    assert.match(HOOK, /clearNotifications as storageClearNotifications/);
    assert.match(HOOK, /storageClearNotifications\(userId, role\)/);
    assert.match(PEMBELI, /Hapus semua notifikasi/);
    assert.match(PEMBELI, /clearAll\(\)/);
    assert.match(PENJUAL, /Hapus semua notifikasi/);
    assert.match(PENJUAL, /clearAll\(\)/);
});
test('asisten tidak menutupi halaman chat', () => {
    assert.match(MOUNT, /function jalurChat/);
    assert.match(MOUNT, /pathname === '\/chat' \|\| pathname\.startsWith\('\/chat\/'\)/);
    assert.match(MOUNT, /bagian\[0\] === 'dashboard'/);
    assert.match(MOUNT, /jalurChat\(pathname\)/);
});
