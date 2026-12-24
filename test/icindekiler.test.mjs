// "Bu sayfada" listesi: bileşen başlığı ve bağlantıları çizer; betik bulunulan bölümü aria-current="location" ile
// işaretler, betik yoksa liste işaretsizdir. Gözlemci sahtedir; gerçek kaydırma tarayici.test.mjs'te ölçülür.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bilesen } from './astro-ciz.mjs';
import { oku } from './renk.mjs';
import { Oge } from './sahte-dom.mjs';

const ciz = await bilesen(oku('astro/Icindekiler.astro'), 'Icindekiler');
const BAGLAR = ['kurulum', 'yedek', 'lisans'].map((ad) => ({ yol: `#${ad}`, ad }));

test('bileşen: "Bu sayfada" başlığı gezintinin adıdır; işaret ve satır içi kod yok', () => {
  const html = ciz({ baglar: BAGLAR });
  assert.match(html, /^<nav class="as-icindekiler" id="as-icindekiler" aria-labelledby="as-icindekiler-baslik"><p class="as-icindekiler__baslik" id="as-icindekiler-baslik">Bu sayfada<\/p><ul><li><a href="#kurulum">kurulum<\/a><\/li>/);
  assert.doesNotMatch(html, /aria-current|<style|\sstyle=|<script/);
  assert.match(ciz({ baglar: BAGLAR, baslik: 'On this page', kimlik: 'toc', class: 'dar' }), /class="as-icindekiler dar" id="toc" aria-labelledby="toc-baslik"><p class="as-icindekiler__baslik" id="toc-baslik">On this page</);
});

let yukleme = 0;

async function sayfa({ kaydirma = 100, adres = '' } = {}) {
  const hedefler = Object.fromEntries(BAGLAR.map((b, sira) => [b.ad, new Oge({ sira, compareDocumentPosition: (o) => (o.sira > sira ? 4 : 2) })]));
  const baglar = BAGLAR.map((b) => {
    const bag = new Oge();
    bag.setAttribute('href', b.yol);
    return bag;
  });
  const liste = new Oge({ querySelectorAll: () => baglar });
  const gozlemciler = [];
  const eklenen = [];
  const pencere = new EventTarget();
  globalThis.IntersectionObserver = class {
    constructor(geri, secenek) {
      Object.assign(this, { geri, secenek, hedefler: [] });
      gozlemciler.push(this);
    }
    observe(o) {
      this.hedefler.push(o);
    }
  };
  globalThis.document = {
    querySelectorAll: () => [liste],
    getElementById: (k) => hedefler[k] ?? null,
    createElement: () => new Oge(),
    body: { append: (o) => eklenen.push(o) },
  };
  globalThis.location = { hash: adres };
  globalThis.scrollY = kaydirma;
  globalThis.addEventListener = pencere.addEventListener.bind(pencere);
  await import(`../js/icindekiler.js?yukleme=${++yukleme}`);
  const [cizgi, dip] = gozlemciler;
  return {
    cizgi,
    eklenen,
    pencere,
    gecti: (...adlar) => cizgi.geri(Object.entries(hedefler).map(([ad, target]) => ({ target, isIntersecting: adlar.includes(ad) }))),
    dipte: (acik) => dip.geri([{ isIntersecting: acik }]),
    secili: () => baglar.filter((b) => b.getAttribute('aria-current') === 'location').map((b) => b.getAttribute('href')),
  };
}

test('betik: çizginin üstüne geçen son bölüm işaretlenir; hiçbiri geçmemişse işaret yok', async () => {
  const s = await sayfa();
  assert.equal(s.cizgi.secenek.rootMargin, '1000000px 0px -70% 0px');
  assert.equal(s.cizgi.hedefler.length, 3);
  s.gecti();
  assert.deepEqual(s.secili(), []);
  s.gecti('kurulum');
  assert.deepEqual(s.secili(), ['#kurulum']);
  s.gecti('kurulum', 'yedek');
  assert.deepEqual(s.secili(), ['#yedek']);
  assert.equal(s.eklenen[0].getAttribute('aria-hidden'), 'true');
});

test('betik: sayfanın sonunda sonuncusu (ya da adresteki bölüm) bulunulandır; en üstte değil', async () => {
  const s = await sayfa();
  s.gecti('kurulum');
  s.dipte(true);
  assert.deepEqual(s.secili(), ['#lisans']);
  s.dipte(false);
  assert.deepEqual(s.secili(), ['#kurulum']);
  const adresli = await sayfa({ adres: '#yedek' });
  adresli.gecti('kurulum');
  adresli.dipte(true);
  assert.deepEqual(adresli.secili(), ['#yedek']);
  const ust = await sayfa({ kaydirma: 0 });
  ust.gecti();
  ust.dipte(true);
  assert.deepEqual(ust.secili(), []);
});
