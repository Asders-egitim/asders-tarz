// Üst bilgi ve sık sorulanlar: 0.2.2 çağrıları aynı çıktıyı verir; `genel` ve `urun` iki satırlı düzeni açar;
// beş öğeli menü ile dokunmatik yuvası yalnız isteyen çağrıda; çapası yanıtın içindeki soru da işaretlenir.
// Bileşen gerçekten çizilir (astro-ciz.mjs). Yerleşim tarayıcıdadır; stil için yalnız kaynak metni okunur
// ("sözleşme" testleri): kuralın sonradan ezilmediğini sitelerin uçtan uca testleri sınar.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bilesen as derle } from './astro-ciz.mjs';
import { oku } from './renk.mjs';

const bilesen = oku('astro/UstBilgi.astro');
const parca = oku('css/parca.css');
const ciz = await derle(bilesen, 'UstBilgi');

const menu = (n) => ['Özellikler', 'İndir', 'Lisans', 'Yardım', 'İletişim'].slice(0, n).map((ad, i) => ({ ad, href: `/tr/${i}/` }));
const GENEL = {
  ad: 'ASDers',
  adHref: '/tr/',
  menu: [
    { ad: 'Ders programı', href: '/tr/cizelge/' },
    { ad: 'Biz kimiz', href: '/tr/#biz' },
    { ad: 'İletişim', href: '/tr/iletisim/' },
  ],
};
const URUN = {
  ad: 'ASDers Çizelge',
  adHref: '/tr/cizelge/',
  menu: [
    { ad: 'Özellikler', href: '/tr/cizelge/ozellikler/' },
    { ad: 'İndir', href: '/tr/cizelge/indir/' },
    { ad: 'Lisans', href: '/tr/cizelge/lisans/' },
    { ad: 'Yardım', href: '/tr/cizelge/yardim/' },
  ],
  eylem: { ad: 'Tarayıcıda aç', href: 'https://ornek.com/' },
};
/** `etiket` ile başlayan ögelerin `ozellik` değerleri, sırayla. */
const hepsi = (html, etiket, ozellik) => [...html.matchAll(new RegExp(`<${etiket}\\b[^>]*?\\s${ozellik}="([^"]*)"`, 'g'))].map((e) => e[1]);

// Beklenen metinler v0.2.2 bileşeninden aynı çizimle alındı.
test('geriye uyum: 0.2.2 tek satır çağrısı (ASDers sitesi) aynı çıktıyı verir', () => {
  const html = ciz({ ad: 'ASDers', adHref: '/tr/', adEtiketi: 'ASDers, ana sayfa', menu: menu(4), suAn: '/tr/2/', menuAdi: 'Ana menü' });
  assert.equal(
    html,
    '<header><div class="as-ustbilgi"><div class="as-sayfa as-ustbilgi__ic"><a class="as-ad as-ad--ust" href="/tr/" aria-label="ASDers, ana sayfa">ASDers</a><nav aria-label="Ana menü"><ul class="as-menu"><li><a href="/tr/0/">Özellikler</a></li><li><a href="/tr/1/">İndir</a></li><li><a href="/tr/2/" aria-current="page">Lisans</a></li><li><a href="/tr/3/">Yardım</a></li></ul></nav></div></div></header>',
  );
});

test('geriye uyum: 0.2.2 ürün sitesi çağrısı (üst şerit, `menuSigdir`, eylem, yuvalar) aynı çıktıyı verir', () => {
  const html = ciz(
    {
      ad: 'Ürün', adHref: '/tr/', adEtiketi: 'Ürün, ana sayfa', menu: menu(5), menuSigdir: true, suAn: '/tr/4/', menuAdi: 'Ana menü',
      eylem: { ad: 'Tarayıcıda aç', href: 'https://ornek.com/', tur: 'ikincil' },
      ustMarka: { once: 'Bir', ad: 'ASDers', href: 'https://asders.net/', sonra: 'ürünü' },
    },
    { 'ust-sag': '<i>dil</i>', 'eylem-dokunmatik': '<button>Bağlantıyı gönder</button>' },
  );
  assert.equal(
    html,
    '<header><div class="as-ustserit"><div class="as-sayfa as-ustserit__ic"><span>Bir<a href="https://asders.net/">ASDers</a>ürünü</span><div class="as-ustbilgi__sag"><i>dil</i></div></div></div><div class="as-ustbilgi"><div class="as-sayfa as-ustbilgi__ic as-ustbilgi__ic--sigdir"><a class="as-ad" href="/tr/" aria-label="Ürün, ana sayfa">Ürün</a><nav aria-label="Ana menü"><ul class="as-menu"><li><a href="/tr/0/">Özellikler</a></li><li><a href="/tr/1/">İndir</a></li><li><a href="/tr/2/">Lisans</a></li><li><a href="/tr/3/">Yardım</a></li><li><a href="/tr/4/" aria-current="page">İletişim</a></li></ul></nav><div class="as-ustbilgi__dokunmatik"><button>Bağlantıyı gönder</button></div><a class="as-dugme as-ustbilgi__eylem" href="https://ornek.com/">Tarayıcıda aç</a></div></div></header>',
  );
});

