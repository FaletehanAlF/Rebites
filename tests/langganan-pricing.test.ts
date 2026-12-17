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
