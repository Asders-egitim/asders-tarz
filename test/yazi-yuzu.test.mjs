// Yazı yüzleri: Türkçe harflerin her biri her aile ve ağırlıkta bir @font-face aralığında karşılanır, Türkçe'ye
// özgü olanlar küçük alt kümeden gelir ve büyük latin-ext dosyası Türkçe sayfada inmez.
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { oku } from './renk.mjs';

const DAR = 'IBM Plex Sans Condensed';
const yuzler = [...(oku('css/temel.css') + oku('css/yazi-condensed.css')).matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, g]) => ({
  aile: /font-family:\s*"([^"]+)"/.exec(g)[1],
  agirlik: /font-weight:\s*([^;]+);/.exec(g)[1],
  dosya: /url\("\.\.\/([^"]+)"\)/.exec(g)[1],
  araliklar: /unicode-range:([^;]+);/
    .exec(g)[1]
    .split(',')
    .map((a) => a.trim().slice(2).split('-').map((x) => parseInt(x, 16)))
    .map(([bas, son = bas]) => [bas, son]),
}));

const karsilayan = (harf, aile, agirlik) =>
  yuzler.filter(
    (y) => y.aile === aile && y.agirlik === agirlik && y.araliklar.some(([b, s]) => harf.codePointAt(0) >= b && harf.codePointAt(0) <= s),
  );

const YUZLER = [['IBM Plex Sans', '100 700'], ...['400', '500', '600'].map((w) => ['IBM Plex Serif', w]), ...['400', '600', '700'].map((w) => [DAR, w])];

for (const [aile, agirlik] of YUZLER) {
  test(`${aile} ${agirlik}: Türkçe harfler karşılanır, latin-ext gerekmez`, () => {
    for (const harf of 'çÇğĞıİöÖşŞüÜâîû₺’“”') {
      const bulunan = karsilayan(harf, aile, agirlik);
      assert.ok(bulunan.length > 0, `${harf} karşılanmıyor`);
      assert.ok(!bulunan.some((y) => y.dosya.includes('latin-ext')), `${harf} latin-ext indiriyor`);
    }
    for (const harf of 'ğĞİşŞ') assert.match(karsilayan(harf, aile, agirlik).at(-1).dosya, /turkce/, harf);
  });
}

test('yazı dosyaları var; Türkçe alt kümeler 8 KB altında; lisans yanında', () => {
  for (const y of yuzler) {
    const yol = new URL(`../${y.dosya}`, import.meta.url);
    assert.ok(existsSync(yol), y.dosya);
    if (y.dosya.includes('turkce')) assert.ok(statSync(yol).size < 8192, y.dosya);
  }
  assert.ok(existsSync(new URL('../yazi/OFL-IBM-Plex.txt', import.meta.url)));
  assert.ok(existsSync(new URL('../yazi/OFL-IBM-Plex-Condensed.txt', import.meta.url)));
});

test('dar kesim ayrı dosyadadır: hepsi.css ve temel.css onu yüklemez, belirteci yanında gelir', () => {
  assert.doesNotMatch(oku('css/hepsi.css') + oku('css/temel.css') + oku('css/parca.css'), /condensed/i);
  assert.equal(yuzler.filter((y) => y.aile === DAR).length, 9);
  assert.match(oku('css/yazi-condensed.css'), /--as-yazi-dar:\s*"IBM Plex Sans Condensed"/);
});