test('`genel` tek başına: tek satır, tek gezinti ("Site"), ürün satırı yok', () => {
  const html = ciz({ genel: GENEL, suAn: '/tr/iletisim/' });
  assert.deepEqual(hepsi(html, 'nav', 'aria-label'), ['Site']);
  assert.doesNotMatch(html, /as-ustbilgi--urun|as-ustserit/);
  assert.match(html, /<a class="as-ad as-ad--ust" href="\/tr\/">ASDers<\/a>/);
  assert.match(html, /<a href="\/tr\/iletisim\/" aria-current="page">İletişim<\/a>/);
  assert.equal(html.match(/aria-current/g).length, 1);
});

test('`genel` + `urun`: tek <header> içinde iki gezinti, sıra ad, genel, ürün adı, ürün menüsü, eylem', () => {
  const html = ciz({ genel: GENEL, urun: URUN, suAn: '/tr/cizelge/lisans/' }, { 'eylem-dokunmatik': '<button>Bağlantıyı gönder</button>' });
  assert.equal(html.match(/<header/g).length, 1);
  assert.deepEqual(hepsi(html, 'nav', 'aria-label'), ['Site', 'ASDers Çizelge']);
  assert.deepEqual(hepsi(html, 'a', 'href'), [
    '/tr/', '/tr/cizelge/', '/tr/#biz', '/tr/iletisim/', '/tr/cizelge/',
    '/tr/cizelge/ozellikler/', '/tr/cizelge/indir/', '/tr/cizelge/lisans/', '/tr/cizelge/yardim/', 'https://ornek.com/',
  ]);
  // Sayfanın kendisi "page"; genel satırdaki ürün bağlantısı içinde bulunulan bölüm.
  assert.match(html, /<a href="\/tr\/cizelge\/lisans\/" aria-current="page">Lisans<\/a>/);
  assert.match(html, /<a href="\/tr\/cizelge\/" aria-current="true">Ders programı<\/a>/);
  assert.equal(html.match(/aria-current/g).length, 2);
  assert.ok(html.indexOf('as-ustbilgi__dokunmatik') < html.indexOf('as-ustbilgi__eylem'));
  assert.match(html, /<a class="as-dugme as-dugme--birincil as-ustbilgi__eylem" href="https:\/\/ornek\.com\/">Tarayıcıda aç<\/a>/);
});

test('ürün ana sayfasında genel satırdaki ürün bağlantısı "page"; `eylem.tur` ikincil; adlar değiştirilebilir', () => {
  const html = ciz({
    genel: { ...GENEL, adEtiketi: 'ASDers, ana sayfa', menuAdi: 'Genel' },
    urun: { ...URUN, menuAdi: 'Ürün', eylem: { ...URUN.eylem, tur: 'ikincil' } },
    suAn: '/tr/cizelge',
  });
  assert.match(html, /<a href="\/tr\/cizelge\/" aria-current="page">Ders programı<\/a>/);
  assert.match(html, /aria-label="ASDers, ana sayfa"/);
  assert.deepEqual(hepsi(html, 'nav', 'aria-label'), ['Genel', 'Ürün']);
  assert.match(html, /<a class="as-dugme as-ustbilgi__eylem"/);
});

