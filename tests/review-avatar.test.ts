import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function baca(path: string): string {
    return readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}

const STORAGE = baca('lib/review-storage.ts');
const AVATAR = baca('app/components/buyer/detail-product/avatar.tsx');
const SELLER_REVIEWS = baca('app/(app)/dashboard/penjual/[storeId]/ulasan/page.tsx');
const LEGACY_SELLER_REVIEWS = baca('app/(app)/dashboard/penjual/ulasan/page.tsx');

test('foto profil pengulas diambil dari profil saat ulasan lama belum menyimpannya', () => {
    assert.match(STORAGE, /async function avatarsByUserId/);
    assert.match(STORAGE, /\.from\('profiles'\)[\s\S]{0,120}\.select\('id, avatar_url'\)/);
    assert.match(STORAGE, /\.in\('id', unique\)/);
    assert.match(STORAGE, /async function withProfileAvatars/);
    const calls = STORAGE.match(/withProfileAvatars\(rows, mapped/g) ?? [];
    assert.equal(calls.length, 3, 'ulasan produk, layanan, dan penjual harus diisi fotonya');
});

test('halaman ulasan penjual menampilkan foto profil, bukan hanya inisial', () => {
    assert.match(SELLER_REVIEWS, /review\.authorAvatar/);
    assert.match(SELLER_REVIEWS, /<img src=\{review\.authorAvatar\}/);
    assert.match(LEGACY_SELLER_REVIEWS, /review\.authorAvatar/);
});

test('komponen avatar jatuh ke inisial hanya saat foto kosong atau gagal', () => {
    assert.match(AVATAR, /failed \|\| !src/);
    assert.match(AVATAR, /onError=\{\(\) => setFailed\(true\)\}/);
});
