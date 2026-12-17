import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function readProjectFile(relative: string): string {
    return readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8');
}

function countOccurrences(source: string, needle: string): number {
    return source.split(needle).length - 1;
}

const AUTH_FORM = 'app/components/auth/auth-form.tsx';
const EMAIL_HELPER = 'lib/auth-email.ts';
const SELLER_GUARD = 'hooks/seller/use-require-seller.ts';

test('form login dan daftar pembeli menawarkan jalan ke pendaftaran penjual', () => {
    const source = readProjectFile(AUTH_FORM);
    assert.match(source, /Punya usaha kuliner\?/);
    assert.match(source, /href="\/auth\/register\/penjual"/);
    assert.match(source, /Daftar sebagai penjual/);
});

test('tautan penjual hanya muncul sekali di form auth', () => {
    const source = readProjectFile(AUTH_FORM);
    assert.equal(countOccurrences(source, 'Daftar sebagai penjual'), 1);
    assert.equal(countOccurrences(source, 'href="/auth/register/penjual"'), 1);
});

test('niat langkah pendaftaran diteruskan melewati verifikasi email', () => {
    const source = readProjectFile(EMAIL_HELPER);
    assert.match(source, /const stepParam = Number\(params\.get\('step'\)\)/);
    assert.match(source, /if \(stepParam === 2 \|\| stepParam === 3\)/);
    assert.match(source, /return `\/auth\/register\/penjual\?step=\$\{stepParam\}`;/);
});

test('penjaga penjual meneruskan paket dan siklus saat mendarat di langkah paket', () => {
    const source = readProjectFile(SELLER_GUARD);
    assert.match(source, /function onboardingPathForCurrentUrl\(\): string \{/);
    assert.match(source, /const plan = params\.get\("plan"\)/);
    assert.match(source, /step=3&plan=\$\{plan\}&billing=\$\{billing\}/);
    assert.match(source, /router\.replace\(onboardingPathForCurrentUrl\(\)\)/);
    assert.doesNotMatch(source, /router\.replace\("\/auth\/register\/penjual\?step=3"\)/);
});

test('penjaga bisa gagal: tanpa penerus niat, paket pilihan penjual hilang', () => {
    const source = readProjectFile(SELLER_GUARD);
    const rusak = source.replace('router.replace(onboardingPathForCurrentUrl())', 'router.replace("/auth/register/penjual?step=3")');
    assert.notEqual(rusak, source);
    assert.equal(countOccurrences(rusak, 'router.replace("/auth/register/penjual?step=3")'), 1);
});

test('form auth bisa gagal: tautan penjual dihapus tanpa mengubah sisa form', () => {
    const source = readProjectFile(AUTH_FORM);
    const rusak = source.replace('Daftar sebagai penjual', 'Masuk');
    assert.notEqual(rusak, source);
    assert.equal(countOccurrences(rusak, 'Daftar sebagai penjual'), 0);
});

test('halaman daftar menaruh tautan penjual di sisi gambar dan memakai copy marketing baru', () => {
    const page = readProjectFile('app/auth/register/page.tsx');
    const shell = readProjectFile('app/components/auth/auth-split-shell.tsx');
    assert.match(page, /sellerLink=\{\{/);
    assert.match(page, /href: "\/auth\/register\/penjual"/);
    assert.match(page, /sellerHintPlacement="image"/);
    assert.doesNotMatch(page, /Gabung, Temukan/);
    assert.match(page, /Hemat belanja, selamatkan makanan/);
    assert.match(shell, /<Link href=\{sellerLink\.href\}/);
    assert.match(shell, /className="mt-7 inline-flex/);
});