test('`etkin`: verilirse o belirler; "page" yalnız hedef şu anki sayfaysa, bölüm üyeliğinde "true"', () => {
  const urunler = { ad: 'Ürünler', href: '/tr/#urunler' };
  const genel = (oge) => ({ ...GENEL, menu: [oge] });
  const im = (cagri, href = urunler.href) => new RegExp(`<a href="${href}"( aria-current="([a-z]+)")?>`).exec(ciz(cagri))[2];
  const urunSayfasi = { urun: URUN, suAn: '/tr/cizelge/lisans/' };
  assert.equal(im({ ...urunSayfasi, genel: genel(urunler) }), undefined);
  assert.equal(im({ ...urunSayfasi, genel: genel({ ...urunler, etkin: true }) }), 'true');
  assert.equal(im({ genel: genel({ ad: 'İletişim', href: '/tr/iletisim/', etkin: true }), suAn: '/tr/iletisim' }, '/tr/iletisim/'), 'page');
  assert.equal(im({ genel: genel({ ad: 'Çizelge', href: '/tr/cizelge/', etkin: false }), urun: URUN, suAn: '/tr/cizelge/' }, '/tr/cizelge/'), undefined);
  // Ürün satırı ve tek satır düzeni de aynı alanı okur.
  const yardim = { ad: 'Yardım', href: '/tr/cizelge/yardim/', etkin: true };
  assert.equal(im({ genel: GENEL, urun: { ...URUN, menu: [yardim] }, suAn: '/tr/cizelge/yardim/soru/' }, yardim.href), 'true');
  assert.equal(im({ ad: 'ASDers', adHref: '/tr/', menu: [{ ...urunler, etkin: true }], suAn: '/tr/cizelge/' }), 'true');
});

test('satır başına en çok dört bağlantı: beşincisinde derleme kırılır', () => {
  const bes = menu(5);
  assert.throws(() => ciz({ genel: { ...GENEL, menu: bes } }), /en çok dört/);
  assert.throws(() => ciz({ genel: GENEL, urun: { ...URUN, menu: bes } }), /en çok dört/);
});

