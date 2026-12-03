import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MENU_DESC_MIN,
  MENU_NAME_MIN,
  MENU_PHOTO_MAX,
  isValidImageSize,
  isValidImageType,
  isValidPhotoCount,
  sanitizeMenuText,
  validateMenuInput,
  type MenuValidationInput,
} from '../lib/menu-validation.ts';

const dasar = (): MenuValidationInput => ({
  name: 'Nasi Uduk Komplit',
  description: 'Nasi uduk hangat dengan ayam suwir dan sambal khas rumahan.',
  normalPrice: 30000,
  surplusPrice: 21000,
  stock: 4,
  photos: ['data:image/jpeg;base64,aaa'],
  isDelivery: true,
  isPickup: true,
});

test('input yang lengkap dan wajar diterima', () => {
  assert.equal(validateMenuInput(dasar()), null);
});

test('nama dan deskripsi wajib memenuhi panjang minimum', () => {
  const pendek = dasar();
  pendek.name = 'ab';
  assert.match(validateMenuInput(pendek) ?? '', /Nama menu/);
  const pendekDesk = dasar();
  pendekDesk.description = 'pendek';
  assert.match(validateMenuInput(pendekDesk) ?? '', /Deskripsi/);
  assert.ok('pendek'.length < MENU_DESC_MIN);
  assert.ok('ab'.length < MENU_NAME_MIN);
});

test('foto wajib antara satu sampai empat', () => {
  const kosong = dasar();
  kosong.photos = [];
  assert.match(validateMenuInput(kosong) ?? '', /Foto menu/);
  const banyak = dasar();
  banyak.photos = Array.from({ length: MENU_PHOTO_MAX + 1 }, () => 'data:image/jpeg;base64,aaa');
  assert.match(validateMenuInput(banyak) ?? '', /Foto menu/);
  assert.equal(isValidPhotoCount(['', 'data:image/jpeg;base64,aaa']), true);
  assert.equal(isValidPhotoCount(['', '  ']), false);
});

test('harga dan stok divalidasi, termasuk kasus null yang dibaca sebagai nol', () => {
  const hargaNol = dasar();
  hargaNol.surplusPrice = Number(null);
  assert.equal(hargaNol.surplusPrice, 0);
  assert.match(validateMenuInput(hargaNol) ?? '', /Harga surplus/);
  const hargaTerbalik = dasar();
  hargaTerbalik.surplusPrice = 40000;
  assert.match(validateMenuInput(hargaTerbalik) ?? '', /tidak boleh lebih besar/);
  const stokNol = dasar();
  stokNol.stock = 0;
  assert.match(validateMenuInput(stokNol) ?? '', /Porsi tersedia/);
  const stokDesimal = dasar();
  stokDesimal.stock = 2.5;
  assert.match(validateMenuInput(stokDesimal) ?? '', /bilangan bulat/);
});

test('metode pengambilan minimal satu', () => {
  const tanpaMetode = dasar();
  tanpaMetode.isDelivery = false;
  tanpaMetode.isPickup = false;
  assert.match(validateMenuInput(tanpaMetode) ?? '', /metode pengambilan/);
});

test('sanitasi teks membuang karakter kontrol dan merapikan spasi', () => {
  assert.equal(sanitizeMenuText('  Nasi\tuduk\nkomplit  '), 'Nasi uduk komplit');
  assert.equal(sanitizeMenuText('abc\u0000def'), 'abcdef');
});

test('tipe dan ukuran gambar dibatasi', () => {
  assert.equal(isValidImageType('image/jpeg'), true);
  assert.equal(isValidImageType('image/png'), true);
  assert.equal(isValidImageType('image/webp'), true);
  assert.equal(isValidImageType('image/svg+xml'), false);
  assert.equal(isValidImageType('text/html'), false);
  assert.equal(isValidImageSize(2 * 1024 * 1024), true);
  assert.equal(isValidImageSize(2 * 1024 * 1024 + 1), false);
  assert.equal(isValidImageSize(0), false);
  assert.equal(isValidImageSize(Number.NaN), false);
});
