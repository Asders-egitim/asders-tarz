// "Bağlantıyı kendinize gönderin": bileşenin çıktısı (betiksiz hâl dahil) ve js/gonder.js'in davranışı. Bileşen
// gerçekten çizilir, betik sahte DOM ile çalıştırılır; görünüş tarayici.test.mjs'de ölçülür.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bilesen } from './astro-ciz.mjs';
import { oku } from './renk.mjs';
import { Oge, yay } from './sahte-dom.mjs';

const ciz = await bilesen(oku('astro/BaglantiGonder.astro'), 'BaglantiGonder');
const parca = oku('css/parca.css');

const ADRES = 'https://ornek.test/tr/urun/';
const CAGRI = { adres: ADRES, kisaAdres: 'ornek.test/tr/urun', baslik: 'Örnek Ürün' };
const ILETI = `Örnek Ürün. Bunu bilgisayarda açın: ${ADRES}`;
const nitelik = (html, ad) => [...html.matchAll(new RegExp(`\\s${ad}="([^"]*)"`, 'g'))].map((e) => e[1].replaceAll('&amp;', '&'));

/* ---------------------------------------------------------------- çıktı */

test('betiksiz hâl: düğme gizli, "E-postayla gönder" bağlantısı ve kısa adres görünür; üç yol ve kutu gizli', () => {
  const html = ciz(CAGRI);
  assert.match(html, /<button type="button" class="as-dugme as-dugme--buyuk as-gonder__dugme" data-gonder-dugme hidden>Bağlantıyı kendinize gönderin<\/button>/);
  const yedek = /<a class="as-dugme as-dugme--buyuk" href="(mailto:[^"]*)" data-gonder-yedek>E-postayla gönder<\/a>/.exec(html);
  assert.ok(yedek, 'betiksiz bağlantı gizli olmamalı');
  assert.match(html, /<div class="as-gonder__secenekler" role="group" aria-label="Gönderme yolu" data-gonder-secenekler hidden>/);
  assert.match(html, /<input [^>]*data-gonder-kutu readonly hidden>/);
  assert.match(html, /<p class="as-gonder__adres">ya da bilgisayarınızda ?<strong>ornek\.test\/tr\/urun<\/strong> ?yazın<\/p>/);
});

test('üç yol: WhatsApp (yeni sekme, açana erişim yok), e-posta, kopyala; giden metin çağrıdan', () => {
  const html = ciz(CAGRI);
  const [wa] = nitelik(html, 'href');
  const hepsi = nitelik(html, 'href');
  assert.equal(hepsi.length, 3); // yedek e-posta, WhatsApp, e-posta
  const whatsapp = hepsi.find((h) => h.startsWith('https://wa.me/'));
  assert.ok(whatsapp && wa);
  assert.equal(new URL(whatsapp).searchParams.get('text'), ILETI);
  assert.match(html, /href="https:\/\/wa\.me\/\?text=[^"]*" target="_blank" rel="noopener noreferrer">WhatsApp’la gönder<\/a>/);
  for (const posta of hepsi.filter((h) => h.startsWith('mailto:'))) {
    const soru = new URLSearchParams(posta.slice(posta.indexOf('?') + 1));
    assert.equal(soru.get('subject'), 'Örnek Ürün');
    assert.equal(soru.get('body'), ILETI);
  }
  assert.match(html, /<button type="button" class="as-dugme" data-gonder-kopyala>Bağlantıyı kopyala<\/button>/);
  assert.match(html, /<p class="as-gonder__durum" role="status" data-kopyalandi="Kopyalandı"/);
  assert.match(html, new RegExp(`data-adres="${ADRES}"`));
});