const ikiSatir = parca.slice(parca.indexOf('/* İki satırlı gezinti'), parca.indexOf('/* Üst marka şeridi')).replace(/\/\*[\s\S]*?\*\//g, '');

test('sözleşme, iki satır: menü gizlenmez, küçülmez, kaymaz; sığmayan sarar', () => {
  // Menü ve adlar gizlenmez (yuvanın iki kopyasından biri gizlenir: tarayıcı ölçümü tarayici.test.mjs).
  assert.doesNotMatch(ikiSatir, /\.(as-menu|as-ad)[^{}]*\{[^}]*display:\s*none/);
  // Yazı yalnız 18 ve 21 px'lik basamaklarla yazılır (--as-boy-3, --as-boy-4).
  for (const [, boy] of ikiSatir.matchAll(/font-size:\s*([^;]+);/g)) assert.match(boy, /^var\(--as-boy-[34]\)$/);
  assert.match(parca, /\n\.as-menu \{\s*display: flex;\s*flex-wrap: wrap;/);
  // Hiçbir kural sarmayı geri almaz ya da menüyü kaydırma kabına çevirmez (tarayıcı ölçümü: tarayici.test.mjs).
  assert.doesNotMatch(ikiSatir, /nowrap;\s*[^}]*overflow|overflow(-x|-y)?:|flex-wrap: nowrap/);
});

test('`genel` satırı yalnız ürün sayfasında alçak (`--ustte`); tek satırda bugünkü hâli', () => {
  assert.match(ciz({ genel: GENEL, urun: URUN }), /class="as-ustbilgi as-ustbilgi--genel as-ustbilgi--ustte"/);
  assert.match(ciz({ genel: GENEL }), /class="as-ustbilgi as-ustbilgi--genel"/);
  assert.match(ikiSatir, /\.as-ustbilgi--ustte > \.as-ustbilgi__ic \{\s*padding-block: 0;/);
  // Marka adının boyu tektir: hiçbir satır kuralı onu değiştirmez.
  assert.match(parca, /\.as-ad--ust,[^{]*\{[^}]*font-size: var\(--as-boy-4\);/);
  assert.doesNotMatch(parca, /\.as-ustbilgi[^{}]*(?<!:not\()\.as-ad--ust[^{}]*\{[^}]*font-size/);
  // Seçili bağlantı düz ağırlığın altında kalmasın: kalın yazan kural sonra gelir.
  assert.ok(ikiSatir.indexOf('.as-ustbilgi--ustte .as-menu a[aria-current]') > ikiSatir.indexOf('.as-ustbilgi--ustte .as-menu a {'));
  // Ürün adı alçaltılmaz.
  assert.doesNotMatch(ikiSatir, /\.as-ustbilgi--urun \.as-ad \{[^}]*--as-boy-3/);
});

test('sözleşme: ürünün eylemi fareli dar ekranda (büyük yakınlaştırma) gizlenmez, alt satıra iner', () => {
  assert.match(ikiSatir, /@media \(hover: hover\) and \(min-width: 28rem\) and \(max-width: 43\.99rem\) \{\s*\.as-ustbilgi--urun \.as-ustbilgi__eylem \{\s*display: inline-flex;/);
});

test('sözleşme, UstBilgi: `menuSigdir` öntanım kapalı, sıkı düzen sınıfı yalnız onunla basılır', () => {
  assert.match(bilesen, /const \{ menuSigdir = false \} = Astro\.props;/);
  assert.match(bilesen, /"as-ustbilgi__ic--sigdir": menuSigdir/);
  // Sıkı düzen kuralları var olan sitelere dokunmaz: hepsi değiştiricinin altında.
  assert.match(parca, /\.as-ustbilgi__ic--sigdir > \.as-ad \{\s*float: inline-start;/);
});

test('sözleşme, UstBilgi: `eylem-dokunmatik` yuvası düğmeden önce; boşken düğme yerinde kalır', () => {
  assert.ok(bilesen.indexOf('name="eylem-dokunmatik"') < bilesen.indexOf('as-ustbilgi__eylem'));
  assert.match(parca, /\.as-ustbilgi__dokunmatik:has\(\*\) ~ \.as-ustbilgi__eylem \{\s*display: none;/);
});

test('sözleşme, SSS: çapa yanıtın içindeyken de soru satırı işaretlenir, `:has` tanımayan tarayıcı ilk kuralı tutar', () => {
  assert.match(parca, /\n\.as-sss > details:target > summary \{/);
  assert.match(parca, /\n\.as-sss > details:has\(:target\) > summary \{/);
});

test('örnek sayfalar: ürün sayfasında iki satır, ASDers sayfasında tek satır; yanıtın içine giden çapa', () => {
  const ornek = oku('ornek/index.html');
  assert.deepEqual(hepsi(ornek, 'nav', 'aria-label').slice(0, 2), ['Site', 'ASDers Çizelge']);
  assert.match(ornek, /as-ustbilgi--urun/);
  const asders = oku('ornek/asders.html');
  assert.match(asders, /as-ustbilgi--genel/);
  assert.doesNotMatch(asders, /as-ustbilgi--urun/);
  for (const sayfa of [ornek, asders]) {
    for (const [, liste] of sayfa.matchAll(/<ul class="as-menu">([\s\S]*?)<\/ul>/g)) assert.ok(liste.match(/<li>/g).length <= 4);
  }
  assert.match(ornek, /<div id="yedek">/);
  assert.match(ornek, /href="#yedek"/);
});

test('`ust-sag` yuvası: genel satırda ve ürün satırında çizilir; boşken sarmalı da yoktur', () => {
  const iki = ciz({ genel: GENEL, urun: URUN }, { 'ust-sag': '<i>tema</i>' });
  assert.equal(iki.split('<div class="as-ustbilgi__sag"><i>tema</i></div>').length - 1, 2);
  // Ürün satırında ürün adının hemen ardından, menüden önce: görünen sıra ile odak sırası aynı.
  assert.match(iki, /ASDers Çizelge<\/a><div class="as-ustbilgi__sag">/);
  assert.equal(ciz({ genel: GENEL }, { 'ust-sag': '<i>tema</i>' }).split('<i>tema</i>').length - 1, 1);
  assert.doesNotMatch(ciz({ genel: GENEL, urun: URUN }), /as-ustbilgi__sag/);
  assert.doesNotMatch(ciz({ ad: 'ASDers', adHref: '/tr/' }), /as-ustbilgi__sag/);
});

test('marka adı bölünmez: `.as-ad`, `.as-urun-adi`, `.as-bolunmez`', () => {
  assert.match(parca, /\n\.as-urun-adi,\s*\.as-bolunmez \{\s*white-space: nowrap;/);
  assert.match(parca, /\n\.as-ad \{[^}]*white-space: nowrap;/);
});
