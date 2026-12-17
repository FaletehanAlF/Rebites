import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function readProjectFile(relativePath: string): string {
    return readFileSync(fileURLToPath(new URL(`../${relativePath}`, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
}
function projectFileExists(relativePath: string): boolean {
    return existsSync(fileURLToPath(new URL(`../${relativePath}`, import.meta.url)));
}

const PAGE = readProjectFile('app/(app)/langganan/page.tsx');
const MEMBERSHIP = readProjectFile('app/components/landing/MembershipSection.tsx');
const PRICING = readProjectFile('app/components/ui/pricing.tsx');
const SWITCH = readProjectFile('app/components/ui/switch.tsx');
const MEDIA_QUERY = readProjectFile('hooks/use-media-query.ts');

test('halaman langganan memakai desain pricing beranimasi dengan data paket yang sama', () => {
    assert.ok(projectFileExists('app/components/ui/pricing.tsx'));
    assert.ok(projectFileExists('app/components/ui/switch.tsx'));
    assert.ok(projectFileExists('hooks/use-media-query.ts'));
    assert.match(PAGE, /from "@\/app\/components\/ui\/pricing"/);
    assert.match(PAGE, /Pricing/);
    assert.match(PAGE, /SUBSCRIPTION_PLANS/);
    assert.match(PAGE, /RequireAuth/);
    assert.match(PAGE, /onYearlyChange/);
    assert.match(SWITCH, /@radix-ui\/react-switch/);
    assert.match(MEDIA_QUERY, /matchMedia/);
});

test('paket langganan di landing memakai desain dan filter bulanan/tahunan yang sama', () => {
    assert.match(MEMBERSHIP, /from '@\/app\/components\/ui\/pricing'/);
    assert.match(MEMBERSHIP, /<Pricing/);
    assert.match(MEMBERSHIP, /headingTag="h2"/);
    assert.match(MEMBERSHIP, /onYearlyChange=\{\(yearly\) => setBilling/);
    assert.match(MEMBERSHIP, /billing=\$\{billing\}/);
    assert.match(MEMBERSHIP, /Paket Langganan untuk Kebutuhan Usahamu\./);
    assert.doesNotMatch(MEMBERSHIP, /radial-gradient/);
    assert.match(MEMBERSHIP, /eyebrow=\{null\}/);
});

test('pemilih siklus tagihan berupa dua tombol segmen yang bisa diklik dan beranimasi', () => {
    assert.match(PRICING, /role="group" aria-label="Pilih siklus tagihan"/);
    assert.match(PRICING, /aria-pressed=\{active\}/);
    assert.match(PRICING, /layoutId="billing-cycle-pill"/);
    assert.match(PRICING, /bg-primary/);
    assert.doesNotMatch(PRICING, /<Switch/);
    assert.doesNotMatch(PRICING, /billing-cycle-switch/);
});

test('tautan pembayaran mengikuti paket dan siklus tagihan yang dipilih', () => {
    assert.match(PAGE, /\/langganan\/pembayaran\?plan=\$\{plan\.slug\}&billing=\$\{billing\}/);
    assert.match(PAGE, /\/auth\/register\/penjual\?plan=\$\{plan\.slug\}&billing=\$\{billing\}/);
    assert.match(PAGE, /onYearlyChange=\{\(yearly\) => setBilling\(yearly \? "yearly" : "monthly"\)\}/);
});

test('pricing menganimasikan harga dan kartu serta merayakan pilihan tahunan', () => {
    assert.match(PRICING, /from "@number-flow\/react"/);
    assert.match(PRICING, /from "framer-motion"/);
    assert.match(PRICING, /whileInView=/);
    assert.match(PRICING, /useReducedMotion/);
    assert.match(PRICING, /import\("canvas-confetti"\)/);
    assert.match(PRICING, /prefersReducedMotion/);
    assert.match(PRICING, /NumberFlow/);
    assert.match(PRICING, /href=\{plan\.href\}/);
});

test('kartu populer sejajar dan berukuran sama dengan kartu di sampingnya', () => {
    assert.doesNotMatch(PRICING, /plan\.isPopular \? -20/);
    assert.doesNotMatch(PRICING, /scale: plan\.isPopular/);
    assert.doesNotMatch(PRICING, /origin-right|origin-left/);
    assert.match(PRICING, /whileInView=\{\{ y: 0, opacity: 1, x: 0, scale: 1 \}\}/);
    assert.match(PRICING, /Populer/);
});

test('kartu pricing membungkus rapi di layar sempit', () => {
    assert.match(PRICING, /flex flex-wrap justify-center/);
    assert.match(PRICING, /sm:w-\[calc\(50%-0\.625rem\)\]/);
    assert.match(PRICING, /lg:w-\[calc\(33\.333%-0\.834rem\)\]/);
});
