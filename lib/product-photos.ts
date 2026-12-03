import { supabase } from './supabase';

export async function getProductPhotos(productId: string): Promise<string[]> {
  if (!productId) return [];
  const { data, error } = await supabase
    .from('product_photos')
    .select('image_url')
    .eq('product_id', productId)
    .order('position', { ascending: true });
  if (error || !data) return [];
  return data
    .map((row) => row.image_url)
    .filter((url): url is string => typeof url === 'string' && url.trim().length > 0);
}

export async function replaceProductPhotos(productId: string, urls: string[]): Promise<boolean> {
  if (!productId) return false;
  const { error: hapusError } = await supabase
    .from('product_photos')
    .delete()
    .eq('product_id', productId);
  if (hapusError) {
    console.warn('[product-photos] gagal menghapus foto lama:', hapusError.message);
    return false;
  }
  const baris = urls
    .slice(0, 4)
    .map((image_url, position) => ({ product_id: productId, image_url, position }));
  if (baris.length === 0) return true;
  const { error } = await supabase.from('product_photos').insert(baris);
  if (error) {
    console.warn('[product-photos] gagal menyimpan foto tambahan:', error.message);
    return false;
  }
  return true;
}
