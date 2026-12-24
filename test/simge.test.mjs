// Simge takımı: on dört Lucide çizimi, hepsi aynı ölçü ve kalınlıkta, ekran okuyucudan gizli, rengi yazınınki.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SIMGELER } from '../astro/simgeler.ts';
import { bilesen } from './astro-ciz.mjs';
import { oku } from './renk.mjs';

const ciz = await bilesen(oku('astro/Simge.astro'), 'Simge');
const css = oku('css/simge.css');

test('on dört simge: yazıcı, telefon, bilgisayar, kilit, takvim, posta, indir, büyüt, onay, bilgi, dış bağlantı, ok, güneş, ay', () => {
  assert.deepEqual(Object.keys(SIMGELER), ['yazici', 'telefon', 'bilgisayar', 'kilit', 'takvim', 'posta', 'indir', 'buyut', 'onay', 'bilgi', 'dis-baglanti', 'ok', 'gunes', 'ay']);
  // Yalnız yol komutları ve sayılar: dosya elle yazılır, bozuk bir karakter sessizce boş simge olurdu.
  for (const [ad, yollar] of Object.entries(SIMGELER)) {
    for (const d of yollar) assert.match(d, /^[Mm][\d\s.\-MmLlHhVvAaZz]+$/, ad);
  }
});

test('çıktı: 24 px, çizgi 2, currentColor, gizli; her çizim kendi yollarıyla', () => {
  for (const [ad, yollar] of Object.entries(SIMGELER)) {
    const html = ciz({ ad });
    assert.match(
      html,
      /^<svg class="as-simge" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">/,
      ad,
    );
    assert.deepEqual([...html.matchAll(/<path d="([^"]+)"/g)].map((e) => e[1]), [...yollar], ad);
    assert.doesNotMatch(html, /<title|aria-label|\sstyle=/, ad);
  }
  assert.match(ciz({ ad: 'onay', class: 'ek' }), /^<svg class="as-simge ek"/);
  assert.throws(() => ciz({ ad: 'yildiz' }), /yildiz/);
});

test('sözleşme: stil paketle yüklenir, boşluk 8 px, Lucide lisansı yanında', () => {
  assert.match(oku('css/hepsi.css'), /@import "\.\/simge\.css";/);
  assert.match(css, /width: 1\.5rem;\s*height: 1\.5rem;\s*margin-inline-end: var\(--as-bosluk-2\);/);
  assert.match(oku('astro/LUCIDE-LISANS.txt'), /ISC License[\s\S]*Lucide/);
  assert.match(oku('astro/Buyut.astro'), /<Simge ad="buyut" \/>/);
});

test('örnek sayfalar paketin çizimlerini gösterir (kopya yazılır, ayrışmasın)', () => {
  const bilinen = new Set(Object.values(SIMGELER).map((y) => y.join('|')));
  for (const sayfa of ['ornek/index.html', 'ornek/asders.html']) {
    const simgeler = [...oku(sayfa).matchAll(/<svg class="as-simge"[^>]*>(.*?)<\/svg>/g)];
    assert.ok(simgeler.length > 12, sayfa);
    const cizimler = simgeler.map(([, ic]) => [...ic.matchAll(/<path d="([^"]+)"><\/path>/g)].map((e) => e[1]).join('|'));
    assert.deepEqual(cizimler.filter((c) => !bilinen.has(c)), [], sayfa);
    assert.equal(new Set(cizimler).size, bilinen.size, `${sayfa}: simgelerin hepsi`);
  }
});
