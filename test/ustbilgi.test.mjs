// Üst bilgi ve sık sorulanlar: beş öğeli menü ile dokunmatik yuvası yalnız isteyen çağrıda açılır; çapası
// yanıtın içindeki soru da işaretlenir. Yerleşim tarayıcıdadır; burada yalnız sözleşme sınanır.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { oku } from './renk.mjs';

const bilesen = oku('astro/UstBilgi.astro');
const parca = oku('css/parca.css');

test('UstBilgi: `menuSigdir` öntanım kapalı, sıkı düzen sınıfı yalnız onunla basılır', () => {
  assert.match(bilesen, /const \{ menuSigdir = false \} = Astro\.props;/);
  assert.match(bilesen, /"as-ustbilgi__ic--sigdir": menuSigdir/);
  // Sıkı düzen kuralları var olan sitelere dokunmaz: hepsi değiştiricinin altında.
  assert.match(parca, /\.as-ustbilgi__ic--sigdir > \.as-ad \{\s*float: inline-start;/);
});

test('UstBilgi: `eylem-dokunmatik` yuvası düğmeden önce; boşken düğme yerinde kalır', () => {
  assert.ok(bilesen.indexOf('name="eylem-dokunmatik"') < bilesen.indexOf('as-ustbilgi__eylem'));
  assert.match(parca, /\.as-ustbilgi__dokunmatik:has\(\*\) ~ \.as-ustbilgi__eylem \{\s*display: none;/);
});

test('SSS: çapa yanıtın içindeyken de soru satırı işaretlenir, `:has` tanımayan tarayıcı ilk kuralı tutar', () => {
  assert.match(parca, /\n\.as-sss > details:target > summary \{/);
  assert.match(parca, /\n\.as-sss > details:has\(:target\) > summary \{/);
});

test('örnek sayfa: beş menü ögesi ve yanıtın içine giden çapa', () => {
  const ornek = oku('ornek/index.html');
  assert.equal(ornek.match(/<ul class="as-menu">([\s\S]*?)<\/ul>/)[1].match(/<li>/g).length, 5);
  assert.match(ornek, /<div id="yedek">/);
  assert.match(ornek, /href="#yedek"/);
});
