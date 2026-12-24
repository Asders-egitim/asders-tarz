// Form kabuğu: robot denetimi kutusunun yeri form çizilirken ayrılır; betik kapalıyken alanlar ve "Gönder"
// gösterilmez, e-posta yolu kalır. Bileşen gerçekten çizilir; stil için kaynak metni okunur.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bilesen } from './astro-ciz.mjs';
import { oku } from './renk.mjs';

const ciz = await bilesen(oku('astro/FormKabugu.astro'), 'FormKabugu');
const parca = oku('css/parca.css');

const METINLER = { dugme: 'Gönder', gonderiliyor: 'Gönderiliyor', balKovasi: 'Boş bırakın' };
const YEDEK = { eposta: 'iletisim@example.com', uyari: 'Robot denetimi açılamadı. Bize iletisim@example.com adresine yazın.' };
const kabuk = (ek = {}) => ciz({ uc: '/api/iletisim', kimlik: 'iletisim', durumlar: [['hata', 'Gitmedi.', false]], metinler: METINLER, siteAnahtari: '1x00000000000000000000AA', yedek: YEDEK, ...ek });
const noscript = (html) => /<noscript>(.*?)<\/noscript>/.exec(html)?.[1];

test('betiksiz hâl: sitenin cümlesi (`jsGerekli`) e-posta bağlantısıyla', () => {
  const html = kabuk({ metinler: { ...METINLER, jsGerekli: 'JavaScript kapalı. iletisim@example.com adresine yazın.' } });
  assert.match(noscript(html), /JavaScript kapalı\.<a href="mailto:iletisim@example\.com">iletisim@example\.com<\/a>adresine yazın\./);
});

test('betiksiz hâl: `jsGerekli` verilmese de yedek yolu olan formda e-posta yolu görünür', () => {
  assert.match(noscript(kabuk()), /href="mailto:iletisim@example\.com"/);
});

test('robot denetimi ya da yedek yol yoksa paket cümlesi eklenmez, form da gizlenmez', () => {
  for (const ek of [{ siteAnahtari: undefined }, { yedek: undefined }]) {
    const html = kabuk(ek);
    assert.equal(noscript(html), undefined);
    assert.doesNotMatch(html, /data-yedek=/);
  }
});

test('sözleşme: betik kapalıyken yedek yolu olan formun tamamı gizli; satır içi betik ve stil yok', () => {
  assert.match(kabuk(), /<div class="as-formkabugu" data-yedek="">/);
  assert.match(parca, /@media \(scripting: none\) \{\s*\.as-formkabugu\[data-yedek\] > form \{\s*display: none;/);
  assert.doesNotMatch(kabuk(), /<style|\sstyle=|<script>/);
});

test('sözleşme: kutunun yeri betiğe bağlı olmadan ayrılır', () => {
  assert.match(parca, /\n\.as-formkabugu \.cf-turnstile \{\s*min-height: 65px;\s*line-height: 0;\s*\}/);
  assert.doesNotMatch(parca + oku('form/istemci.ts'), /data-yer\b/);
});

test('sözleşme: sütundaki not taşmaz; büyük başlık sözcüğü yalnız sığmayınca kırar, tire koymaz', () => {
  assert.match(parca, /\.as-sayfa--sola > \.as-not \{\s*max-width: calc\(var\(--as-sayfa-dar\) - 2 \* var\(--as-kenar-boslugu\)\);/);
  assert.match(oku('css/temel.css'), /\nh1,\nh2 \{\s*overflow-wrap: break-word;\s*hyphens: manual;/);
  assert.match(parca, /\.as-ilk-baslik \{\s*overflow-wrap: break-word;\s*hyphens: manual;/);
  assert.doesNotMatch(parca, /overflow-wrap: anywhere/);
});

test('robot kutusu gelene dek yerinde söz yazar; söz özellikten değişir; kutu gelince kalkar', () => {
  assert.match(kabuk(), /class="cf-turnstile"[^>]*><span class="as-robot-yeri">Robot denetimi burada açılır\.<\/span><\/div>/);
  assert.match(kabuk({ metinler: { ...METINLER, robotYeri: 'The check opens here.' } }), /<span class="as-robot-yeri">The check opens here\.<\/span>/);
  assert.doesNotMatch(kabuk({ siteAnahtari: undefined }), /as-robot-yeri|cf-turnstile/);
  assert.match(parca, /\.as-formkabugu \.as-robot-yeri:not\(:only-child\) \{\s*display: none;/);
});
