import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CATEGORIES } from '../lib/categories.ts';

function readProjectFile(relativePath: string): string {
    return readFileSync(fileURLToPath(new URL(`../${relativePath}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}

const HERO = readProjectFile('app/components/landing/HeroSection.tsx');
const CARD = readProjectFile('app/components/shared/CategoryPhotoCard.tsx');
const CATEGORY_SECTION = readProjectFile('app/components/buyer/home/CategorySection.tsx');
const DISCOVERY = readProjectFile('app/components/landing/FoodDiscoverySection.tsx');
const REGISTER_PAGE = readProjectFile('app/auth/register/penjual/page.tsx');
const REGISTER_FORM = readProjectFile('app/components/auth/penjual-register-form.tsx');

test('tombol hero Gabung sebagai UMKM membuka halaman pendaftaran penjual', () => {
    assert.match(HERO, /href="\/auth\/register\/penjual"[\s\S]*?Gabung sebagai UMKM/);
    assert.match(REGISTER_PAGE, /variant="seller"/);
});

test('pendaftaran penjual punya jalur daftar langsung tanpa menjadi pembeli dulu', () => {
    assert.match(REGISTER_FORM, /Tidak perlu mendaftar sebagai pembeli dulu/);
    assert.match(REGISTER_FORM, /supabase\.auth\.signUp\(/);
    assert.doesNotMatch(REGISTER_FORM, /router\.push\("\/auth\/register"\)/);
});

test('setiap kategori memakai foto makanan lokal yang cocok dan berkasnya ada', () => {
    assert.equal(CATEGORIES.length, 8);
    for (const category of CATEGORIES) {
        assert.equal(category.image, `/categories/${category.id}.avif`);
        assert.equal(
            existsSync(fileURLToPath(new URL(`../public/categories/${category.id}.avif`, import.meta.url))),
            true,
            `foto kategori hilang: ${category.id}`,
        );
    }
});

test('kartu kategori menampilkan foto dengan nama kategori di dalam kartu', () => {
    assert.match(CARD, /<SmartImage/);
    assert.match(CARD, /src=\{category\.image\}/);
    assert.match(CARD, /alt=\{`Makanan kategori \$\{category\.name\}`\}/);
    assert.match(CARD, /absolute inset-x-0 bottom-0[^"]*"[^>]*>\s*\{category\.name\}/);
});

test('Jelajahi Kategori dan Jelajahi per kategori memakai kartu foto, bukan ikon atau pil saja', () => {
    assert.match(CATEGORY_SECTION, /<CategoryPhotoCard/);
    assert.doesNotMatch(CATEGORY_SECTION, /CATEGORY_ICONS|<Apple|<Beef/);
    assert.match(DISCOVERY, /<CategoryPhotoCard/);
    assert.doesNotMatch(DISCOVERY, /\/makanan\/\$\{category\.id\}/);
    assert.match(CATEGORY_SECTION, /\/makanan\/\$\{category\.id\}/);
    assert.doesNotMatch(DISCOVERY, /rounded-full border border-border bg-secondary px-4/);
});

test('penjaga bisa gagal: kartu tanpa foto atau tanpa nama di dalam kartu terdeteksi', () => {
    const tanpaFoto = CARD.replace('src={category.image}', 'src="/logo.avif"');
    assert.notEqual(tanpaFoto, CARD);
    assert.doesNotMatch(tanpaFoto, /src=\{category\.image\}/);

    const namaDiLuarKartu = CARD.split('{category.name}').join('');
    assert.notEqual(namaDiLuarKartu, CARD);
    assert.doesNotMatch(namaDiLuarKartu, /\{category\.name\}/);
});
