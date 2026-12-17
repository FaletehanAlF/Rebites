import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function baca(path: string): string {
    return readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}

const KOMPONEN = baca('app/components/ui/jelly-radio.tsx');
const CSS = baca('app/globals.css');
const BERANDA = baca('app/components/buyer/home/UrgentDealsSection.tsx');

test('komponen JellyRadio tersedia dan memakai spring framer-motion', () => {
    assert.ok(existsSync(fileURLToPath(new URL('../app/components/ui/jelly-radio.tsx', import.meta.url))));
    assert.match(KOMPONEN, /from 'framer-motion'/);
    assert.match(KOMPONEN, /type: 'spring'/);
    assert.match(KOMPONEN, /motionValue\(/);
    assert.match(KOMPONEN, /animate\(mv\.x/);
    assert.match(KOMPONEN, /useReducedMotion/);
});

test('JellyRadio punya perilaku radio yang bisa dipakai keyboard', () => {
    assert.match(KOMPONEN, /role="radiogroup"/);
    assert.match(KOMPONEN, /role="radio"/);
    assert.match(KOMPONEN, /aria-checked=\{index === at\}/);
    assert.match(KOMPONEN, /tabIndex=\{index === at \? 0 : -1\}/);
    assert.match(KOMPONEN, /ArrowRight/);
    assert.match(KOMPONEN, /ArrowLeft/);
    assert.match(KOMPONEN, /Home/);
    assert.match(KOMPONEN, /End/);
    assert.match(KOMPONEN, /disabled \|\| !!item\.disabled/);
});

test('gaya jelly punya pengganti fokus dan menghormati reduced motion', () => {
    assert.match(CSS, /\.jelly-radio__skin/);
    assert.match(CSS, /prefers-reduced-motion: reduce/);
    assert.match(CSS, /\.jelly-radio__chip:focus-visible \.jelly-radio__skin/);
    const fokus = CSS.indexOf('.jelly-radio__chip:focus-visible .jelly-radio__skin');
    const pengganti = CSS.indexOf('outline: 2px solid', fokus);
    assert.ok(fokus > 0 && pengganti > fokus, 'outline:none harus punya pengganti yang terlihat saat fokus');
});

test('filter rating di beranda memakai dropdown dan menyaring menu', () => {
    assert.match(BERANDA, /from "@\/app\/components\/ui\/select"/);
    assert.match(BERANDA, /RATING_FILTERS/);
    assert.match(BERANDA, /const \[ratingFilter, setRatingFilter\]/);
    assert.match(BERANDA, /\.filter\(\(item\) => \(item\.rating \?\? 0\) >= minimum\)/);
    assert.match(BERANDA, /onValueChange=\{\(next\) => setRatingFilter\(next\)\}/);
    assert.match(BERANDA, /value=\{ratingFilter\}/);
    assert.match(BERANDA, /aria-label="Filter rating menu"/);
    assert.doesNotMatch(BERANDA, /JellyRadio/);
});

test('filter rating mengubah halaman ke satu saat dipilih', () => {
    const efek = BERANDA.match(/useEffect\(\(\) => \{\s*setPage\(1\);\s*\}, \[ratingFilter\]\)/);
    assert.ok(efek, 'useEffect harus mereset halaman ke satu saat ratingFilter berubah');
});
