'use client';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
const ChatbotWidget = dynamic(() => import('./chatbot-widget'), {
    ssr: false,
    loading: () => null,
});
function jalurChat(pathname: string | null): boolean {
    if (!pathname)
        return false;
    if (pathname === '/chat' || pathname.startsWith('/chat/'))
        return true;
    const bagian = pathname.split('/').filter(Boolean);
    const indeksChat = bagian.indexOf('chat');
    return bagian[0] === 'dashboard' && bagian[1] === 'penjual' && indeksChat > 1;
}
export function ChatbotMount() {
    const pathname = usePathname();
    if (pathname?.startsWith('/auth'))
        return null;
    if (jalurChat(pathname))
        return null;
    return <ChatbotWidget />;
}
