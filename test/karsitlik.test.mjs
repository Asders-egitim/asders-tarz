// Belirteçlerin karşıtlık ölçümü. Değer değişince bu test yeniden ölçer; tutmuyorsa değer yanlıştır.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cekirdek, oku, oran, temalar, urunler } from './renk.mjs';

function olc(baslik, degerler, on, arka, esik) {
  test(`${baslik}: ${on} / ${arka} >= ${esik}:1`, () => {
    const o = oran(degerler[`--as-${on}`], degerler[`--as-${arka}`]);
    assert.ok(o >= esik, `${baslik}: ${on} / ${arka} = ${o.toFixed(2)}:1, en az ${esik}:1 olmalı`);
  });
}

/*
 * Metin ve zemin çiftleri tablosu: [ön, zeminler, eşik]. Açık ve koyu aynı tabloyla ölçülür.
 * Eşikler (docs/TASARIM-DILI.md): yazı 7:1; vurgu dolgusu ve bağlantı 4,5:1; kenar, veri başlığı çizgisi ve odak
 * halkası 3:1. İnce süs çizgileri (--as-cizgi, --as-cizgi-ince) ölçülmez.
 */
const NOTR = [
  ['metin', ['kagit', 'kagit-gomuk', 'arac', 'arac-2', 'masa'], 7],
  // Soluk yazı masa üstünde KULLANILMAZ (7:1'i tutmaz); bu yüzden masa burada ölçülmez.
  ['soluk', ['kagit', 'kagit-gomuk', 'arac', 'arac-2'], 7],
  // Hata sözü (`.as-hata`) kâğıtta ve araç zemininde yazılır.
  ['engel-murekkep', ['kagit', 'arac', 'engel-zemin'], 7],
  ['olur-murekkep', ['olur-zemin'], 7],
  ['uyari-murekkep', ['uyari-zemin'], 7],
  // Kontrol kenarı (WCAG 1.4.11), her zeminde; tablo başlığının çizgisi; hatalı girdinin kenarı.
  ['kenar', ['kagit', 'kagit-gomuk', 'arac', 'arac-2', 'masa'], 3],
  ['cizgi-koyu', ['kagit'], 3],
  ['engel', ['kagit'], 3],
  // Basılı satır ve seçenek (--as-cizgi-ince zemin); alt bilgide seçili tema (mürekkep zemin, kâğıt yazı).
  ['metin', ['cizgi-ince'], 7],
  ['kagit', ['metin'], 7],
];
/** Vurgu dörtlüsü: her ürün dosyasında ayrıca ölçülür (düğme zemini ve bağlantı rengi olarak ayrı ayrı). */
const VURGULU = [
  ['vurgu-ustu', ['vurgu', 'vurgu-koyu'], 4.5], // birincil düğme, adım numarası
  ['vurgu', ['kagit', 'kagit-gomuk', 'arac', 'arac-2'], 4.5], // bağlantı, ürün adı
  ['vurgu', ['masa'], 3], // odak halkası
  ['vurgu-koyu', ['kagit', 'arac'], 7], // araç zeminindeki ve gidilmiş bağlantı
  ['metin', ['vurgu-zemin'], 7], // not, rozet, üstüne gelinen düğme
];

const nitr = temalar({ acik: {}, koyu: {} });
for (const tema of ['acik', 'koyu']) {
  const d = nitr[tema];
  for (const [on, zeminler, esik] of NOTR) for (const z of zeminler) olc(tema, d, on, z, esik);
  for (let i = 1; i <= 12; i++) olc(tema, d, 'renk-ustu', `kimlik-${i}`, 7);
}
// Koyu görünümde çerçevenin dış çizgisi: ekran ve telefon zeminle karışmasın.
for (const z of ['masa', 'arac', 'kagit']) olc('koyu', nitr.koyu, 'cerceve-cizgi', z, 3);

for (const urun of urunler) {
  const t = temalar(urun);
  for (const tema of ['acik', 'koyu']) {
    for (const [on, zeminler, esik] of VURGULU) for (const z of zeminler) olc(`${urun.ad}, ${tema}`, t[tema], on, z, esik);
  }
  // Kâğıt çerçevesinin içi (koyu görünümde): yumuşatılmış beyazda da aynı ölçüler.
  const k = `${urun.ad}, koyudaki kâğıt`;
  for (const [on, zeminler, esik] of [...NOTR, ...VURGULU]) {
    for (const z of zeminler) if (z !== 'masa') olc(k, t.kagit, on, z, esik);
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
    assert.deepEqual(urun.kagit, {}, `${urun.ad}: kâğıt adasını yumuşatan yalnız belirtec.css`);
  }
});

// Üstüne gelinen ASDers düğmesi gözle ayrılır (0.4.0'da mürekkep ile siyah 1,20:1 idi); iki görünümde de.
for (const urun of urunler.filter((u) => u.ad === 'asders')) {
  for (const tema of ['acik', 'koyu']) {
    test(`asders, ${tema}: düğmenin üstünde hâli durağandan en az 1,5:1 ayrılır`, () => {
      const d = temalar(urun)[tema];
      assert.ok(oran(d['--as-vurgu'], d['--as-vurgu-koyu']) >= 1.5);
      assert.ok(oran(temalar({ acik: {}, koyu: {} })[tema]['--as-vurgu'], temalar({ acik: {}, koyu: {} })[tema]['--as-vurgu-koyu']) >= 1.5);
    });
  }
}

// Koyu görünümde kart kenarı (--as-cizgi) zeminde erimez: kâğıt, araç ve masa bandında en az 1,6:1.
for (const z of ['kagit', 'arac', 'masa']) {
  test(`koyu: kart kenarı ${z} zemininde en az 1,6:1`, () => {
    const d = temalar({ acik: {}, koyu: {} }).koyu;
    assert.ok(oran(d['--as-cizgi'], d[`--as-${z}`]) >= 1.6);
  });
}

test('geçiş süresi belirteci 100-200 ms; hareketi azaltta sıfır', () => {
  const css = oku('css/belirtec.css');
  const sure = Number.parseInt(cekirdek.acik['--as-sure-hizli'], 10);
  assert.ok(sure >= 100 && sure <= 200, `${sure} ms`);
  assert.ok(Number.parseInt(cekirdek.acik['--as-sure'], 10) <= 200);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*:root \{\s*--as-sure-hizli: 0ms;\s*--as-sure: 0ms;/);
});
