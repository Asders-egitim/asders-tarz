// kimlik.json uygulamanın 36 rengidir; CSS'teki ilk on ikisi ondan sapamaz.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cekirdek, oku, oran } from './renk.mjs';

const kimlik = JSON.parse(oku('kimlik.json'));

test('36 ayrı renk', () => {
  assert.equal(kimlik.renkler.length, 36);
  assert.equal(new Set(kimlik.renkler).size, 36);
});

test('--as-kimlik-1..12 dosyanın ilk on ikisi', () => {
  const css = Array.from({ length: 12 }, (_, i) => cekirdek.acik[`--as-kimlik-${i + 1}`]);
  assert.deepEqual(css, kimlik.renkler.slice(0, 12));
});

test('üstteki yazı rengi belirteçle aynı', () => {
  assert.equal(cekirdek.acik['--as-renk-ustu'], kimlik.ustu);
});

test('yazı 36 rengin hepsinde >= 7:1', () => {
  const kotu = kimlik.renkler.map((r) => [r, oran(kimlik.ustu, r)]).filter(([, o]) => o < 7);
  assert.deepEqual(kotu, []);
});
