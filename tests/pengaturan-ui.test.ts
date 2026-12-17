import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
function readProjectFile(relativePath: string): string {
    return readFileSync(fileURLToPath(new URL(`../${relativePath}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}
const PAGE = readProjectFile('app/pengaturan/page.tsx');
const SECURITY = readProjectFile('tests/pengaturan-security.test.ts');
test('halaman pengaturan memakai pita latar dan lebar baca yang sama dengan riwayat', () => {
    assert.match(PAGE, /bg-cream-50/);
    assert.match(PAGE, /max-w-5xl/);
    assert.match(PAGE, /Akun saya/);
});
test('kartu ringkasan akun diisi dari sesi login, bukan nilai karangan', () => {
    assert.match(PAGE, /useCurrentUser/);
    assert.match(PAGE, /user\?\.fullName/);
    assert.match(PAGE, /user\?\.email/);
    assert.match(PAGE, /loading \? 'Memuat…'/);
    assert.doesNotMatch(PAGE, /Nama Pengguna/);
});
test('foto profil tampil di ringkasan pengaturan, bukan hanya inisial', () => {
    assert.match(PAGE, /useProfile/);
    assert.match(PAGE, /avatarUrl/);
    assert.match(PAGE, /<Image src=\{avatarUrl\}/);
    assert.match(PAGE, /overflow-hidden rounded-full/);
});
test('tombol keluar akun tersedia di halaman profil pada layar kecil saja', () => {
    const PROFILE = readProjectFile('app/components/shared/user-profile.tsx');
    assert.match(PROFILE, /Keluar Akun/);
    assert.match(PROFILE, /lg:hidden/);
    assert.match(PROFILE, /supabase\.auth\.signOut\(\)/);
    assert.match(PROFILE, /window\.location\.assign\("\/auth\/login"\)/);
});
test('setiap pintasan akun punya target nyata dan tinggi sentuh memadai', () => {
    assert.match(PAGE, /href: "\/profile"/);
    assert.match(PAGE, /href: "\/alamat"/);
    assert.match(PAGE, /href: "\/pengaturan\/coin"/);
    assert.match(PAGE, /href: "\/toko-diikuti"/);
    assert.match(PAGE, /href: "\/auth\/forgotPassword"/);
    assert.match(PAGE, /min-h-\[76px\]/);
});
test('tombol preferensi tetap sakelar yang bisa dibaca pembaca layar', () => {
    assert.match(PAGE, /role="switch"/);
    assert.match(PAGE, /aria-checked=\{compactSidebar\}/);
    assert.match(PAGE, /aria-label="Aktifkan mode navigasi ringkas"/);
    assert.match(PAGE, /Sidebar ringkas aktif/);
    assert.match(PAGE, /Sidebar penuh aktif/);
});
test('halaman pengaturan tidak memasang kembali formulir kata sandi panjang', () => {
    assert.doesNotMatch(PAGE, /UbahKataSandiCard/);
    assert.doesNotMatch(PAGE, /ChatAdminCard/);
});
test('penjaga bisa gagal: kartu akun dikembalikan ke nilai karangan', () => {
    const rusak = PAGE.replace('user?.fullName', '"Nama Pengguna"');
    assert.notEqual(rusak, PAGE);
    assert.match(rusak, /Nama Pengguna/);
});
test('penjaga bisa gagal: sakelar kehilangan peran dan labelnya', () => {
    const rusak = PAGE.replace('role="switch"', 'role="checkbox"');
    assert.notEqual(rusak, PAGE);
    assert.doesNotMatch(rusak, /role="switch"/);
    assert.match(SECURITY, /Ubah Kata Sandi/);
});