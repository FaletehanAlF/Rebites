import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
function readProjectFile(relativePath: string): string {
    return readFileSync(fileURLToPath(new URL(`../${relativePath}`, import.meta.url)), 'utf8');
}
const PAGE = readProjectFile('app/(app)/dashboard/penjual/[storeId]/menu/page.tsx');
const PANEL = readProjectFile('app/components/seller/dashboard-penjual/flash-sale-panel.tsx');
const EDIT_PAGE = readProjectFile('app/components/seller/tambahMenu/EditMenuPage.tsx');
const EDIT_FORM = readProjectFile('app/components/seller/tambahMenu/EditProductForm.tsx');
test('kartu menu ringkas: hanya info produk dan satu tombol Edit Produk', () => {
    assert.doesNotMatch(PAGE, /FlashSaleSummaryRow/);
    assert.doesNotMatch(PAGE, /siap dipesan/);
    assert.doesNotMatch(PAGE, /<StockEditor/);
    assert.doesNotMatch(PAGE, /<TimeEditor/);
    assert.match(PAGE, /Edit Produk/);
});
test('panel Flash Sale dipisah ke komponennya dan dipakai di halaman edit', () => {
    assert.match(PANEL, /export function FlashSalePanel/);
    assert.match(EDIT_PAGE, /<FlashSalePanel/);
    assert.match(PANEL, /<FlashStatusBadge status=\{status\}\/>/);
    assert.doesNotMatch(PANEL, /'Akan Datang'/);
});
test('semua pengaturan produk dikumpulkan di satu halaman edit', () => {
    assert.match(EDIT_PAGE, /<EditProductForm/);
    assert.match(EDIT_PAGE, /extra=\{/);
    assert.match(EDIT_FORM, /\{extra\}/);
    assert.match(EDIT_PAGE, /Jadikan Unggulan|Lepas dari Unggulan/);
    assert.match(EDIT_PAGE, /Hapus Produk/);
    assert.match(EDIT_PAGE, /countFlashSaleProducts/);
    assert.match(EDIT_PAGE, /mx-auto mt-4 w-full max-w-3xl/);
});
test('berkas halaman tidak mengekspor apa pun selain default', () => {
    const exported = PAGE.split('\n').filter((line) => line.startsWith('export '));
    assert.equal(exported.length, 1);
    assert.match(exported[0], /^export default function MenuSayaPage\(\)/);
});
