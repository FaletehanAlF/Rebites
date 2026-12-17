import type { Metadata } from 'next';
import { RequireAuth } from '@/app/components/auth/require-auth';
import { ChatAdminPageView } from '@/app/components/chat/chat-admin-page-view';

export const metadata: Metadata = {
  title: 'Chat Admin ReBites | ReBites',
  description: 'Kirim pertanyaan atau kendala akun langsung ke tim ReBites.',
};

export default function ChatAdminPage() {
  return (<RequireAuth>
      <ChatAdminPageView />
    </RequireAuth>);
}
