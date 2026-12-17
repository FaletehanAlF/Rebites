import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
function readProjectFile(relative: string): string {
    return readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
}
function projectPathExists(relative: string): boolean {
    return existsSync(fileURLToPath(new URL(`../${relative}`, import.meta.url)));
}
const THREAD_ROUTE = readProjectFile('app/api/support/thread/route.ts');
const CHAT_CARD = readProjectFile('app/components/pengaturan/chat-admin-card.tsx');
const PAGE = readProjectFile('app/pengaturan/page.tsx');
const DIALOG = readProjectFile('app/components/shared/buyer-chat-admin-dialog.tsx');
const SIDEBAR = readProjectFile('app/components/shared/profile-sidebar-nav.tsx');
const MOBILE_NAV = readProjectFile('app/components/shared/MobileNavbar.tsx');
const BAWAH = readProjectFile('app/components/shared/MobileBottomNav.tsx');
const DAFTAR_CHAT = readProjectFile('app/components/chat/store-chat.tsx');
test('ubah kata sandi di pengaturan mengarah ke halaman lupa sandi', () => {
    assert.match(PAGE, /href: "\/auth\/forgotPassword"/);
    assert.match(PAGE, /title: 'Ubah Kata Sandi'/);
    assert.doesNotMatch(PAGE, /UbahKataSandiCard/);
});
test('form ubah kata sandi sepanjang halaman tidak lagi dipasang', () => {
    assert.equal(projectPathExists('app/components/pengaturan/ubah-kata-sandi-card.tsx'), false);
    assert.equal(projectPathExists('app/api/profile/password/route.ts'), false);
});
test('halaman lupa sandi tersedia dan menerima kode pemulihan', () => {
    const form = readProjectFile('app/components/auth/forgot-password-form.tsx');
    assert.ok(projectPathExists('app/auth/forgotPassword/page.tsx'));
    assert.match(form, /verifyOtp\(/);
    assert.match(form, /type:\s*"recovery"/);
});
test('chat admin pembeli dibuka sebagai popup dari menu, bukan halaman Bantuan', () => {
    assert.match(DIALOG, /<ChatAdminCard/);
    assert.match(DIALOG, /<DialogTrigger asChild>/);
    assert.doesNotMatch(SIDEBAR, /<BuyerChatAdminTrigger/);
    assert.match(MOBILE_NAV, /<BuyerChatAdminTrigger/);
    assert.doesNotMatch(PAGE, /ChatAdminCard/);
    assert.equal(projectPathExists('app/(app)/bantuan/page.tsx'), false);
});
test('pesan chat admin bisa diubah dan dihapus sebelum dibalas admin', () => {
    assert.match(THREAD_ROUTE, /export async function PATCH/);
    assert.match(THREAD_ROUTE, /export async function DELETE/);
    assert.match(THREAD_ROUTE, /neq\('sender_kind', 'user'\)/);
    assert.match(CHAT_CARD, /Contoh: Pesanan saya belum sampai/);
    assert.match(CHAT_CARD, /Ubah pesan/);
    assert.match(CHAT_CARD, /Hapus pesan/);
});
test('badge chat memakai hijau yang sama dengan badge notifikasi', () => {
    assert.match(SIDEBAR, /isChat \? "bg-primary text-white"/);
    assert.match(BAWAH, /bg-primary text-white/);
    assert.match(DAFTAR_CHAT, /bg-primary px-1\.5 text-\[10px\] font-bold text-white/);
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
            || /\.eq\('profile_id',\s*userId\)/.test(statement)
            || /\.eq\('thread_id',\s*threadId\)/.test(statement)
            || /\.eq\('thread_id',\s*String\(owned\.thread_id\)\)/.test(statement)
            || /\.eq\('sender_user_id',\s*user\.id\)/.test(statement)
            || /\.eq\('id',\s*threadId\)/.test(statement)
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
test('UI chat admin ada di halaman Bantuan', () => {
    assert.match(CHAT_CARD, /Butuh bantuan\? Chat Admin/);
    assert.match(CHAT_CARD, /\/api\/support\/thread/);
});
test('state kosong chat admin berada di tengah, dialog tetap lebar', () => {
    assert.match(CHAT_CARD, /items-center justify-center gap-3 text-center/);
    assert.match(DIALOG, /max-w-\[min\(42rem,calc\(100vw-2rem\)\)\]/);
});
test('ikon tanda seru bulat memunculkan penjelasan saat hover dan fokus', () => {
    assert.match(CHAT_CARD, /rounded-full bg-muted text-muted-foreground/);
    assert.match(CHAT_CARD, /<AlertCircle/);
    assert.match(CHAT_CARD, /onMouseEnter=\{\(\) => setInfoOpen\(true\)\}/);
    assert.match(CHAT_CARD, /onMouseLeave=\{\(\) => setInfoOpen\(false\)\}/);
    assert.match(CHAT_CARD, /onFocus=\{\(\) => setInfoOpen\(true\)\}/);
    assert.match(CHAT_CARD, /onBlur=\{\(\) => setInfoOpen\(false\)\}/);
    assert.match(CHAT_CARD, /role="tooltip" id="bantuan-chat-info"/);
    assert.match(CHAT_CARD, /Cara kerja chat admin/);
    assert.match(CHAT_CARD, /Jangan kirim kata sandi, OTP/);
});
test('state kosong, muat, dan error punya tampilan sendiri', () => {
    assert.match(CHAT_CARD, /Skeleton className="h-16/);
    assert.match(CHAT_CARD, /Belum ada percakapan/);
    assert.match(CHAT_CARD, /Percakapan belum termuat/);
    assert.match(CHAT_CARD, /placeholder="Contoh: Pesanan saya belum sampai/);
    assert.match(CHAT_CARD, /aria-label="Kirim pesan"/);
    assert.match(CHAT_CARD, /MoreHorizontal/);
    assert.match(CHAT_CARD, /Bersihkan obrolan/);
    assert.match(CHAT_CARD, /min-h-\[320px\]|flex min-h-0 flex-1/);
    assert.match(CHAT_CARD, /items-center justify-center gap-3 text-center/);
    assert.doesNotMatch(CHAT_CARD, /Ceritakan kendalamu/);
    assert.doesNotMatch(CHAT_CARD, /Tulis pesanmu/);
});
test('penjaga bisa gagal: query tanpa filter profile_id tidak dianggap aman', () => {
    const bocor = "service.from('support_threads').select('id').maybeSingle();";
    const statement = bocor.slice(0, bocor.indexOf(';'));
    const scoped = /\.eq\('profile_id',\s*user\.id\)/.test(statement)
        || /\.eq\('thread_id',\s*threadId\)/.test(statement);
    assert.equal(scoped, false);
});
