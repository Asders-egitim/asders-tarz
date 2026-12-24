// Yazdırma: düğme basılmaz, kart ve satır bölünmez, başlık metninden kopmaz; tembel görseller önceden istenir.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bilesen } from './astro-ciz.mjs';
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

test('betik: beforeprint görselleri, kapalı <details> ve kapalı bölümleri açar; afterprint eski hâline döndürür', async () => {
  const gorseller = [new Oge({ loading: 'lazy' }), new Oge({ loading: 'lazy' })];
  const kapali = new Oge({ open: false });
  const adli = new Oge({ open: false });
  adli.setAttribute('name', 'grup');
  const bolum = new Oge();
  bolum.setAttribute('hidden', 'until-found');
  const html = new Oge();
  const pencere = new EventTarget();
  const bulunan = {
    'img[loading="lazy"]': () => gorseller,
    'details:not([open])': () => [kapali, adli].filter((d) => !d.open),
    '[hidden="until-found"]': () => (bolum.getAttribute('hidden') === 'until-found' ? [bolum] : []),
  };
  globalThis.document = { documentElement: html, querySelectorAll: (s) => bulunan[s]() };
  globalThis.addEventListener = pencere.addEventListener.bind(pencere);
  await import('../js/yazdir.js');
  assert.deepEqual(gorseller.map((g) => g.loading), ['lazy', 'lazy']);
  for (const kez of [1, 2]) {
    yay(pencere, 'beforeprint');
    yay(pencere, 'beforeprint'); // iki kez gelse de eski hâl unutulmaz
    assert.deepEqual(gorseller.map((g) => g.loading), ['eager', 'eager'], `${kez}`);
    assert.deepEqual([kapali.open, adli.open, adli.getAttribute('name'), bolum.getAttribute('hidden'), html.hasAttribute('data-yazdiriliyor')], [true, true, null, null, true], `${kez}`);
    yay(pencere, 'afterprint');
    assert.deepEqual([kapali.open, adli.open, adli.getAttribute('name'), bolum.getAttribute('hidden'), html.hasAttribute('data-yazdiriliyor')], [false, false, 'grup', 'until-found', false], `${kez}`);
  }
  assert.match(oku('astro/AltBilgi.astro'), /<script>\s*import "\.\.\/js\/yazdir\.js";\s*<\/script>/);
});

test('alt bilgi `baski`: adres ve e-posta çağrıdan gelir, yalnız kâğıtta; verilmezse hiçbir şey basılmaz', async () => {
  const ciz = await bilesen(oku('astro/AltBilgi.astro'), 'AltBilgi');
  const html = ciz({ sutunlar: [], telif: '©', baski: { adres: 'ornek.example', eposta: 'ad@example.com' } });
  assert.match(html, /<\/footer><p class="as-baski-kunye"><span>ornek\.example<\/span><span>ad@example\.com<\/span><\/p>$/);
  assert.doesNotMatch(ciz({ sutunlar: [], telif: '©' }), /as-baski-kunye/);
  assert.doesNotMatch(ciz({ sutunlar: [], telif: '©', baski: {} }), /as-baski-kunye/);
  assert.match(css, /\n\.as-baski-kunye \{\s*display: none;/);
  assert.match(baski, /\.as-baski-kunye \{\s*display: flex;/);
  // Adres pakette elle yazılmaz.
  assert.doesNotMatch(oku('astro/AltBilgi.astro'), /asders\.net|@asders/);
});
