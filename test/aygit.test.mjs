// Aygıt çerçeveleri (css/aygit.css, astro/Aygit.astro): tür başına çıktı, ölçekleme yasağı, dar ekran, zorlanmış
// renk ve yazdırma kuralları. Görünüş tarayıcıda ölçülür; burada sözleşme sınanır.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { bilesen } from './astro-ciz.mjs';
import { oku } from './renk.mjs';

const css = oku('css/aygit.css').replace(/\/\*[\s\S]*?\*\//g, '');
const ciz = await bilesen(oku('astro/Aygit.astro'), 'Aygit');
const ICERIK = '<img src="ekran.png" alt="Haftalık program" width="560" height="400">';
const cerceve = (ozellikler) => ciz(ozellikler, { default: ICERIK });

/** `@media <kosul> { ... }` bloklarının içi. */
function medya(kosul) {
  const bloklar = [];
  for (let i = css.indexOf(`@media ${kosul} {`); i !== -1; i = css.indexOf(`@media ${kosul} {`, i + 1)) {
    let derinlik = 0;
    for (let j = css.indexOf('{', i); j < css.length; j++) {
      if (css[j] === '{') derinlik++;
      else if (css[j] === '}' && --derinlik === 0) {
        bloklar.push(css.slice(css.indexOf('{', i) + 1, j));
        break;
      }
    }
  }
  assert.ok(bloklar.length > 0, `@media ${kosul} yok`);
  return bloklar.join('\n');
}

test('paket yolları çözülür ve hepsi.css çerçeveleri parçalardan sonra yükler', () => {
  for (const yol of ['@asders/tarz/astro/Aygit.astro', '@asders/tarz/css/aygit.css']) {
    assert.ok(existsSync(fileURLToPath(import.meta.resolve(yol))), yol);
  }
  assert.match(oku('css/hepsi.css'), /@import "\.\/parca\.css";\s*@import "\.\/aygit\.css";/);
});

test('css: üç çerçeve ve sahne sınıfları var; tahta henüz yok', () => {
  for (const sinif of ['as-aygit--ekran', 'as-aygit--telefon', 'as-aygit--kagit', 'as-aygit__govde', 'as-aygit__ic', 'as-sahne']) {
    assert.match(css, new RegExp(`\\.${sinif}(?![\\w-])`), sinif);
  }
  assert.doesNotMatch(css, /as-aygit--tahta/);
});

test('css: içerik ölçeklenmez; taşan `clip` ile kesilir, `hidden` yok (kaydırma kabı olmasın)', () => {
  assert.doesNotMatch(css, /scale\s*\(|(^|[\s;{])(scale|zoom)\s*:/);
  assert.doesNotMatch(css, /overflow(-x|-y)?\s*:\s*hidden/);
  assert.match(css, /\.as-aygit--ekran > \.as-aygit__govde \{\s*overflow: clip;/);
  assert.match(css, /\.as-aygit--uzar \.as-aygit__ic \{\s*max-height: none;\s*overflow: clip;/);
  // Kâğıtta bant gövdenin dışına taşar: orada kesilmez.
  assert.doesNotMatch(css, /\.as-aygit--kagit > \.as-aygit__govde \{[^}]*overflow/);
});

test('css: tek çerçeve dili: ayak ve boyun yok, ekran ve telefon aynı 6 px kasa, 14 px köşe', () => {
  for (const metin of [css, oku('astro/Aygit.astro'), oku('ornek/index.html')]) assert.doesNotMatch(metin, /as-aygit__ayak|--ayakli/);
  assert.match(css, /\.as-aygit \{[^}]*--aygit-kalinlik: 0\.375rem;[^}]*--aygit-kose: var\(--as-kose-lg\);/);
  assert.doesNotMatch(css.slice(css.indexOf('.as-aygit--telefon {'), css.indexOf('.as-aygit--kagit {')), /--aygit-(kalinlik|kose):/);
});

test('css: yeni renk yok, yalnız belirteçler ve sistem renkleri', () => {
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test('css: sahne 82.5rem’den geniş ekranda iki sütun, 24 px aralık, alt kenarlar hizalı', () => {
  const genis = medya('(min-width: 82.5rem)');
  assert.match(genis, /\.as-sahne \{\s*grid-template-columns: minmax\(0, 1fr\) auto;\s*align-items: end;/);
  assert.match(genis, /\.as-sahne > \.as-aygit \{[^}]*grid-template-rows: subgrid;/);
  assert.match(css, /\.as-sahne \{[^}]*grid-template-columns: minmax\(0, 1fr\);[^}]*gap: var\(--as-bosluk-5\);/);
});

test('css: telefon genişliği 260-320 px arasında', () => {
  assert.match(css, /width: clamp\(16\.25rem, var\(--aygit-genislik\), 20rem\);/);
});

test('css: 40rem altında ince kenar, telefon karttır; 20rem’de çerçeve yok', () => {
  const dar = medya('(max-width: 39.99rem)');
  assert.match(dar, /\.as-aygit__hoparlor \{\s*display: none;/);
  assert.match(dar, /\.as-aygit--telefon \.as-aygit__ic \{[^}]*max-height: none;/);
  assert.match(medya('(max-width: 20rem)'), /\.as-aygit > \.as-aygit__govde \{\s*border: 0;/);
});

test('css: zorlanmış renkte sistem rengiyle kenar, gölgesiz; yazdırmada süs basılmaz', () => {
  const zorla = medya('(forced-colors: active)');
  assert.match(zorla, /\.as-aygit > \.as-aygit__govde \{\s*border-color: CanvasText;\s*box-shadow: none;/);
  const baski = medya('print');
  assert.match(baski, /\.as-aygit__hoparlor,\s*\.as-aygit__tutturma,\s*\.as-aygit__baslik \{\s*display: none;/);
  assert.match(baski, /box-shadow: none;/);
});

test('ekran: başlık çubuğu ve içerik, başka süs yok; görselin ölçüsü korunur; odak durağı yok', () => {
  const html = cerceve({ tur: 'ekran', baslik: 'ASDers Çizelge', ad: 'Bilgisayar ekranı' });
  assert.match(html, /^<figure class="as-aygit as-aygit--ekran" aria-label="Bilgisayar ekranı"><div class="as-aygit__govde"><p class="as-aygit__baslik">ASDers Çizelge<\/p><div class="as-aygit__ic">/);
  assert.match(html, /<\/div><\/div><\/figure>$/);
  assert.ok(html.includes(ICERIK));
  assert.doesNotMatch(html, /tabindex|role=|<figcaption|hoparlor|tutturma/);
  assert.doesNotMatch(cerceve({ tur: 'ekran' }), /__baslik|aria-label/);
});

test('telefon: süs hoparlör, klavyeyle odaklanan adlı kaydırma bölgesi; ad bir kez söylenir', () => {
  const html = cerceve({ tur: 'telefon', ad: 'Öğretmenin telefonu' });
  assert.match(html, /^<figure class="as-aygit as-aygit--telefon"><div class="as-aygit__govde"><span class="as-aygit__hoparlor" aria-hidden="true"><\/span>/);
  assert.match(html, /<div class="as-aygit__ic" tabindex="0" role="region" aria-label="Öğretmenin telefonu">/);
  assert.equal(html.match(/aria-label=/g).length, 1);
  assert.doesNotMatch(html, /__ayak|__baslik/);
  assert.match(cerceve({ tur: 'telefon' }), /role="region" aria-label="Telefon ekranı"/);
});

test('telefon, kaydir={false}: içerik kadar uzar, odak durağı yok, ad çerçevede', () => {
  const html = cerceve({ tur: 'telefon', kaydir: false, ad: 'Öğretmenin telefonu' });
  assert.match(html, /^<figure class="as-aygit as-aygit--telefon as-aygit--uzar" aria-label="Öğretmenin telefonu">/);
  assert.doesNotMatch(html, /tabindex|role=/);
  assert.match(css, /\.as-aygit--uzar \.as-aygit__ic \{\s*max-height: none;/);
});

test('kâğıt: tutturma yalnız istenince ve süs; A4 dik ve yatay', () => {
  const duz = cerceve({ tur: 'kagit' });
  assert.match(duz, /^<figure class="as-aygit as-aygit--kagit"><div class="as-aygit__govde"><div class="as-aygit__ic">/);
  assert.doesNotMatch(duz, /tutturma|__ayak|hoparlor|tabindex/);
  assert.match(cerceve({ tur: 'kagit', tutturma: 'bant' }), /<span class="as-aygit__tutturma as-aygit__tutturma--bant" aria-hidden="true"><\/span>/);
  // İğne kaldırıldı: eski çağrı kırılmaz, sessizce düz kâğıt olur; stili de yoktur.
  assert.equal(cerceve({ tur: 'kagit', tutturma: 'igne' }), duz);
  assert.doesNotMatch(css + oku('ornek/index.html'), /igne/);
  assert.match(cerceve({ tur: 'kagit', yatay: true }), /class="as-aygit as-aygit--kagit as-aygit--yatay"/);
  assert.match(css, /aspect-ratio: 210 \/ 297;/);
  assert.match(css, /aspect-ratio: 297 \/ 210;/);
});

test('görünür ad figcaption olur; sınıf eklenir; tanınmayan tür derlemeyi durdurur', () => {
  const html = cerceve({ tur: 'kagit', ad: 'Panodaki kâğıt', adGorunur: true, class: 'sinif-kagidi' });
  assert.match(html, /<figcaption class="as-aygit__ad">Panodaki kâğıt<\/figcaption><\/figure>$/);
  assert.match(html, /^<figure class="as-aygit as-aygit--kagit sinif-kagidi"><div/);
  assert.throws(() => cerceve({ tur: 'tablet' }), /tur/);
});

test('bileşende betik ve satır içi stil yok', () => {
  assert.doesNotMatch(oku('astro/Aygit.astro'), /<script|<style|\sstyle=/);
});
