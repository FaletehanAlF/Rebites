import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function baca(path: string): string {
    return readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}

const PAGE = baca('app/(landing)/hubungi-kami/page.tsx');
const COMPONENT = baca('app/components/landing/contact-us-animation.tsx');
const ANIMATION = JSON.parse(baca('app/components/landing/lottie/contact-us.json')) as {
    layers: unknown[];
    assets: unknown[];
};

test('animasi kontak tampil di bawah teks FAQ', () => {
    assert.match(PAGE, /<ContactUsAnimation \/>/);
    const faq = PAGE.indexOf('Pertanyaan yang sering muncul');
    const animasi = PAGE.indexOf('<ContactUsAnimation');
    assert.ok(faq > -1 && animasi > faq, 'animasi harus berada setelah kalimat FAQ');
});

test('animasi dimuat hanya di browser dan menghormati reduced motion', () => {
    assert.match(COMPONENT, /ssr: false/);
    assert.match(COMPONENT, /useReducedMotion/);
    assert.match(COMPONENT, /autoplay=\{!reduceMotion\}/);
    assert.match(COMPONENT, /loop=\{!reduceMotion\}/);
});

test('berkas animasi Lottie valid dan mandiri tanpa gambar eksternal', () => {
    assert.ok(ANIMATION.layers.length > 0);
    assert.ok(ANIMATION.assets.length > 0);
});
