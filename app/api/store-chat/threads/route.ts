import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient, getUserFromBearer, isSupabaseUnavailable, upstreamUnavailableResponse, } from '@/lib/server/supabase';
export const runtime = 'nodejs';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function clean(text: unknown): string {
    return typeof text === 'string' ? text.trim().slice(0, 160) : '';
}
export async function GET(req: NextRequest) {
    try {
        const user = await getUserFromBearer(req.headers.get('authorization'));
        if (!user)
            return NextResponse.json({ error: 'Silakan login ulang.' }, { status: 401 });
        const service = createServiceClient();
        const { data: umkm } = await service
            .from('umkm_profiles')
            .select('id')
            .eq('user_id', user.id)
            .maybeSingle();
        const mode = req.nextUrl.searchParams.get('mode') === 'seller' ? 'seller' : 'buyer';
        const sellerMode = mode === 'seller';
        let query = service
            .from('store_chat_threads')
            .select('id, umkm_id, buyer_id, last_message_at, last_message_preview, last_sender_kind, buyer_unread_count, seller_unread_count, umkm:umkm_profiles(id, business_name, slug, logo_url)')
            .is('hidden_at', null);
        if (sellerMode) {
            query = umkm?.id ? query.eq('umkm_id', umkm.id) : query.eq('umkm_id', '00000000-0000-0000-0000-000000000000');
        }
        else {
            query = query.eq('buyer_id', user.id);
        }
        const { data, error } = await query
            .order('last_message_at', { ascending: false })
            .limit(50);
        if (error) {
            console.error('[store-chat/threads] gagal memuat:', error.message);
            return NextResponse.json({ error: 'Gagal memuat percakapan.' }, { status: 500 });
        }
        const { data: buyerRows } = await service
            .from('store_chat_threads')
            .select('buyer_unread_count')
            .eq('buyer_id', user.id)
            .is('hidden_at', null);
        const buyerTotal = (buyerRows ?? []).reduce((sum, row) => sum + Number(row.buyer_unread_count ?? 0), 0);
        let sellerTotal = 0;
        if (umkm?.id) {
            const { data: sellerRows } = await service
                .from('store_chat_threads')
                .select('seller_unread_count')
                .eq('umkm_id', umkm.id)
                .is('hidden_at', null);
            sellerTotal = (sellerRows ?? []).reduce((sum, row) => sum + Number(row.seller_unread_count ?? 0), 0);
        }
        const totals = { buyer: buyerTotal, seller: sellerTotal };
        const threads = ((data ?? []) as Array<Record<string, unknown>>).map((row) => {
            const shop = (row.umkm ?? {}) as Record<string, unknown>;
            return {
                id: String(row.id),
                umkmId: String(row.umkm_id),
                buyerId: String(row.buyer_id),
                shopName: String(shop.business_name ?? 'Toko ReBites'),
                shopSlug: shop.slug ? String(shop.slug) : null,
                shopLogo: shop.logo_url ? String(shop.logo_url) : null,
                lastMessageAt: row.last_message_at ? String(row.last_message_at) : null,
                lastMessagePreview: String(row.last_message_preview ?? ''),
                lastSenderKind: row.last_sender_kind ? String(row.last_sender_kind) : null,
                unread: sellerMode
                    ? Number(row.seller_unread_count ?? 0)
                    : Number(row.buyer_unread_count ?? 0),
            };
        });
        return NextResponse.json({ threads, isSeller: sellerMode, totals });
    }
    catch (err) {
        if (isSupabaseUnavailable(err))
            return upstreamUnavailableResponse();
        console.error('[store-chat/threads] unexpected', err);
        return NextResponse.json({ error: 'Gagal memuat percakapan.' }, { status: 500 });
    }
}
export async function POST(req: NextRequest) {
    try {
        const user = await getUserFromBearer(req.headers.get('authorization'));
        if (!user)
            return NextResponse.json({ error: 'Silakan login ulang.' }, { status: 401 });
        const payload = await req.json().catch(() => ({})) as { store?: unknown };
        const store = clean(payload.store);
        if (!store)
            return NextResponse.json({ error: 'Toko tidak ditentukan.' }, { status: 400 });
        const service = createServiceClient();
        const column = UUID_RE.test(store) ? 'id' : 'slug';
        const { data: umkm, error: umkmError } = await service
            .from('umkm_profiles')
            .select('id, business_name, slug, logo_url')
            .eq(column, store)
            .maybeSingle();
        if (umkmError) {
            console.error('[store-chat/threads] gagal mencari toko:', umkmError.message);
            return NextResponse.json({ error: 'Gagal memuat toko.' }, { status: 500 });
        }
        if (!umkm)
            return NextResponse.json({ error: 'Toko tidak ditemukan.' }, { status: 404 });
        const { data: existing } = await service
            .from('store_chat_threads')
            .select('id')
            .eq('umkm_id', umkm.id)
            .eq('buyer_id', user.id)
            .maybeSingle();
        if (existing?.id)
            return NextResponse.json({ threadId: String(existing.id) });
        const { data: created, error: createError } = await service
            .from('store_chat_threads')
            .insert({ umkm_id: umkm.id, buyer_id: user.id })
            .select('id')
            .maybeSingle();
        if (createError && createError.code !== '23505') {
            console.error('[store-chat/threads] gagal membuat percakapan:', createError.message);
            return NextResponse.json({ error: 'Gagal membuka percakapan.' }, { status: 500 });
        }
        const threadId = created?.id
            ? String(created.id)
            : (await service
                .from('store_chat_threads')
                .select('id')
                .eq('umkm_id', umkm.id)
                .eq('buyer_id', user.id)
                .maybeSingle()).data?.id;
        if (!threadId)
            return NextResponse.json({ error: 'Gagal membuka percakapan.' }, { status: 500 });
        return NextResponse.json({ threadId: String(threadId) });
    }
    catch (err) {
        if (isSupabaseUnavailable(err))
            return upstreamUnavailableResponse();
        console.error('[store-chat/threads] unexpected', err);
        return NextResponse.json({ error: 'Gagal membuka percakapan.' }, { status: 500 });
    }
}