test('kısa adres ve metin: verilmezse adresten; `metin` verilirse aynen; sözler değiştirilebilir', () => {
  assert.match(ciz({ adres: ADRES }), /<strong>ornek\.test\/tr\/urun<\/strong>/);
  assert.match(ciz({ adres: ADRES }), /data-metin="Bunu bilgisayarda açın: https:\/\/ornek\.test\/tr\/urun\/"/);
  assert.match(ciz({ ...CAGRI, metin: 'Kendi sözüm' }), /data-metin="Kendi sözüm"/);
  assert.match(ciz({ ...CAGRI, baslik: 'Başlık.' }), /data-metin="Başlık\. Bunu/);
  assert.match(ciz({ ...CAGRI, sozler: { dugme: 'Gönder bana' } }), />Gönder bana<\/button>/);
});

test('eski imza (`dil`, `birincil`): adres `Astro.site` ve yoldan kurulur, ikisi de yoksa derleme kırılır', () => {
  const html = ciz({ dil: 'tr', birincil: true }, {}, { site: new URL('https://ornek.test'), url: new URL('https://deneme.test/tr/urun/') });
  assert.match(html, /data-adres="https:\/\/ornek\.test\/tr\/urun\/"/);
  assert.match(html, /class="as-dugme as-dugme--buyuk as-dugme--birincil as-gonder__dugme"/);
  assert.throws(() => ciz({ dil: 'tr' }), /adres/);
});

test('pakette adres yazılı değil; satır içi betik ve stil yok', () => {
  for (const dosya of ['astro/BaglantiGonder.astro', 'js/gonder.js']) {
    assert.doesNotMatch(oku(dosya).replace(/^\s*(\/\/|\*|\/\*\*).*$/gm, ''), /asders\.net/, dosya);
  }
  assert.doesNotMatch(ciz(CAGRI), /<style|\sstyle=|\son\w+=/);
});

test('sözleşme: `hidden` sınıflara yenilmez; boş durum sözü belgede kalır; üst bilgide adres satırı kapalıyken gizli', () => {
  assert.match(parca, /\.as-gonder \[hidden\] \{\s*display: none;/);
  assert.match(parca, /\.as-gonder__durum:empty \{\s*position: absolute;\s*padding: 0;\s*\}/);
  assert.match(parca, /\.as-ustbilgi__dokunmatik \.as-gonder\[data-hazir\]:not\(\[data-acik\]\) \.as-gonder__adres \{\s*display: none;/);
});

/* ---------------------------------------------------------------- betik */

let yukleme = 0;

/** Sahte kutuyla js/gonder.js'i baştan yükler. `paylas`: "yok" | "var" | "vazgec"; `pano`: "var" | "yok" | "red". */
async function sayfa({ paylas = 'yok', pano = 'var' } = {}) {
  const paylasilan = [];
  const kopyalanan = [];
  const ilk = new Oge();
  const secenekler = new Oge({ hidden: true, querySelector: () => ilk });
  const dugme = new Oge({ hidden: true });
  const yedek = new Oge();
  const durum = new Oge({ dataset: { kopyalandi: 'Kopyalandı', elle: 'Adresi seçip kopyalayın.' } });
  const kutu = new Oge({ hidden: true, value: ADRES, secili: false });
  kutu.select = () => (kutu.secili = true);
  const kopyala = new Oge();
  const parcalar = {
    '[data-gonder-dugme]': dugme,
    '[data-gonder-yedek]': yedek,
    '[data-gonder-secenekler]': secenekler,
    '[role=status]': durum,
    '[data-gonder-kutu]': kutu,
    '[data-gonder-kopyala]': kopyala,
  };
  const kap = new Oge({ dataset: { adres: ADRES, metin: ILETI }, querySelector: (s) => parcalar[s] });
  globalThis.document = { querySelectorAll: () => [kap] };
  const gezgin = {
    share:
      paylas === 'yok'
        ? undefined
        : async (veri) => {
            paylasilan.push(veri);
            if (paylas === 'vazgec') throw new DOMException('iptal', 'AbortError');
          },
    clipboard:
      pano === 'yok'
        ? undefined
        : {
            writeText: async (m) => {
              if (pano === 'red') throw new Error('NotAllowedError');
              kopyalanan.push(m);
            },
          },
  };
  Object.defineProperty(globalThis, 'navigator', { value: gezgin, configurable: true });
  Oge.odakli = undefined;
  await import(`../js/gonder.js?yukleme=${++yukleme}`);
  const bas = async (oge) => {
    yay(oge, 'click');
    await new Promise((r) => setImmediate(r));
  };
  return { kap, dugme, yedek, secenekler, durum, kutu, kopyala, ilk, bas, paylasilan, kopyalanan };
}

test('betik: düğme görünür, e-posta yedeği gizlenir', async () => {
  const s = await sayfa();
  assert.equal(s.dugme.hidden, false);
  assert.equal(s.yedek.hidden, true);
  assert.equal(s.secenekler.hidden, true);
  assert.ok(s.kap.hasAttribute('data-hazir'));
});

test('paylaşım yok: üç yol açılır, odak ilkine; yeniden basınca kapanır; Esc odağı düğmeye verir', async () => {
  const s = await sayfa();
  assert.equal(s.dugme.getAttribute('aria-expanded'), 'false');
  await s.bas(s.dugme);
  assert.equal(s.secenekler.hidden, false);
  assert.equal(Oge.odakli, s.ilk);
  assert.equal(s.dugme.getAttribute('aria-expanded'), 'true');
  assert.ok(s.kap.hasAttribute('data-acik'));
  await s.bas(s.dugme);
  assert.equal(s.secenekler.hidden, true);
  assert.ok(!s.kap.hasAttribute('data-acik'));
  await s.bas(s.dugme);
  yay(s.kap, 'keydown', s.ilk, { key: 'Escape' });
  assert.equal(s.secenekler.hidden, true);
  assert.equal(Oge.odakli, s.dugme);
});

test('paylaşım var: pencere açılır, yollar açılmaz', async () => {
  const s = await sayfa({ paylas: 'var' });
  assert.equal(s.dugme.getAttribute('aria-expanded'), null);
  await s.bas(s.dugme);
  assert.deepEqual(s.paylasilan, [{ text: ILETI }]);
  assert.equal(s.secenekler.hidden, true);
  assert.equal(s.durum.textContent, '');
});

test('paylaşım vazgeçildi: hata sözü yazılmadan üç yol açılır', async () => {
  const s = await sayfa({ paylas: 'vazgec' });
  await s.bas(s.dugme);
  assert.equal(s.secenekler.hidden, false);
  assert.equal(Oge.odakli, s.ilk);
  assert.equal(s.durum.textContent, '');
});

test('kopyala: yalnız adres panoya gider, "Kopyalandı" canlı bölgeye yazılır', async () => {
  const s = await sayfa();
  await s.bas(s.dugme);
  await s.bas(s.kopyala);
  assert.deepEqual(s.kopyalanan, [ADRES]);
  assert.equal(s.durum.textContent, 'Kopyalandı');
  assert.equal(s.kutu.hidden, true);
});

test('pano yok ya da izin yok: adres seçili bir kutuda görünür', async () => {
  for (const pano of ['yok', 'red']) {
    const s = await sayfa({ pano });
    await s.bas(s.dugme);
    await s.bas(s.kopyala);
    assert.equal(s.kutu.hidden, false, pano);
    assert.equal(Oge.odakli, s.kutu);
    assert.equal(s.kutu.secili, true);
    assert.equal(s.durum.textContent, 'Adresi seçip kopyalayın.');
  }
});
