// İleride gelecek ürünler için ayrılmış vurgu adayları. Değerler docs/TASARIM-DILI.md'deki tablodan okunur:
// tablo tek kaynaktır, burada kopyası tutulmaz.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deltaE, oku, oran, temalar, urunler } from './renk.mjs';

const satirlar = [
  ...oku('docs/TASARIM-DILI.md').matchAll(
    /^\| ([^|\n]+?) \| (açık|koyu) \| `(#[0-9a-f]{6})` \| `(#[0-9a-f]{6})` \| `(#[0-9a-f]{6})` \| `(#[0-9a-f]{6})` \|$/gm,
  ),
].map(([, ad, tema, vurgu, koyu, zemin, ustu]) => ({ ad, tema, vurgu, koyu, zemin, ustu }));

const TEMA = { açık: 'acik', koyu: 'koyu' };
const civit = temalar(urunler.find((u) => u.ad === 'derzaman'));

function enAz(baslik, deger, esik, birim) {
  test(`${baslik} >= ${esik}${birim}`, () => {
    assert.ok(deger >= esik, `${baslik} = ${deger.toFixed(2)}${birim}, en az ${esik}${birim} olmalı`);
  });
}

test('tabloda dört aday, her biri iki temada', () => {
  assert.equal(satirlar.length, 8);
  assert.equal(new Set(satirlar.map((s) => `${s.ad} ${s.tema}`)).size, 8);
});

for (const s of satirlar) {
  const d = civit[TEMA[s.tema]];
  const b = `aday ${s.ad}, ${s.tema}`;
  enAz(`${b}: vurgu-ustu / vurgu`, oran(s.ustu, s.vurgu), 7, ':1');
  enAz(`${b}: vurgu-ustu / vurgu-koyu`, oran(s.ustu, s.koyu), 4.5, ':1');
  enAz(`${b}: vurgu / kagit`, oran(s.vurgu, d['--as-kagit']), 4.5, ':1');
  enAz(`${b}: vurgu / arac`, oran(s.vurgu, d['--as-arac']), 4.5, ':1');
  enAz(`${b}: metin / vurgu-zemin`, oran(d['--as-metin'], s.zemin), 7, ':1');
  for (const ad of ['olur', 'uyari', 'engel']) enAz(`${b}: ΔE ${ad}`, deltaE(s.vurgu, d[`--as-${ad}`]), 25, '');
  enAz(`${b}: ΔE çivit`, deltaE(s.vurgu, d['--as-vurgu']), 25, '');
}

for (const [i, a] of satirlar.entries()) {
  for (const b of satirlar.slice(i + 1)) {
    if (a.tema === b.tema) enAz(`aday ${a.ad} ile ${b.ad}, ${a.tema}: ΔE`, deltaE(a.vurgu, b.vurgu), 25, '');
  }
}
