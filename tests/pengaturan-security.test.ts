import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isValidNewPassword, NEW_PASSWORD_MIN_LENGTH } from '../lib/account-password.ts';
function readProjectFile(relative: string): string {
    return readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8');
}
const PASSWORD_ROUTE = readProjectFile('app/api/profile/password/route.ts');
const PASSWORD_CARD = readProjectFile('app/components/pengaturan/ubah-kata-sandi-card.tsx');
const THREAD_ROUTE = readProjectFile('app/api/support/thread/route.ts');
const CHAT_CARD = readProjectFile('app/components/pengaturan/chat-admin-card.tsx');
const PAGE = readProjectFile('app/pengaturan/page.tsx');
test('password lama wajib diverifikasi lewat signInWithPassword sebelum mengganti', () => {
    assert.match(PASSWORD_ROUTE, /signInWithPassword\(/);
    const posVerify = PASSWORD_ROUTE.indexOf('signInWithPassword(');
    const posUpdate = PASSWORD_ROUTE.indexOf('updateUserById(');
    assert.ok(posVerify > -1 && posUpdate > -1, 'verifikasi dan pembaruan harus ada');
    assert.ok(posVerify < posUpdate, 'password lama harus diverifikasi SEBELUM updateUserById');
});
test('password lama salah ditolak 401, tidak pernah membocorkan password', () => {
    assert.match(PASSWORD_ROUTE, /status: 401/);
    assert.match(PASSWORD_ROUTE, /Kata sandi saat ini salah/);
    assert.doesNotMatch(PASSWORD_ROUTE, /console\.(log|info|debug)\([^)]*currentPassword/);
    assert.doesNotMatch(PASSWORD_ROUTE, /console\.(log|info|debug)\([^)]*newPassword/);
    assert.match(PASSWORD_ROUTE, /updateUserById\(user\.id,\s*\{\s*password:\s*newPassword\s*\}\)/);
});
test('endpoint tidak menerima perubahan password tanpa auth', () => {
    assert.match(PASSWORD_ROUTE, /getUserFromBearer\(/);
    assert.match(PASSWORD_ROUTE, /status: 401/);
    const posAuth = PASSWORD_ROUTE.indexOf('getUserFromBearer(');
    const posVerify = PASSWORD_ROUTE.indexOf('signInWithPassword(');
    assert.ok(posAuth < posVerify, 'auth harus diperiksa sebelum verifikasi password');
});
test('tidak pernah memakai service_role untuk mengganti password tanpa verifikasi', () => {
    const posVerify = PASSWORD_ROUTE.indexOf('signInWithPassword(');
    const posAdminUpdate = PASSWORD_ROUTE.indexOf('auth.admin.updateUserById(');
    assert.ok(posVerify < posAdminUpdate, 'updateUserById tidak boleh mendahului verifikasi');
    assert.match(PASSWORD_ROUTE, /auth\.admin\.updateUserById\(/);
});
test('upstream bermasalah menghasilkan 503/429, bukan sukses palsu', () => {
    assert.match(PASSWORD_ROUTE, /status: 503/);
    assert.match(PASSWORD_ROUTE, /upstreamUnavailableResponse\(/);
});
test('password baru minimal 8 karakter dan memuat huruf serta angka', () => {
    assert.equal(NEW_PASSWORD_MIN_LENGTH, 8);
    assert.equal(isValidNewPassword('abcd1234'), true);
    assert.equal(isValidNewPassword('abcdefgh'), false);
    assert.equal(isValidNewPassword('12345678'), false);
    assert.equal(isValidNewPassword('abc123'), false);
    assert.equal(isValidNewPassword(''), false);
    assert.equal(isValidNewPassword(null), false);
    assert.equal(isValidNewPassword(12345678), false);
    assert.match(PASSWORD_ROUTE, /isValidNewPassword\(/);
});
test('konfirmasi kata sandi baru harus cocok', () => {
    assert.match(PASSWORD_CARD, /newPassword !== confirmPassword/);
    assert.match(PASSWORD_CARD, /Konfirmasi kata sandi baru tidak cocok/);
});
test('form meminta kata sandi saat ini DAN kata sandi baru', () => {
    assert.match(PASSWORD_CARD, /currentPassword/);
    assert.match(PASSWORD_CARD, /newPassword/);
    assert.match(PASSWORD_CARD, /confirmPassword/);
});
test('halaman pengaturan memasang kartu ubah kata sandi dan chat admin', () => {
    assert.match(PAGE, /UbahKataSandiCard/);
    assert.match(PAGE, /ChatAdminCard/);
});
test('chat admin memakai thread milik user login dari token, bukan query param', () => {
    assert.match(THREAD_ROUTE, /getUserFromBearer\(/);
    assert.match(THREAD_ROUTE, /\.eq\('profile_id', user\.id\)/);
    assert.equal(THREAD_ROUTE.includes('searchParams.get'), false);
    assert.equal(THREAD_ROUTE.includes('profile_id ='), false);
});
test('chat admin tidak bisa dibaca user lain', () => {
    const selectBlocks = THREAD_ROUTE.split(/(?<=\.from\()/).slice(1);
    for (const block of selectBlocks) {
        if (!block.startsWith("'support_threads'") && !block.startsWith("'support_messages'"))
            continue;
        const statement = block.slice(0, block.indexOf(';'));
        const scoped = /\.eq\('profile_id',\s*user\.id\)/.test(statement)
            || /\.eq\('thread_id',\s*threadId\)/.test(statement)
            || /\.insert\(\{\s*profile_id:\s*user\.id/.test(statement)
            || /thread_id:\s*threadId/.test(statement);
        assert.ok(scoped, `query harus dibatasi ke user: ${statement.slice(0, 120)}`);
    }
});
test('chat admin menolak pesan kosong dan lebih dari 2000 karakter', () => {
    assert.match(THREAD_ROUTE, /Pesan tidak boleh kosong/);
    assert.match(THREAD_ROUTE, /SUPPORT_MESSAGE_MAX/);
    assert.match(THREAD_ROUTE, /status: 400/);
});
test('chat admin menerapkan rate limit dan mengembalikan 429', () => {
    assert.match(THREAD_ROUTE, /allowSupportRequest\(/);
    assert.match(THREAD_ROUTE, /status: 429/);
});
test('UI chat admin ada di halaman pengaturan', () => {
    assert.match(CHAT_CARD, /Butuh bantuan\? Chat Admin/);
    assert.match(CHAT_CARD, /\/api\/support\/thread/);
});
test('penjaga bisa gagal: query tanpa filter profile_id tidak dianggap aman', () => {
    const bocor = "service.from('support_threads').select('id').maybeSingle();";
    const statement = bocor.slice(0, bocor.indexOf(';'));
    const scoped = /\.eq\('profile_id',\s*user\.id\)/.test(statement)
        || /\.eq\('thread_id',\s*threadId\)/.test(statement);
    assert.equal(scoped, false);
});