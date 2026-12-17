import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient, getUserFromBearer, isSupabaseUnavailable, upstreamUnavailableResponse, } from '@/lib/server/supabase';
export const runtime = 'nodejs';
const MAX_BODY = 2000;
const MESSAGE_LIMIT = 200;
async function resolveSide(service: ReturnType<typeof createServiceClient>, threadId: string, userId: string) {
    const { data: thread } = await service
        .from('store_chat_threads')
        .select('id, umkm_id, buyer_id, hidden_at, umkm:umkm_profiles(id, business_name, slug, logo_url)')
        .eq('id', threadId)
        .maybeSingle();
    if (!thread)
        return null;
    const { data: umkm } = await service
        .from('umkm_profiles')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();
    const isSeller = Boolean(umkm?.id) && umkm?.id === thread.umkm_id;
    const isBuyer = String(thread.buyer_id) === userId;
    if (!isSeller && !isBuyer)
        return null;
    return { thread: thread as Record<string, unknown>, isSeller };
}
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getUserFromBearer(req.headers.get('authorization'));
        if (!user)
            return NextResponse.json({ error: 'Silakan login ulang.' }, { status: 401 });
        const threadId = (params.id ?? '').trim();
        if (!threadId)
            return NextResponse.json({ error: 'Percakapan tidak ditemukan.' }, { status: 404 });
        const service = createServiceClient();
        const side = await resolveSide(service, threadId, user.id);
        if (!side)
            return NextResponse.json({ error: 'Anda bukan peserta percakapan ini.' }, { status: 403 });
        const column = side.isSeller ? 'seller_unread_count' : 'buyer_unread_count';
        await service.from('store_chat_threads').update({ [column]: 0 }).eq('id', threadId);
        await service
            .from('store_chat_messages')
            .update({ read_by_other_at: new Date().toISOString() })
            .eq('thread_id', threadId)
            .is('read_by_other_at', null)
            .neq('sender_user_id', user.id);
        const { data, error } = await service
            .from('store_chat_messages')
            .select('id, sender_kind, sender_user_id, body, created_at, read_by_other_at')
            .eq('thread_id', threadId)
            .order('created_at', { ascending: true })
            .limit(MESSAGE_LIMIT);
        if (error) {
            console.error('[store-chat/thread] gagal memuat pesan:', error.message);
            return NextResponse.json({ error: 'Gagal memuat pesan.' }, { status: 500 });
        }
        const shop = (side.thread.umkm ?? {}) as Record<string, unknown>;
        return NextResponse.json({
            isSeller: side.isSeller,
            shop: {
                id: String(side.thread.umkm_id),
                name: String(shop.business_name ?? 'Toko ReBites'),
                slug: shop.slug ? String(shop.slug) : null,
                logo: shop.logo_url ? String(shop.logo_url) : null,
            },
            messages: ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
                id: String(row.id),
                senderKind: String(row.sender_kind),
                body: String(row.body ?? ''),
                createdAt: row.created_at ? String(row.created_at) : null,
                isMine: String(row.sender_user_id) === user.id,
                readByOtherAt: row.read_by_other_at ? String(row.read_by_other_at) : null,
            })),
        });
    }
    catch (err) {
        if (isSupabaseUnavailable(err))
            return upstreamUnavailableResponse();
        console.error('[store-chat/thread] unexpected', err);
        return NextResponse.json({ error: 'Gagal memuat pesan.' }, { status: 500 });
    }
}
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getUserFromBearer(req.headers.get('authorization'));
        if (!user)
            return NextResponse.json({ error: 'Silakan login ulang.' }, { status: 401 });
        const threadId = (params.id ?? '').trim();
        const payload = await req.json().catch(() => ({})) as { message?: unknown };
        const message = typeof payload.message === 'string' ? payload.message.trim() : '';
        if (!threadId)
            return NextResponse.json({ error: 'Percakapan tidak ditemukan.' }, { status: 404 });
        if (!message || message.length > MAX_BODY)
            return NextResponse.json({ error: `Pesan wajib diisi, maksimal ${MAX_BODY} karakter.` }, { status: 400 });
        const service = createServiceClient();
        const side = await resolveSide(service, threadId, user.id);
        if (!side)
            return NextResponse.json({ error: 'Anda bukan peserta percakapan ini.' }, { status: 403 });
        const senderKind = side.isSeller ? 'seller' : 'buyer';
        const { data, error } = await service
            .from('store_chat_messages')
            .insert({ thread_id: threadId, sender_kind: senderKind, sender_user_id: user.id, body: message })
            .select('id, sender_kind, body, created_at, read_by_other_at')
            .maybeSingle();
        if (error) {
            console.error('[store-chat/thread] gagal mengirim:', error.message);
            return NextResponse.json({ error: 'Gagal mengirim pesan.' }, { status: 500 });
        }
        return NextResponse.json({
            message: {
                id: String(data?.id ?? ''),
                senderKind,
                body: message,
                createdAt: data?.created_at ? String(data.created_at) : new Date().toISOString(),
                isMine: true,
                readByOtherAt: null,
            },
        });
    }
    catch (err) {
        if (isSupabaseUnavailable(err))
            return upstreamUnavailableResponse();
        console.error('[store-chat/thread] unexpected', err);
        return NextResponse.json({ error: 'Gagal mengirim pesan.' }, { status: 500 });
    }
}
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getUserFromBearer(req.headers.get('authorization'));
        if (!user)
            return NextResponse.json({ error: 'Silakan login ulang.' }, { status: 401 });
        const threadId = (params.id ?? '').trim();
        if (!threadId)
            return NextResponse.json({ error: 'Percakapan tidak ditemukan.' }, { status: 404 });
        const service = createServiceClient();
        const side = await resolveSide(service, threadId, user.id);
        if (!side)
            return NextResponse.json({ error: 'Anda bukan peserta percakapan ini.' }, { status: 403 });
        const { error: messagesError } = await service
            .from('store_chat_messages')
            .delete()
            .eq('thread_id', threadId);
        if (messagesError) {
            console.error('[store-chat/thread] gagal menghapus pesan:', messagesError.message);
            return NextResponse.json({ error: 'Gagal membersihkan obrolan.' }, { status: 500 });
        }
        // Kontak tetap ada: hanya isi obrolan yang dibersihkan.
        const { error } = await service
            .from('store_chat_threads')
            .update({
                last_message_preview: null,
                last_sender_kind: null,
                buyer_unread_count: 0,
                seller_unread_count: 0,
                updated_at: new Date().toISOString(),
            })
            .eq('id', threadId);
        if (error) {
            console.error('[store-chat/thread] gagal menyembunyikan:', error.message);
            return NextResponse.json({ error: 'Gagal membersihkan obrolan.' }, { status: 500 });
        }
        return NextResponse.json({ ok: true });
    }
    catch (err) {
        if (isSupabaseUnavailable(err))
            return upstreamUnavailableResponse();
        console.error('[store-chat/thread] unexpected', err);
        return NextResponse.json({ error: 'Gagal membersihkan obrolan.' }, { status: 500 });
    }
}
