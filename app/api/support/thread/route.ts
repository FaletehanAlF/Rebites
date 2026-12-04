import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient, getUserFromBearer, isSupabaseUnavailable, upstreamUnavailableResponse, } from '@/lib/server/supabase';
import { allowSupportRequest, clientIpFrom, } from '@/lib/server/support-rate-limit';
import { SUPPORT_MESSAGE_MAX } from '@/lib/support';
export const runtime = 'nodejs';
const REQUEST_TIMEOUT_MS = 10000;
const MESSAGE_LIMIT = 300;
const IP_LIMIT_PER_HOUR = 30;
const THREAD_COLUMNS = 'id, profile_id, email, status, origin, last_message_at, last_message_preview, last_sender_kind, user_unread_count, created_at';
const MESSAGE_COLUMNS = 'id, sender_kind, sender_user_id, channel, body, created_at';
function serializeMessage(row: Record<string, unknown>) {
    return {
        id: String(row.id),
        senderKind: String(row.sender_kind ?? 'user'),
        senderUserId: row.sender_user_id ? String(row.sender_user_id) : null,
        channel: String(row.channel ?? 'app'),
        body: String(row.body ?? ''),
        createdAt: row.created_at ? String(row.created_at) : null,
    };
}
export async function GET(req: NextRequest) {
    try {
        const user = await getUserFromBearer(req.headers.get('authorization'));
        if (!user)
            return NextResponse.json({ error: 'Unauthorized. Silakan login ulang.' }, { status: 401 });
        const service = createServiceClient(REQUEST_TIMEOUT_MS);
        const { data: thread, error: threadError } = await service
            .from('support_threads')
            .select(THREAD_COLUMNS)
            .eq('profile_id', user.id)
            .maybeSingle();
        if (threadError) {
            console.error('[support/thread] gagal memuat percakapan:', threadError.message);
            return NextResponse.json({ error: 'Gagal memuat percakapan.' }, { status: 500 });
        }
        if (!thread)
            return NextResponse.json({ thread: null, messages: [] });
        const threadId = String((thread as Record<string, unknown>).id);
        const { data: messages, error: messageError } = await service
            .from('support_messages')
            .select(MESSAGE_COLUMNS)
            .eq('thread_id', threadId)
            .order('created_at', { ascending: true })
            .limit(MESSAGE_LIMIT);
        if (messageError) {
            console.error('[support/thread] gagal memuat pesan:', messageError.message);
            return NextResponse.json({ error: 'Gagal memuat percakapan.' }, { status: 500 });
        }
        const row = thread as Record<string, unknown>;
        return NextResponse.json({
            thread: {
                id: threadId,
                status: String(row.status ?? 'open'),
                origin: String(row.origin ?? 'chat'),
                lastMessageAt: row.last_message_at ? String(row.last_message_at) : null,
                userUnreadCount: Number(row.user_unread_count ?? 0),
                createdAt: row.created_at ? String(row.created_at) : null,
            },
            messages: ((messages ?? []) as Array<Record<string, unknown>>).map(serializeMessage),
        });
    }
    catch (err) {
        if (isSupabaseUnavailable(err))
            return upstreamUnavailableResponse();
        console.error('[support/thread] unexpected', err);
        return NextResponse.json({ error: 'Gagal memuat percakapan.' }, { status: 500 });
    }
}
function messageIdFrom(body: unknown): string | null {
    const raw = (body as { messageId?: unknown } | null)?.messageId;
    if (typeof raw !== 'string')
        return null;
    const id = raw.trim();
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ? id : null;
}
async function editableUserMessage(service: ReturnType<typeof createServiceClient>, messageId: string, user: { id: string }) {
    const { data: thread } = await service
        .from('support_threads')
        .select('id')
        .eq('profile_id', user.id)
        .maybeSingle();
    if (!thread)
        return null;
    const threadId = String((thread as Record<string, unknown>).id);
    const { data: message, error } = await service
        .from('support_messages')
        .select('id, thread_id, sender_kind, sender_user_id, body, created_at')
        .eq('id', messageId)
        .eq('thread_id', threadId)
        .eq('sender_kind', 'user')
        .eq('sender_user_id', user.id)
        .maybeSingle();
    if (error || !message)
        return null;
    const row = message as Record<string, unknown>;
    const { data: reply } = await service
        .from('support_messages')
        .select('id')
        .eq('thread_id', threadId)
        .neq('sender_kind', 'user')
        .gt('created_at', String(row.created_at))
        .limit(1)
        .maybeSingle();
    if (reply)
        return null;
    return row;
}
async function refreshThreadPreview(service: ReturnType<typeof createServiceClient>, threadId: string, userId: string) {
    const { data: last } = await service
        .from('support_messages')
        .select('body, sender_kind, created_at')
        .eq('thread_id', threadId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
    const row = last as Record<string, unknown> | null;
    await service
        .from('support_threads')
        .update({
            last_message_preview: row ? String(row.body ?? '').slice(0, 140) : null,
            last_sender_kind: row ? String(row.sender_kind ?? 'user') : null,
        })
        .eq('id', threadId)
        .eq('profile_id', userId);
}
export async function PATCH(req: NextRequest) {
    const user = await getUserFromBearer(req.headers.get('authorization'));
    if (!user)
        return NextResponse.json({ error: 'Unauthorized. Silakan login ulang.' }, { status: 401 });
    const body = (await req.json().catch(() => null)) as { message?: unknown } | null;
    const messageId = messageIdFrom(body);
    const message = (typeof body?.message === 'string' ? body.message : '').trim();
    if (!messageId)
        return NextResponse.json({ error: 'Pesan tidak ditemukan.' }, { status: 404 });
    if (message.length === 0)
        return NextResponse.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 });
    if (message.length > SUPPORT_MESSAGE_MAX)
        return NextResponse.json({ error: `Pesan maksimal ${SUPPORT_MESSAGE_MAX} karakter.` }, { status: 400 });
    const ip = clientIpFrom(req.headers);
    if (!allowSupportRequest(`support-edit:${ip}`, IP_LIMIT_PER_HOUR))
        return NextResponse.json({ error: 'Terlalu banyak perubahan dari jaringan ini. Tunggu sebentar.' }, { status: 429 });
    try {
        const service = createServiceClient(REQUEST_TIMEOUT_MS);
        const owned = await editableUserMessage(service, messageId, user);
        if (!owned)
            return NextResponse.json({ error: 'Pesan tidak dapat diubah.' }, { status: 409 });
        const { error } = await service
            .from('support_messages')
            .update({ body: message })
            .eq('id', messageId)
            .eq('thread_id', String(owned.thread_id))
            .eq('sender_kind', 'user')
            .eq('sender_user_id', user.id);
        if (error) {
            console.error('[support/thread] gagal mengubah pesan:', error.message);
            return NextResponse.json({ error: 'Gagal mengubah pesan.' }, { status: 500 });
        }
        await refreshThreadPreview(service, String(owned.thread_id), user.id);
        return NextResponse.json({ message: { ...serializeMessage(owned), body: message } });
    }
    catch (err) {
        if (isSupabaseUnavailable(err))
            return upstreamUnavailableResponse();
        console.error('[support/thread] unexpected edit', err);
        return NextResponse.json({ error: 'Gagal mengubah pesan.' }, { status: 500 });
    }
}
export async function DELETE(req: NextRequest) {
    const user = await getUserFromBearer(req.headers.get('authorization'));
    if (!user)
        return NextResponse.json({ error: 'Unauthorized. Silakan login ulang.' }, { status: 401 });
    const body = (await req.json().catch(() => null)) as unknown;
    const messageId = messageIdFrom(body);
    if (!messageId)
        return NextResponse.json({ error: 'Pesan tidak ditemukan.' }, { status: 404 });
    const ip = clientIpFrom(req.headers);
    if (!allowSupportRequest(`support-edit:${ip}`, IP_LIMIT_PER_HOUR))
        return NextResponse.json({ error: 'Terlalu banyak perubahan dari jaringan ini. Tunggu sebentar.' }, { status: 429 });
    try {
        const service = createServiceClient(REQUEST_TIMEOUT_MS);
        const owned = await editableUserMessage(service, messageId, user);
        if (!owned)
            return NextResponse.json({ error: 'Pesan tidak dapat dihapus.' }, { status: 409 });
        const { error } = await service
            .from('support_messages')
            .delete()
            .eq('id', messageId)
            .eq('thread_id', String(owned.thread_id))
            .eq('sender_kind', 'user')
            .eq('sender_user_id', user.id);
        if (error) {
            console.error('[support/thread] gagal menghapus pesan:', error.message);
            return NextResponse.json({ error: 'Gagal menghapus pesan.' }, { status: 500 });
        }
        await refreshThreadPreview(service, String(owned.thread_id), user.id);
        return NextResponse.json({ ok: true });
    }
    catch (err) {
        if (isSupabaseUnavailable(err))
            return upstreamUnavailableResponse();
        console.error('[support/thread] unexpected delete', err);
        return NextResponse.json({ error: 'Gagal menghapus pesan.' }, { status: 500 });
    }
}
export async function POST(req: NextRequest) {
    try {
        const user = await getUserFromBearer(req.headers.get('authorization'));
        if (!user)
            return NextResponse.json({ error: 'Unauthorized. Silakan login ulang.' }, { status: 401 });
        let body: {
            message?: unknown;
        } | null = null;
        try {
            body = (await req.json()) as {
                message?: unknown;
            } | null;
        }
        catch {
            body = null;
        }
        const message = (typeof body?.message === 'string' ? body.message : '').trim();
        if (message.length === 0) {
            return NextResponse.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 });
        }
        if (message.length > SUPPORT_MESSAGE_MAX) {
            return NextResponse.json({ error: `Pesan maksimal ${SUPPORT_MESSAGE_MAX} karakter.` }, { status: 400 });
        }
        const ip = clientIpFrom(req.headers);
        if (!allowSupportRequest(`support-thread:${ip}`, IP_LIMIT_PER_HOUR)) {
            return NextResponse.json({
                error: 'Terlalu banyak pesan terkirim dari jaringan ini. Tunggu sebentar, lalu coba lagi.',
            }, { status: 429 });
        }
        const service = createServiceClient(REQUEST_TIMEOUT_MS);
        const { data: thread, error: threadError } = await service
            .from('support_threads')
            .select('id, email, status')
            .eq('profile_id', user.id)
            .maybeSingle();
        if (threadError) {
            console.error('[support/thread] gagal membaca percakapan:', threadError.message);
            return NextResponse.json({ error: 'Gagal mengirim pesan.' }, { status: 500 });
        }
        let threadId: string;
        if (thread) {
            threadId = String((thread as Record<string, unknown>).id);
        }
        else {
            const email = (user.email ?? '').trim();
            if (email.length < 3 || email.length > 254) {
                return NextResponse.json({ error: 'Akun ini tidak memiliki email yang valid untuk memulai percakapan.' }, { status: 400 });
            }
            const { data: created, error: createError } = await service
                .from('support_threads')
                .insert({ profile_id: user.id, email, origin: 'chat' })
                .select('id, email, status')
                .maybeSingle();
            if (createError || !created) {
                if (createError)
                    console.error('[support/thread] gagal membuat percakapan:', createError.message);
                return NextResponse.json({ error: 'Gagal memulai percakapan.' }, { status: 500 });
            }
            threadId = String((created as Record<string, unknown>).id);
        }
        const { data: inserted, error: insertError } = await service
            .from('support_messages')
            .insert({
                thread_id: threadId,
                sender_kind: 'user',
                sender_user_id: user.id,
                channel: 'app',
                body: message,
            })
            .select(MESSAGE_COLUMNS)
            .maybeSingle();
        if (insertError || !inserted) {
            if (insertError)
                console.error('[support/thread] gagal menyimpan pesan:', insertError.message);
            return NextResponse.json({ error: 'Gagal mengirim pesan.' }, { status: 500 });
        }
        return NextResponse.json({ message: serializeMessage(inserted as Record<string, unknown>) }, { status: 201 });
    }
    catch (err) {
        if (isSupabaseUnavailable(err))
            return upstreamUnavailableResponse();
        console.error('[support/thread] unexpected', err);
        return NextResponse.json({ error: 'Gagal mengirim pesan.' }, { status: 500 });
    }
}