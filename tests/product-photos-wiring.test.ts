import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function baca(path: string): string {
    return readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}

test('galeri pembeli mengambil foto tambahan dari tabel product_photos', () => {
    const data = baca('app/components/buyer/detail-product/detail-data.ts');
    assert.match(data, /product_photos\(image_url\)/);
    assert.match(data, /row\.product_photos/);
    assert.match(data, /Array\.from\(new Set\(/);
});

test('form ubah menu memakai photo picker dan menyimpan foto tambahan', () => {
    const form = baca('app/components/seller/tambahMenu/EditProductForm.tsx');
    assert.match(form, /import \{ PhotoPicker \}/);
    assert.match(form, /getProductPhotos/);
    assert.match(form, /replaceProductPhotos/);
    assert.doesNotMatch(form, /fileInputRef/);
});

test('migrasi foto tidak memberi hak berlebih ke anon dan authenticated', () => {
    const sql = baca('supabase/migrations/20261203000000_product_photos.sql');
    assert.match(sql, /revoke all on public\.product_photos from anon, authenticated/);
    assert.match(sql, /grant select on public\.product_photos to anon/);
    assert.match(sql, /grant select, insert, delete on public\.product_photos to authenticated/);
});
