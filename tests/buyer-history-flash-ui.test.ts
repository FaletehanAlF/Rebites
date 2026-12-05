import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
function readProjectFile(relativePath: string): string {
    return readFileSync(fileURLToPath(new URL(`../${relativePath}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}
const VIEW = readProjectFile('app/components/buyer/order-history/order-history-view.tsx');
const CARD = readProjectFile('app/components/buyer/order-history/order-card.tsx');
const TOOLBAR = readProjectFile('app/components/buyer/order-history/order-toolbar.tsx');
const SHELL = readProjectFile('app/components/buyer/order-history/riwayat-sidebar-shell.tsx');
const FLASH = readProjectFile('app/components/buyer/home/FlashSaleSection.tsx');
test('riwayat pesanan punya ringkasan tiga angka yang berasal dari data pesanan', () => {
    assert.match(VIEW, /SUMMARY_ICONS/);
    assert.match(VIEW, /counts\[key\]/);
    assert.match(VIEW, /grid-cols-3/);
});
test('penyaring status memakai bilah tab, bukan dua combobox bertumpuk', () => {
    assert.match(TOOLBAR, /TABS/);
    assert.match(TOOLBAR, /aria-pressed=\{active\}/);
    assert.doesNotMatch(TOOLBAR, /<select[^>]*statusFilter/);
});
test('pencarian dan penyaring metode tetap ada di bilah alat', () => {
    assert.match(TOOLBAR, /type="search"/);
    assert.match(TOOLBAR, /Cari kode, produk, atau toko/);
    assert.match(TOOLBAR, /Filter metode pengiriman/);
    assert.match(TOOLBAR, /h-11/);
});
test('kartu pesanan memakai dua kolom pada layar lebar dan status punya penanda warna', () => {
    assert.match(VIEW, /sm:grid-cols-2/);
    assert.match(CARD, /status\.bar/);
    assert.match(CARD, /min-h-\[40px\]/);
});
test('setiap tombol aksi punya cincin fokus yang terlihat', () => {
    for (const [name, source] of [
        ['toolbar', TOOLBAR],
        ['card', CARD],
        ['view', VIEW],
    ] as const) {
        assert.match(source, /focus-visible:ring-2/, `cincin fokus hilang di ${name}`);
    }
});
test('keadaan kosong, gagal, dan memuat semuanya dirancang', () => {
    assert.match(VIEW, /role="status" aria-label="Memuat pesanan"/);
    assert.match(VIEW, /role="alert"/);
    assert.match(VIEW, /Belum ada pesanan/);
    assert.match(VIEW, /Tidak ada pesanan yang cocok/);
});
test('halaman flash sale punya kepala bergaris dan blok slot mengambang', () => {
    assert.match(FLASH, /bg-cream-50/);
    assert.match(FLASH, /-mt-4 rounded-2xl border border-hairline bg-white p-3 shadow-admin-card/);
    assert.match(FLASH, /Slot waktu/);
    assert.match(FLASH, /menu di slot ini/);
});
test('hitung mundur flash sale memakai token warna, bukan kelas mentah', () => {
    assert.match(FLASH, /function LiveCountdown\(/);
    assert.match(FLASH, /tone === "sale" \? "text-sale" : "text-primary"/);
    assert.doesNotMatch(FLASH, /SectionCountdown/);
});
test('kartu flash sale membedakan akan datang dan sudah selesai', () => {
    assert.match(FLASH, /isEnded \? "Selesai" : "Akan Datang"/);
    assert.match(FLASH, /isActive \? "Lihat Detail" : isEnded \? "Selesai" : "Akan Datang"/);
});
test('halaman flash sale tetap memakai BuyerShell dan RequireAuth', () => {
    const page = readProjectFile('app/(app)/flash-sale/page.tsx');
    assert.match(page, /<BuyerShell>/);
    assert.match(page, /<RequireAuth>/);
    assert.match(page, /from=flash-sale/);
});
test('kepala riwayat memakai pita latar, bukan judul polos di atas kanvas', () => {
    assert.match(SHELL, /bg-cream-50/);
    assert.match(SHELL, /Akun saya/);
    assert.match(SHELL, /max-w-6xl/);
});
test('penjaga bisa gagal: bilah tab dikembalikan ke combobox tanpa mengubah sisa berkas', () => {
    const rusak = TOOLBAR.replace('aria-pressed={active}', 'aria-selected={active}');
    assert.notEqual(rusak, TOOLBAR);
    assert.doesNotMatch(rusak, /aria-pressed=\{active\}/);
});
test('penjaga bisa gagal: cincin fokus kartu dihapus tanpa mengubah tombolnya', () => {
    const rusak = CARD.replace(/focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2/g, '');
    assert.notEqual(rusak, CARD);
    assert.doesNotMatch(rusak, /focus-visible:ring-2/);
});