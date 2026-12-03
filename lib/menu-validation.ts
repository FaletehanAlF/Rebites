export const MENU_NAME_MIN = 3;
export const MENU_NAME_MAX = 80;
export const MENU_DESC_MIN = 10;
export const MENU_DESC_MAX = 500;
export const MENU_PHOTO_MIN = 1;
export const MENU_PHOTO_MAX = 4;
export const MENU_PHOTO_MAX_BYTES = 2 * 1024 * 1024;
export const MENU_PRICE_MAX = 1000000000;
export const MENU_STOCK_MAX = 100000;

export interface MenuValidationInput {
  name: string;
  description: string;
  normalPrice: number;
  surplusPrice: number;
  stock: number;
  photos: string[];
  isDelivery: boolean;
  isPickup: boolean;
}

export function sanitizeMenuText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/[\t\n\r]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isValidImageType(mime: string): boolean {
  return /^image\/(png|jpeg|webp)$/i.test(mime.trim());
}

export function isValidImageSize(bytes: number): boolean {
  return Number.isFinite(bytes) && bytes > 0 && bytes <= MENU_PHOTO_MAX_BYTES;
}

export function isValidPhotoCount(photos: string[]): boolean {
  const filled = photos.filter((item) => typeof item === 'string' && item.trim().length > 0);
  return filled.length >= MENU_PHOTO_MIN && filled.length <= MENU_PHOTO_MAX;
}

export function validateMenuInput(input: MenuValidationInput): string | null {
  const name = sanitizeMenuText(input.name);
  if (name.length < MENU_NAME_MIN || name.length > MENU_NAME_MAX) {
    return `Nama menu harus ${MENU_NAME_MIN} sampai ${MENU_NAME_MAX} karakter.`;
  }
  const description = sanitizeMenuText(input.description);
  if (description.length < MENU_DESC_MIN || description.length > MENU_DESC_MAX) {
    return `Deskripsi harus ${MENU_DESC_MIN} sampai ${MENU_DESC_MAX} karakter.`;
  }
  if (!isValidPhotoCount(input.photos)) {
    return `Foto menu wajib ${MENU_PHOTO_MIN} sampai ${MENU_PHOTO_MAX} gambar.`;
  }
  if (!Number.isFinite(input.normalPrice) || input.normalPrice <= 0 || input.normalPrice > MENU_PRICE_MAX) {
    return 'Harga normal harus berupa angka positif.';
  }
  if (!Number.isFinite(input.surplusPrice) || input.surplusPrice <= 0 || input.surplusPrice > MENU_PRICE_MAX) {
    return 'Harga surplus harus berupa angka positif.';
  }
  if (input.surplusPrice > input.normalPrice) {
    return 'Harga surplus tidak boleh lebih besar dari harga normal.';
  }
  if (!Number.isInteger(input.stock) || input.stock < 1 || input.stock > MENU_STOCK_MAX) {
    return 'Porsi tersedia harus berupa bilangan bulat minimal 1.';
  }
  if (!input.isDelivery && !input.isPickup) {
    return 'Pilih minimal satu metode pengambilan: Diantar atau Ambil Sendiri.';
  }
  return null;
}
