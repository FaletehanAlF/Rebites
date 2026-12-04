import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCoordinatePairInput, validateCoordinatePairFields, sanitizeAddressSnapshot, } from '../lib/location-validation.ts';

const ALAMAT = {
    receiverName: 'Arga',
    phone: '08123456789',
    province: 'Jawa Barat',
    city: 'Kota Depok',
    district: 'Beji',
    fullAddress: 'Jalan Kemiri Raya nomor 12',
};

function hasilSnapshot(latitude: unknown, longitude: unknown): string | null {
    return sanitizeAddressSnapshot({ ...ALAMAT, latitude, longitude }).error ?? null;
}

test('titik 0,0 ditolak di form alamat dan toko', () => {
    for (const [lat, lng] of [
        [0, 0],
        ['0', '0'],
        ['0.000000', '0.000000'],
    ] as const) {
        const hasil = parseCoordinatePairInput(lat, lng);
        assert.equal(hasil.ok, false);
        if (!hasil.ok)
            assert.match(hasil.error, /0,0/);
    }
});

test('titik 0,0 ditolak di API alamat', () => {
    for (const [lat, lng] of [
        [0, 0],
        ['0', '0'],
    ] as const) {
        const hasil = validateCoordinatePairFields(lat, lng);
        assert.equal(hasil.ok, false);
        if (!hasil.ok)
            assert.match(hasil.error, /0,0/);
    }
});

test('titik 0,0 ditolak saat snapshot alamat pengiriman dibuat', () => {
    for (const [lat, lng] of [
        [0, 0],
        ['0', '0'],
    ] as const) {
        assert.match(hasilSnapshot(lat, lng) ?? '', /0,0/);
    }
});

test('koordinat kosong dan koordinat Depok tetap diterima', () => {
    assert.deepEqual(parseCoordinatePairInput('', ''), { ok: true, latitude: null, longitude: null });
    const form = parseCoordinatePairInput('-6.2', '106.8');
    assert.equal(form.ok, true);
    const api = validateCoordinatePairFields(-6.2, 106.8);
    assert.equal(api.ok, true);
    assert.equal(hasilSnapshot(-6.2, 106.8), null);
    assert.equal(hasilSnapshot(null, null), null);
});
