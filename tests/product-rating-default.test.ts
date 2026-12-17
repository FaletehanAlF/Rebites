import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
function baca(path: string): string {
    return readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}
const MIGRASI = baca('supabase/migrations/20261204010000_product_rating_default.sql');
const KATALOG = baca('lib/catalog.ts');
const DETAIL_DATA = baca('app/components/buyer/detail-product/detail-data.ts');
const DETAIL_CONTENT = baca('app/components/buyer/detail-product/detail-product-content.tsx');
const DETAIL_INFO = baca('app/components/buyer/detail-product/product-info.tsx');
const ULASAN = baca('app/components/buyer/detail-product/review-section.tsx');
const DASHBOARD = baca('app/components/seller/dashboard-penjual/SellerDashboardView.tsx');
const TAMBAH = baca('app/(app)/dashboard/penjual/[storeId]/tambahMenu/page.tsx');
const PREVIEW = baca('app/components/seller/tambahMenu/MenuPreviewCard.tsx');
const PERFORMA = baca('app/(app)/dashboard/penjual/[storeId]/performa/page.tsx');
test('menu baru mulai dari rating nol dan tidak memakai angka palsu', () => {
    assert.match(MIGRASI, /ALTER COLUMN rating SET DEFAULT 0/);
    assert.match(MIGRASI, /SET rating = 0/);
    assert.match(MIGRASI, /NOT EXISTS/);
    assert.match(KATALOG, /row\.rating != null && Number\(row\.rating\) > 0 \? Number\(row\.rating\) : null/);
    assert.match(DETAIL_DATA, /reviewCount: 0/);
    assert.doesNotMatch(DETAIL_DATA, /soldCount > 0 \? soldCount : 32/);
});
test('rating mengikuti rata-rata ulasan asli setelah pembeli memberi ulasan', () => {
    assert.match(MIGRASI, /CREATE OR REPLACE FUNCTION public\.sync_product_rating/);
    assert.match(MIGRASI, /round\(avg\(r\.rating\)/);
    assert.match(MIGRASI, /AFTER INSERT OR UPDATE OR DELETE ON public\.reviews/);
    assert.match(MIGRASI, /REVOKE ALL ON FUNCTION public\.sync_product_rating/);
    assert.match(DETAIL_CONTENT, /reviews\.reduce\(\(sum, review\) => sum \+ review\.rating, 0\)/);
    assert.match(DETAIL_CONTENT, /reviewCount: reviews\.length/);
});
test('tampilan rating disembunyikan saat menu belum punya ulasan', () => {
    assert.match(DETAIL_INFO, /product\.rating > 0/);
    assert.match(ULASAN, /Belum ada ulasan untuk menu ini/);
});
test('dashboard penjual fokus ke aksi dan penjualan tanpa kartu berlebih', () => {
    assert.doesNotMatch(DASHBOARD, /BestSellingMenuRow/);
    assert.doesNotMatch(DASHBOARD, /StoreRatingCard/);
    assert.match(DASHBOARD, /Aksi penjual/);
    assert.match(DASHBOARD, /SalesStatsCard/);
});
test('halaman tambah menu dan performa bersih dari ikon dan kartu dekoratif', () => {
    assert.doesNotMatch(TAMBAH, /Sparkles/);
    assert.doesNotMatch(PREVIEW, /<Star|Star,|Star \}/);
    assert.match(PREVIEW, /Menu baru/);
    assert.doesNotMatch(PERFORMA, /StoreRatingCard/);
    assert.doesNotMatch(PERFORMA, /BestSellingMenuRow/);
    assert.match(PERFORMA, /SellerActionCard/);
    assert.match(PERFORMA, /VerificationProgressCard/);
});
test('perform a toko menampilkan grafik pengunjung nyata tanpa statistik penjualan', () => {
    assert.doesNotMatch(PERFORMA, /SalesStatsCard/);
    assert.match(PERFORMA, /StoreVisitorCard/);
    const PENGUNJUNG = baca('app/components/seller/dashboard-penjual/StoreVisitorCard.tsx');
    assert.match(PENGUNJUNG, /\/api\/seller\/store-visitors/);
    assert.match(PENGUNJUNG, /AreaChart/);
    assert.match(PENGUNJUNG, /dataKey="visitors"/);
    assert.match(PENGUNJUNG, /visibilitychange/);
    assert.match(PENGUNJUNG, /TooltipPengunjung/);
    assert.match(PENGUNJUNG, /Belum ada kunjungan pada rentang ini/);
});
test('teks bantuan lama dihapus dan syarat verifikasi dijelaskan per baris', () => {
    const PENGUNJUNG = baca('app/components/seller/dashboard-penjual/StoreVisitorCard.tsx');
    const KARTU = baca('app/components/seller/dashboard-penjual/SellerActionCard.tsx');
    const LAPORAN = baca('app/components/seller/dashboard-penjual/DetailedReportCard.tsx');
    assert.doesNotMatch(PENGUNJUNG, /Angka diperbarui otomatis/);
    assert.doesNotMatch(KARTU, /Status terverifikasi ditetapkan admin/);
    assert.doesNotMatch(LAPORAN, /Rentang &ldquo;Semua&rdquo;/);
    assert.match(KARTU, /Toko yang memenuhi syarat mendapat badge Terverifikasi/);
    assert.match(KARTU, /menu disetujui admin/);
    assert.match(KARTU, /<HowItWorks/);
    assert.doesNotMatch(KARTU, /role="img" aria-label=\{`\$\{item\.label\}/);
});
