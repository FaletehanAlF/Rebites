'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Headset } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { IconTooltip } from '@/app/components/shared/icon-tooltip';
import { ChatAdminCard } from '@/app/components/pengaturan/chat-admin-card';
import { cn } from '@/lib/utils';

export function ChatAdminDialog({ collapsed }: {
    collapsed: boolean;
}) {
    const [open, setOpen] = useState(false);
    const router = useRouter();
    const handleOpenChange = (next: boolean) => {
        if (next && typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches) {
            router.push('/chat/admin');
            return;
        }
        setOpen(next);
    };
    return (<Dialog open={open} onOpenChange={handleOpenChange}>
      <IconTooltip label="Chat Admin" side="right" enabled={collapsed} className="flex w-full">
        <DialogTrigger asChild>
          <button type="button" className={cn('group flex min-h-[44px] w-full items-center gap-3 rounded-xl text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white', collapsed ? 'justify-center px-0' : 'px-3', 'text-charcoal-900 hover:bg-emerald-50/60 hover:text-emerald-900')}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white shadow-[0_1px_2px_0_rgba(27,77,50,0.06)] text-muted-foreground transition-colors group-hover:text-emerald-800">
              <Headset className="h-[18px] w-[18px]" aria-hidden/>
            </span>
            {!collapsed && <span className="flex-1 truncate text-left">Chat Admin</span>}
          </button>
        </DialogTrigger>
      </IconTooltip>
      <DialogContent className="max-w-[min(42rem,calc(100vw-2rem))] overflow-hidden p-0 sm:max-w-[42rem] [&>section]:max-h-[88dvh] [&>section]:overflow-y-auto">
        <DialogTitle className="sr-only">Chat Admin ReBites</DialogTitle>
        <DialogDescription className="sr-only">
          Kirim pertanyaan atau kendalamu langsung ke tim ReBites.
        </DialogDescription>
        <ChatAdminCard />
      </DialogContent>
    </Dialog>);
}
