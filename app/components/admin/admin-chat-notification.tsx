'use client';
import { useEffect } from 'react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
interface SupportMessageInsert {
    thread_id?: string;
    sender_kind?: string;
    body?: string;
}
export function AdminChatNotification({ enabled }: { enabled: boolean }) {
    useEffect(() => {
        if (!enabled)
            return;
        const channel = supabase
            .channel('rebites-admin-chat-toast')
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'support_messages',
            }, (payload) => {
                const row = payload.new as SupportMessageInsert;
                if (row.sender_kind !== 'user')
                    return;
                void (async () => {
                    let nama = 'Pengguna ReBites';
                    if (row.thread_id) {
                        const { data } = await supabase
                            .from('support_threads')
                            .select('email')
                            .eq('id', row.thread_id)
                            .maybeSingle();
                        if (data?.email)
                            nama = String(data.email);
                    }
                    toast({
                        title: 'Pesan baru di Chat',
                        description: `${nama} · ${(row.body ?? 'Pesan baru').slice(0, 80)}`,
                    });
                })();
            })
            .subscribe();
        return () => {
            void supabase.removeChannel(channel);
        };
    }, [enabled]);
    return null;
}
