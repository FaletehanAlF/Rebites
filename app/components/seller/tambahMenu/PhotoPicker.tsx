'use client';
import { Camera, Trash2 } from 'lucide-react';
import { MENU_PHOTO_MAX, isValidImageSize, isValidImageType } from '@/lib/menu-validation';
import { cn } from '@/lib/utils';
import { SmartImage } from '@/app/components/shared/SmartImage';
interface PhotoPickerProps {
    value: string[];
    onChange: (value: string[]) => void;
    onError?: (message: string) => void;
}
export function PhotoPicker({ value, onChange, onError }: PhotoPickerProps) {
    const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? []);
        event.target.value = '';
        if (files.length === 0) return;
        const sisa = MENU_PHOTO_MAX - value.length;
        if (sisa <= 0) {
            onError?.(`Maksimal ${MENU_PHOTO_MAX} foto menu.`);
            return;
        }
        const dipilih = files.slice(0, sisa);
        for (const file of dipilih) {
            if (!isValidImageType(file.type)) {
                onError?.('Foto harus berformat PNG, JPG, atau WebP.');
                return;
            }
            if (!isValidImageSize(file.size)) {
                onError?.('Ukuran setiap foto maksimal 2MB.');
                return;
            }
        }
        let selesai = 0;
        for (const file of dipilih) {
            const reader = new FileReader();
            reader.onload = () => {
                onChange([...value, reader.result as string]);
                selesai += 1;
                if (selesai === dipilih.length) onError?.('');
            };
            reader.readAsDataURL(file);
        }
    };
    const hapus = (index: number) => onChange(value.filter((_, i) => i !== index));
    return (<div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {value.map((foto, index) => (
          <div key={index} className="relative aspect-square overflow-hidden rounded-xl border border-border">
            <SmartImage src={foto} alt={`Foto menu ${index + 1}`} />
            <button type="button" onClick={() => hapus(index)} aria-label={`Hapus foto ${index + 1}`} className={cn('absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-muted-foreground shadow-sm transition-colors hover:text-destructive', 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary')}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
            </button>
            {index === 0 && (<span className="absolute bottom-1.5 left-1.5 rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-white">Utama</span>)}
          </div>
        ))}
        {value.length < MENU_PHOTO_MAX && (
          <label htmlFor="menu-photo-input" className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border bg-secondary text-center transition-colors hover:border-primary/30 hover:bg-muted/40">
            <Camera className="h-5 w-5 text-primary" aria-hidden />
            <span className="text-[11px] font-semibold text-foreground">Tambah Foto</span>
            <span className="text-[9px] text-muted-foreground">{value.length}/{MENU_PHOTO_MAX}</span>
          </label>
        )}
      </div>
      <input id="menu-photo-input" type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" onChange={handleFiles} />
    </div>);
}
