// Belirteçlerin karşıtlık ölçümü. Değer değişince bu test yeniden ölçer; tutmuyorsa değer yanlıştır.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cekirdek, oran, temalar, urunler } from './renk.mjs';

function olc(baslik, degerler, on, arka, esik) {
  test(`${baslik}: ${on} / ${arka} >= ${esik}:1`, () => {
    const o = oran(degerler[`--as-${on}`], degerler[`--as-${arka}`]);
    assert.ok(o >= esik, `${baslik}: ${on} / ${arka} = ${o.toFixed(2)}:1, en az ${esik}:1 olmalı`);
  });
}

// Ürüne bağlı olmayan çiftler: çekirdek belirteçler, iki temada.
const nitr = temalar({ acik: {}, koyu: {} });
for (const [tema, d] of Object.entries(nitr)) {
  for (const z of ['kagit', 'kagit-gomuk', 'arac', 'arac-2', 'masa-acik', 'masa']) olc(tema, d, 'metin', z, 7);
  // Soluk yazı masa üstünde KULLANILMAZ (7:1'i tutmaz); bu yüzden masa burada ölçülmez.
  for (const z of ['kagit', 'kagit-gomuk', 'arac', 'arac-2']) olc(tema, d, 'soluk', z, 7);
  // Kontrol kenarı, WCAG 1.4.11.
  for (const z of ['kagit', 'arac', 'masa']) olc(tema, d, 'kenar', z, 3);
  for (const durum of ['olur', 'uyari', 'engel']) olc(tema, d, `${durum}-murekkep`, `${durum}-zemin`, 7);
  for (let i = 1; i <= 12; i++) olc(tema, d, 'renk-ustu', `kimlik-${i}`, 7);
}

// Vurgu dörtlüsü: her ürün dosyası, iki temada.
for (const urun of urunler) {
  for (const [tema, d] of Object.entries(temalar(urun))) {
    const b = `${urun.ad}, ${tema}`;
    olc(b, d, 'vurgu-ustu', 'vurgu', 4.5);
    olc(b, d, 'vurgu-ustu', 'vurgu-koyu', 4.5);
    olc(b, d, 'vurgu', 'kagit', 4.5);
    olc(b, d, 'vurgu', 'arac', 4.5);
    olc(b, d, 'metin', 'vurgu-zemin', 7);
  }
}

test('koyu temada tanımlı her belirteç açık temada da var', () => {
  for (const kaynak of [{ ad: 'belirtec', ...cekirdek }, ...urunler]) {
    const eksik = Object.keys(kaynak.koyu).filter((ad) => !(ad in kaynak.acik));
    assert.deepEqual(eksik, [], `${kaynak.ad}: açık temada olmayan ad: ${eksik.join(', ')}`);
  }
});

test('ürün dosyaları yalnız vurgu dörtlüsünü yazar', () => {
  const dortlu = ['--as-vurgu', '--as-vurgu-koyu', '--as-vurgu-ustu', '--as-vurgu-zemin'];
  for (const urun of urunler) {
    for (const tema of ['acik', 'koyu']) assert.deepEqual(Object.keys(urun[tema]).sort(), dortlu, `${urun.ad}, ${tema}`);
  }
});
