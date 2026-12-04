import { NextRequest, NextResponse } from 'next/server';
import { createAnonServerClient, createServiceClient, getUserFromBearer, isSupabaseUnavailable, upstreamUnavailableResponse, } from '@/lib/server/supabase';
import { isValidNewPassword, NEW_PASSWORD_MIN_LENGTH } from '@/lib/account-password';
export const runtime = 'nodejs';
const REQUEST_TIMEOUT_MS = 10000;
export async function POST(req: NextRequest) {
    try {
        const user = await getUserFromBearer(req.headers.get('authorization'));
        if (!user)
            return NextResponse.json({ error: 'Unauthorized. Silakan login ulang.' }, { status: 401 });
        let body: {
            currentPassword?: unknown;
            newPassword?: unknown;
        } | null = null;
        try {
            body = (await req.json()) as {
                currentPassword?: unknown;
                newPassword?: unknown;
            } | null;
        }
        catch {
            body = null;
        }
        const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
        const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
        if (!currentPassword) {
            return NextResponse.json({ error: 'Kata sandi saat ini wajib diisi.' }, { status: 400 });
        }
        if (!isValidNewPassword(newPassword)) {
            return NextResponse.json({
                error: `Kata sandi baru minimal ${NEW_PASSWORD_MIN_LENGTH} karakter dan harus memuat huruf serta angka.`,
            }, { status: 400 });
        }
        if (!user.email) {
            return NextResponse.json({ error: 'Akun ini tidak memiliki email untuk diverifikasi.' }, { status: 400 });
        }
        const anon = createAnonServerClient(REQUEST_TIMEOUT_MS);
        const { error: signInError } = await anon.auth.signInWithPassword({
            email: user.email,
            password: currentPassword,
        });
        if (signInError) {
            const code = (signInError as { code?: unknown }).code;
            const status = (signInError as { status?: unknown }).status;
            if (code === 'invalid_credentials' || status === 400 || status === 401) {
                return NextResponse.json({ error: 'Kata sandi saat ini salah.' }, { status: 401 });
            }
            if (isSupabaseUnavailable(signInError))
                return upstreamUnavailableResponse();
            console.error('[profile/password] verifikasi gagal:', signInError.message);
            return NextResponse.json({ error: 'Tidak dapat memverifikasi kata sandi saat ini.' }, { status: 503 });
        }
        const service = createServiceClient(REQUEST_TIMEOUT_MS);
        const { error: updateError } = await service.auth.admin.updateUserById(user.id, { password: newPassword });
        if (updateError) {
            if (isSupabaseUnavailable(updateError))
                return upstreamUnavailableResponse();
            console.error('[profile/password] gagal memperbarui kata sandi:', updateError.message);
            return NextResponse.json({ error: 'Kata sandi gagal diperbarui. Coba lagi.' }, { status: 503 });
        }
        return NextResponse.json({ ok: true });
    }
    catch (err) {
        if (isSupabaseUnavailable(err))
            return upstreamUnavailableResponse();
        console.error('[profile/password] unexpected', err);
        return NextResponse.json({ error: 'Kata sandi gagal diperbarui. Coba lagi.' }, { status: 500 });
    }
}