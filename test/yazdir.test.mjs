// Yazdırma: düğme basılmaz, kart ve satır bölünmez, başlık metninden kopmaz; tembel görseller önceden istenir.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { oku } from './renk.mjs';
import { Oge, yay } from './sahte-dom.mjs';

const css = oku('css/parca.css');
const baski = css.slice(css.indexOf('@media print'));

test('sözleşme (CSS): düğmeler basılmaz; figür, kart ve satır bölünmez; başlık sonrasından kopmaz', () => {
  assert.match(baski, /\.as-dugme,\s*\.as-dugmeler,[^{}]*\{\s*display:\s*none;/);
  assert.match(baski, /figure,\s*\.as-kagit,\s*tr \{\s*break-inside: avoid;/);
  assert.match(baski, /h1,\s*h2,\s*h3,\s*h4 \{\s*break-after: avoid;/);
  assert.match(baski, /select\.as-girdi \{\s*appearance: auto;/);
  assert.match(baski, /\.as-formkabugu \.cf-turnstile \{\s*display: none;/);
});

test('betik: beforeprint tembel görselleri hemen yüklenecek yapar; alt bilgi onu yükler', async () => {
  const gorseller = [new Oge({ loading: 'lazy' }), new Oge({ loading: 'lazy' })];
  const pencere = new EventTarget();
  globalThis.document = { querySelectorAll: (s) => (assert.equal(s, 'img[loading="lazy"]'), gorseller) };
  globalThis.addEventListener = pencere.addEventListener.bind(pencere);
  await import('../js/yazdir.js');
  assert.deepEqual(gorseller.map((g) => g.loading), ['lazy', 'lazy']);
  yay(pencere, 'beforeprint');
  assert.deepEqual(gorseller.map((g) => g.loading), ['eager', 'eager']);
  assert.match(oku('astro/AltBilgi.astro'), /<script>\s*import "\.\.\/js\/yazdir\.js";\s*<\/script>/);
});
