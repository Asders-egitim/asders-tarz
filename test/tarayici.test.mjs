// Üst bilginin yerleşimi gerçek tarayıcıda ölçülür: iki satırın boyu, metin aralığı artırılınca (WCAG 1.4.12)
// hiçbir bağlantının dışarıda kalmaması, büyük yakınlaştırmada ürün eyleminin görünmesi. Görünmez tarayıcı; sayfa
// ve dosyalar diskten verilir, ağa istek gitmez. Tarayıcı yoksa (playwright-core tarayıcı indirmez) atlanır;
// CI’de kurulu Chrome kullanılır ve atlanmaz.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, test } from 'node:test';
import { chromium } from 'playwright-core';
import { bilesen } from './astro-ciz.mjs';
import { oku, temalar, urunler } from './renk.mjs';

let tarayici;
for (const secenek of [{}, { channel: 'chrome' }]) {
  try {
    tarayici = await chromium.launch(secenek);
    break;
  } catch {
    // sıradaki seçenek
  }
}
if (!tarayici && process.env.CI) throw new Error('Tarayıcı bulunamadı: yerleşim ölçülemedi.');
after(() => tarayici?.close());
const atla = tarayici ? false : 'tarayıcı yok (npx playwright-core install chromium)';

const ust = await bilesen(oku('astro/UstBilgi.astro'), 'UstBilgi');
const tema = await bilesen(oku('astro/TemaDugmesi.astro'), 'TemaDugmesi');
const GENEL = {
  ad: 'ASDers',
  adHref: '/tr/',
  menu: [{ ad: 'Ürünler', href: '/tr/#urunler' }, { ad: 'Biz kimiz', href: '/tr/#biz' }, { ad: 'İletişim', href: '/tr/iletisim/' }],
};
const URUN = {
  ad: 'ASDers Çizelge',
  adHref: '/tr/cizelge/',
  menu: ['Özellikler', 'İndir', 'Lisans', 'Yardım'].map((ad, i) => ({ ad, href: `/tr/cizelge/${i}/` })),
  eylem: { ad: 'Tarayıcıda aç', href: '#ac' },
};
const ustBilgiler = {
  iki: ust({ genel: GENEL, urun: URUN, suAn: '/tr/cizelge/0/' }, { 'ust-sag': tema() }),
  tek: ust({ genel: GENEL, suAn: '/tr/iletisim/' }, { 'ust-sag': tema() }),
};
const sayfa = (govde) =>
  `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
  `<link rel="stylesheet" href="/css/hepsi.css"><link rel="stylesheet" href="/css/urun/cizelge.css"></head>` +
  `<body>${govde}<script src="/js/tema.js"></script></body></html>`;
const TUR = { css: 'text/css', js: 'text/javascript', woff2: 'font/woff2' };
test('dar kesim: Türkçe harflerin her biri 400, 600 ve 700’de IBM Plex Sans Condensed ile çizilir', { skip: atla }, async () => {
  const METIN = 'ğşıİçöü ĞŞÇÖÜ';
  const baglam = await tarayici.newContext();
  await baglam.route('**/*', async (yol) => {
    const { pathname } = new URL(yol.request().url());
    if (pathname === '/') {
      const govde = [400, 600, 700].map((w) => `<p id="a${w}" style="font:${w} 20px var(--as-yazi-dar)">${METIN}</p>`).join('');
      return yol.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: `<!doctype html><html lang="tr"><head><meta charset="utf-8"><link rel="stylesheet" href="/css/yazi-condensed.css"></head><body>${govde}</body></html>`,
      });
    }
    await yol.fulfill({ contentType: TUR[pathname.split('.').pop()], body: await readFile(new URL(`..${pathname}`, import.meta.url)) });
  });
  const s = await baglam.newPage();
  await s.goto('http://tarz.test/');
  await s.evaluate(() => document.fonts.ready);
  const cdp = await baglam.newCDPSession(s);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  for (const w of [400, 600, 700]) {
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `#a${w}` });
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    // Yedek yazıya düşen tek harf bile olsa listede paketin olmayan bir yüz görünür.
    assert.deepEqual(fonts.filter((f) => !f.isCustomFont || !/Plex ?Sans ?Cond/i.test(f.familyName + f.postScriptName)), [], String(w));
    assert.equal(fonts.reduce((t, f) => t + f.glyphCount, 0), METIN.length, String(w));
  }
  await baglam.close();
});

const ARALIK = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';

async function olc(ad, genislik, { dokunma = false, aralik = false } = {}) {
  const baglam = await tarayici.newContext({ viewport: { width: genislik, height: 700 }, ...(dokunma ? { hasTouch: true, isMobile: true } : {}) });
  await baglam.route('**/*', async (yol) => {
    const { pathname } = new URL(yol.request().url());
    if (pathname === '/') return yol.fulfill({ contentType: 'text/html; charset=utf-8', body: sayfa(ustBilgiler[ad]) });
    try {
      await yol.fulfill({ contentType: TUR[pathname.split('.').pop()], body: await readFile(new URL(`..${pathname}`, import.meta.url)) });
    } catch {
      await yol.fulfill({ status: 404, body: '' });
    }
  });
  const s = await baglam.newPage();
  await s.goto('http://tarz.test/');
  if (aralik) await s.addStyleTag({ content: ARALIK });
  await s.evaluate(() => document.fonts.ready);
  const sonuc = await s.evaluate(() => {
    const gorunen = [...document.querySelectorAll('header a, header button')].filter((e) => e.getClientRects().length > 0);
    const kutu = (e) => e.getBoundingClientRect();
    const eylem = document.querySelector('.as-ustbilgi__eylem');
    return {
      yukseklik: kutu(document.querySelector('header')).height,
      satirlar: [...document.querySelectorAll('header .as-ustbilgi')].map((e) => kutu(e).height),
      disarida: gorunen.filter((e) => kutu(e).left < -0.5 || kutu(e).right > innerWidth + 0.5).map((e) => e.textContent),
      kucuk: gorunen.filter((e) => kutu(e).height < 43.5).map((e) => e.textContent),
      tasma: document.documentElement.scrollWidth - innerWidth,
      // Kaydırma kabı olmasın: menü keserek ya da kaydırarak değil sararak sığar.
      kayan: [...document.querySelectorAll('header .as-menu')].filter((e) => getComputedStyle(e).overflowX !== 'visible').length,
      eylem: eylem ? eylem.getClientRects().length > 0 : null,
      genelSatirda: new Set([...document.querySelectorAll('.as-ustbilgi:first-child :is(.as-ad, .as-menu a)')].map((e) => Math.round(kutu(e).top))).size,
    };
  });
  await baglam.close();
  return sonuc;
}

test('iki satır: yükseklik sınırları; genel satır alçak; bağlantılar 44 px; yana taşma yok', { skip: atla }, async () => {
  for (const [genislik, sinir] of [[1366, 112], [820, 112], [390, 120], [360, 124], [320, 168]]) {
    const o = await olc('iki', genislik, { dokunma: genislik < 500 });
    assert.ok(o.yukseklik <= sinir, `${genislik}: ${o.yukseklik} px > ${sinir}`);
    assert.deepEqual([o.disarida, o.kucuk, o.tasma, o.kayan], [[], [], 0, 0], `${genislik}`);
    if (genislik >= 360) {
      assert.equal(o.satirlar[0], 44, `${genislik}: genel satır`);
      assert.equal(o.genelSatirda, 1, `${genislik}: ad ve üç bağlantı tek satır`);
    }
  }
});

test('tek satır: genel satır bugünkü boyunda', { skip: atla }, async () => {
  for (const [genislik, boy] of [[1366, 63], [820, 61], [390, 45]]) {
    const o = await olc('tek', genislik, { dokunma: genislik < 500 });
    assert.ok(Math.abs(o.yukseklik - boy) <= 1, `${genislik}: ${o.yukseklik} px`);
  }
});

test('metin aralığı artırılınca (WCAG 1.4.12) menü sarar: 320 ve 390’da hiçbir bağlantı dışarıda değil', { skip: atla }, async () => {
  for (const ad of ['iki', 'tek']) {
    for (const genislik of [320, 390]) {
      const o = await olc(ad, genislik, { dokunma: true, aralik: true });
      assert.deepEqual([o.disarida, o.tasma, o.kayan], [[], 0, 0], `${ad} ${genislik}`);
    }
  }
});

test('%200 ve %300 yakınlaştırma (683, 455 px): ürünün eylemi görünür; telefonda gizli', { skip: atla }, async () => {
  for (const genislik of [683, 455]) {
    const o = await olc('iki', genislik);
    assert.equal(o.eylem, true, `${genislik}`);
    assert.deepEqual([o.disarida, o.tasma], [[], 0], `${genislik}`);
  }
  for (const genislik of [390, 430]) assert.equal((await olc('iki', genislik, { dokunma: true })).eylem, false, `${genislik}`);
});

/* ------------------------------------------------------------------ tek tarz: parçaların tarayıcıdaki hâli */

/** Verilen gövdeyi paketin stilleriyle açar; `islem(sayfa)` sonucunu döndürür. */
async function ac(govde, islem, { genislik = 1366, yukseklik = 700, koyu = false, urun = 'cizelge', betik = [], ek = {} } = {}) {
  const baglam = await tarayici.newContext({ viewport: { width: genislik, height: yukseklik }, ...ek });
  await baglam.route('**/*', async (yol) => {
    const { pathname } = new URL(yol.request().url());
    if (pathname === '/') {
      return yol.fulfill({
        contentType: 'text/html; charset=utf-8',
        body:
          `<!doctype html><html lang="tr"${koyu ? ' data-tema="koyu"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
          `<link rel="stylesheet" href="/css/hepsi.css"><link rel="stylesheet" href="/css/urun/${urun}.css"></head>` +
          `<body>${govde}${betik.map((b) => `<script src="/js/${b}"></script>`).join('')}</body></html>`,
      });
    }
    try {
      await yol.fulfill({ contentType: TUR[pathname.split('.').pop()], body: await readFile(new URL(`..${pathname}`, import.meta.url)) });
    } catch {
      await yol.fulfill({ status: 404, body: '' });
    }
  });
  const s = await baglam.newPage();
  await s.goto('http://tarz.test/');
  await s.evaluate(() => document.fonts.ready);
  try {
    return await islem(s);
  } finally {
    await baglam.close();
  }
}

/** Seçilen ögelerin hesaplanmış stilleri. */
const stil = (s, secici, ozellikler) =>
  s.$$eval(secici, (ogeler, adlar) => ogeler.map((o) => Object.fromEntries(adlar.map((a) => [a, getComputedStyle(o)[a]]))), ozellikler);

/** `rgb(…)` → `#rrggbb`; koyu.test’teki belirteç değerleriyle karşılaştırmak için. */
const hex = (rgb) => `#${rgb.match(/\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`;

const tonlar = (tema) => temalar({ acik: {}, koyu: {} })[tema];

test('kart: zemin belirler (beyaz bantta araç zeminli ve gölgesiz, masa ve araçta beyaz); --duz ve --yuksek ezer', { skip: atla }, async () => {
  const kart = (bant, ek = '') => `<section class="as-bolum ${bant}"><div class="as-kagit ${ek}"><p>x <a href="#y">y</a></p></div></section>`;
  const govde =
    kart('') + kart('as-bolum--masa') + kart('as-bolum--arac') + kart('', 'as-kagit--yuksek') + kart('as-bolum--masa', 'as-kagit--duz') +
    '<div class="as-akis"><div class="as-kagit"><p>x</p></div></div><div class="as-kagit"><p>bandın dışında</p></div>';
  for (const tema of ['acik', 'koyu']) {
    const d = tonlar(tema);
    const k = await ac(govde, (s) => stil(s, '.as-kagit', ['backgroundColor', 'boxShadow', 'borderTopColor', 'borderTopWidth', 'paddingTop']), { koyu: tema === 'koyu' });
    const ozet = k.map((o) => [hex(o.backgroundColor), o.boxShadow === 'none' ? 'düz' : 'gölgeli']);
    assert.deepEqual(ozet, [
      [d['--as-arac'], 'düz'],
      [d['--as-kagit'], 'gölgeli'],
      [d['--as-kagit'], 'gölgeli'],
      [d['--as-kagit'], 'gölgeli'],
      [d['--as-arac'], 'düz'],
      [d['--as-arac'], 'düz'],
      [d['--as-kagit'], 'gölgeli'],
    ], tema);
    // Tek imza: 1 px --as-cizgi kenar ve 24 px iç boşluk.
    for (const o of k) assert.deepEqual([hex(o.borderTopColor), o.borderTopWidth, o.paddingTop], [d['--as-cizgi'], '1px', '24px'], tema);
  }
});

test('kart: ürün ve form kartı geniş ekranda 32 px, dar ekranda 24 px; 48 px yok', { skip: atla }, async () => {
  const govde = '<div class="as-kagit as-kagit--genis-ic">a</div><div class="as-kagit as-kagit--genis">b</div>';
  for (const [genislik, bosluk] of [[1366, '32px'], [390, '24px']]) {
    const k = await ac(govde, (s) => stil(s, '.as-kagit', ['paddingTop']), { genislik });
    assert.deepEqual(k.map((o) => o.paddingTop), [bosluk, bosluk], `${genislik}`);
  }
});

test('başlığın altı tek ölçü: h2 24 px (okuma akışında 16), h3 8 px', { skip: atla }, async () => {
  const bolum = (sinif, ic) => `<div class="${sinif}"${sinif ? ` data-ornek="${sinif}"` : ' data-ornek="düz"'}>${ic}</div>`;
  const icerik = '<h2>Başlık</h2><p>Metin</p><h3>Alt başlık</h3><p>Metin</p>';
  const govde =
    ['', 'as-yigin', 'as-yigin as-yigin--genis', 'as-yigin as-yigin--dar', 'as-yigin as-ortali', 'as-kagit'].map((s) => bolum(s, icerik)).join('') +
    '<div class="as-akis"><section data-ornek="akış">' + icerik + '</section><section class="as-yigin" data-ornek="akış yığın">' + icerik + '</section></div>';
  const olcum = await ac(govde, (s) =>
    s.$$eval('[data-ornek]', (kaplar) =>
      kaplar.map((k) => {
        const bosluk = (b) => Math.round(b.nextElementSibling.getBoundingClientRect().top - b.getBoundingClientRect().bottom);
        return [k.dataset.ornek, bosluk(k.querySelector('h2')), bosluk(k.querySelector('h3'))];
      }),
    ),
  );
  for (const [ornek, h2, h3] of olcum) assert.deepEqual([h2, h3], [ornek.startsWith('akış') ? 16 : 24, 8], ornek);
});

test('madde imi tek ve dolu; iç içe listede de', { skip: atla }, async () => {
  const govde = '<ul><li>a<ul><li>b</li></ul></li></ul><ol><li><ul><li>c</li></ul></li></ol><ul class="as-liste-sik"><li>d</li><li>e</li></ul>';
  const [tur, sik] = await ac(govde, async (s) => [
    await stil(s, 'ul', ['listStyleType']),
    await stil(s, '.as-liste-sik > li + li', ['marginTop', 'lineHeight']),
  ]);
  assert.deepEqual(tur.map((t) => t.listStyleType), ['disc', 'disc', 'disc', 'disc']);
  assert.deepEqual(sik, [{ marginTop: '4px', lineHeight: '23.4px' }]);
});

const KONTROLLER =
  '<a id="bag" href="#x">bağlantı</a><div class="as-ustbilgi"><ul class="as-menu"><li><a href="#m">Menü</a></li></ul>' +
  '<div class="as-tema"><button class="as-tema__secenek" aria-pressed="true">Açık renk</button><button class="as-tema__secenek" aria-pressed="false">Koyu renk</button></div></div>' +
  '<div class="as-altbilgi__tema"><div class="as-tema" id="alt-tema"><button class="as-tema__secenek" aria-pressed="true">Açık renk</button><button class="as-tema__secenek" aria-pressed="false">Koyu renk</button></div></div>' +
  '<div class="as-sss"><details><summary>Soru</summary><p>Yanıt</p></details></div><input class="as-girdi" aria-label="g"><button class="as-dugme">Düğme</button>';
const KONTROL = ['#bag', '.as-menu a', '.as-tema__secenek', '.as-sss summary', '.as-girdi', '.as-dugme'];

test('her kontrolün geçişi 150 ms; hareketi azaltta 0', { skip: atla }, async () => {
  for (const [hareket, beklenen] of [['no-preference', '0.15s'], ['reduce', '0s']]) {
    const sureler = await ac(KONTROLLER, async (s) => {
      const hepsi = [];
      for (const secici of KONTROL) {
        const [o] = await stil(s, secici, ['transitionDuration', 'transitionProperty']);
        assert.match(o.transitionProperty, /background-color/, secici);
        hepsi.push(...new Set(o.transitionDuration.split(', ')));
      }
      return hepsi;
    }, { ek: { reducedMotion: hareket } });
    assert.deepEqual(sureler, KONTROL.map(() => beklenen), hareket);
  }
});

test('basılı hâl: bağlantı, menü, soru satırı ve tema seçeneği cevap verir; yalnız düğme iner', { skip: atla }, async () => {
  await ac(KONTROLLER, async (s) => {
    for (const secici of ['#bag', '.as-menu a', '.as-sss summary', '.as-ustbilgi .as-tema__secenek >> nth=1', '#alt-tema .as-tema__secenek >> nth=1', '.as-dugme']) {
      const oge = s.locator(secici).first();
      const hal = () => oge.evaluate((o) => [getComputedStyle(o).backgroundColor, getComputedStyle(o).transform]);
      const once = await hal();
      await oge.hover();
      await s.waitForTimeout(250);
      await s.mouse.down();
      await s.waitForTimeout(250); // geçiş 150 ms
      const basili = await hal();
      await s.mouse.move(0, 690);
      await s.mouse.up();
      assert.notEqual(basili[0], once[0], `${secici}: zemin`);
      assert.equal(basili[1] !== 'none', secici === '.as-dugme', `${secici}: iniş`);
    }
  }, { ek: { reducedMotion: 'no-preference' } });
});

test('tema düğmesi: üstte çerçevesiz, altta çerçeveli; geçerli seçenek mürekkeptir ve ✓ taşır', { skip: atla }, async () => {
  for (const tema of ['acik', 'koyu']) {
    const d = tonlar(tema);
    const [ust, alt, secili, isaret] = await ac(KONTROLLER, async (s) => [
      (await stil(s, '.as-ustbilgi .as-tema', ['borderTopColor', 'backgroundColor']))[0],
      (await stil(s, '#alt-tema', ['borderTopColor']))[0],
      await stil(s, '.as-tema__secenek[aria-pressed="true"]', ['backgroundColor', 'color']),
      await s.$$eval('.as-tema__secenek[aria-pressed="true"]', (o) => o.map((e) => getComputedStyle(e, '::before').visibility)),
    ], { koyu: tema === 'koyu' });
    assert.deepEqual(ust, { borderTopColor: 'rgba(0, 0, 0, 0)', backgroundColor: 'rgba(0, 0, 0, 0)' }, tema);
    assert.equal(hex(alt.borderTopColor), d['--as-kenar'], tema);
    assert.deepEqual([secili[0].backgroundColor, hex(secili[0].color)], ['rgba(0, 0, 0, 0)', d['--as-metin']], tema);
    assert.deepEqual([hex(secili[1].backgroundColor), hex(secili[1].color)], [d['--as-metin'], d['--as-kagit']], tema);
    assert.deepEqual(isaret, ['visible', 'visible']);
  }
});

test('not: şerit düz iner; menü yazısı adla aynı hizada', { skip: atla }, async () => {
  const [not] = await ac('<p class="as-not">x</p>', (s) => stil(s, '.as-not', ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius']));
  assert.deepEqual(Object.values(not), ['0px', '8px', '0px', '8px']);
  const govde = '<div class="as-ustbilgi"><div class="as-sayfa as-ustbilgi__ic"><a class="as-ad" href="#">ASDers</a><nav><ul class="as-menu"><li><a href="#">Menü</a></li></ul></nav></div></div>';
  const [menu] = await ac(govde, (s) => stil(s, '.as-menu a', ['borderTopWidth', 'borderBottomWidth', 'borderTopColor']));
  assert.deepEqual(menu, { borderTopWidth: '3px', borderBottomWidth: '3px', borderTopColor: 'rgba(0, 0, 0, 0)' });
});

const simge = await bilesen(oku('astro/Simge.astro'), 'Simge');

test('simge: 24 px, sözün solunda 8 px, yazının renginde; zorlanmış renkte de görünür', { skip: atla }, async () => {
  const govde =
    `<p id="duz">${simge({ ad: 'bilgi' })}Bilgi</p><button class="as-dugme">${simge({ ad: 'yazici' })}<span>Yazdır</span></button>` +
    `<p class="as-simgeli" style="max-width:14rem">${simge({ ad: 'kilit' })}<span>Bilgileriniz bu bilgisayarda kalır, dışarı gitmez.</span></p>`;
  for (const zorlu of ['none', 'active']) {
    const olcum = await ac(govde, (s) =>
      s.$$eval('.as-simge', (hepsi) =>
        hepsi.map((o) => {
          const k = o.getBoundingClientRect();
          const soz = document.createRange();
          soz.selectNodeContents(o.nextSibling);
          const ilk = soz.getClientRects()[0];
          return {
            boy: [k.width, k.height],
            aralik: Math.round(ilk.left - k.right),
            ortaFarki: Math.abs((k.top + k.bottom) / 2 - (ilk.top + ilk.bottom) / 2),
            renk: getComputedStyle(o).stroke === getComputedStyle(o.parentElement).color,
            gorunur: getComputedStyle(o).stroke !== getComputedStyle(document.body).backgroundColor,
          };
        }),
      ),
      { ek: { forcedColors: zorlu } },
    );
    for (const [i, o] of olcum.entries()) {
      assert.deepEqual([o.boy, o.aralik, o.renk, o.gorunur], [[24, 24], 8, true, true], `${zorlu} ${i}`);
      assert.ok(o.ortaFarki <= 3, `${zorlu} ${i}: ${o.ortaFarki} px`);
    }
  }
});

const icindekiler = await bilesen(oku('astro/Icindekiler.astro'), 'Icindekiler');

test('içindekiler: çizgisiz bağlantılar, kaydırınca bulunulan bölüm solda 3 px vurgu ve 600', { skip: atla }, async () => {
  const bolumler = ['a', 'b', 'c', 'd'];
  const govde =
    '<div class="as-sayfa as-yanli">' +
    icindekiler({ baglar: bolumler.map((b) => ({ yol: `#${b}`, ad: `Bölüm ${b}` })) }) +
    `<div>${bolumler.map((b, i) => `<section id="${b}" style="height:${i === 3 ? 120 : 900}px"><h2>Bölüm ${b}</h2></section>`).join('')}</div></div>`;
  await ac(govde, async (s) => {
    const secili = () => s.$$eval('.as-icindekiler a[aria-current="location"]', (o) => o.map((a) => a.getAttribute('href')));
    const bekle = async (beklenen) => {
      await s.waitForFunction((h) => document.querySelector('.as-icindekiler a[aria-current]')?.getAttribute('href') === h, beklenen, { timeout: 3000 });
      assert.deepEqual(await secili(), [beklenen]);
    };
    await bekle('#a');
    await s.evaluate(() => document.querySelector('#c').scrollIntoView({ behavior: 'instant' }));
    await bekle('#c');
    await s.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await bekle('#d');
    await s.evaluate(() => document.querySelector('#b').scrollIntoView({ behavior: 'instant' }));
    await bekle('#b');
    await s.waitForTimeout(250); // renk geçişi 150 ms
    const [sec, diger] = await stil(s, '.as-icindekiler a:is([href="#b"], [href="#c"])', ['borderLeftColor', 'borderLeftWidth', 'fontWeight', 'textDecorationLine', 'height']);
    assert.deepEqual([hex(sec.borderLeftColor), sec.borderLeftWidth, sec.fontWeight, sec.textDecorationLine], [temalar(urunler.find((u) => u.ad === 'cizelge')).acik['--as-vurgu'], '3px', '600', 'none']);
    assert.deepEqual([diger.borderLeftColor, diger.fontWeight, diger.textDecorationLine], ['rgba(0, 0, 0, 0)', '400', 'none']);
    assert.ok(Number.parseFloat(sec.height) >= 44);
  }, { betik: ['icindekiler.js'] });
});

test('içindekiler: betik yoksa düz liste, hiçbir bağlantı işaretli değil', { skip: atla }, async () => {
  const govde = icindekiler({ baglar: [{ yol: '#a', ad: 'A' }] }) + '<section id="a"><h2>A</h2></section>';
  assert.equal(await ac(govde, (s) => s.$$eval('[aria-current]', (o) => o.length)), 0);
});

test('dar kapta büyük düğme küçülür (18 px, 48 px korunur); geniş kapta ve ortalı sütunda büyük kalır', { skip: atla }, async () => {
  const dugme = '<p><button class="as-dugme as-dugme--birincil as-dugme--buyuk">Örnek haftayı deneyin</button></p>';
  const govde =
    `<div style="width:17rem"><div class="as-kagit" id="dar">${dugme}</div></div>` +
    `<div style="width:30rem"><div class="as-kagit" id="genis">${dugme}</div></div>` +
    `<div class="as-kap" id="kap" style="width:16rem">${dugme}</div>` +
    `<div class="as-yigin as-ortali"><div class="as-kagit" id="ortali">${dugme}</div></div>`;
  const olcum = await ac(govde, (s) =>
    s.$$eval('[id] .as-dugme', (d) =>
      d.map((o) => [o.closest('[id]').id, getComputedStyle(o).fontSize, Math.round(o.getBoundingClientRect().height), o.closest('[id]').getBoundingClientRect().width > 100]),
    ),
  );
  assert.deepEqual(olcum, [['dar', '18px', 48, true], ['genis', '21px', 56, true], ['kap', '18px', 48, true], ['ortali', '21px', 56, true]]);
});

test('tablo: tek biçim (12/16 px, 2 px başlık çizgisi, zebra yok); sığmazsa sarmal kayar ve odaklanır', { skip: atla }, async () => {
  const gunler = ['Pazartesi', 'Çarşamba', 'Perşembe', 'Cumartesi'];
  const satir = `<tr><th scope="row">On ikinci sınıf</th>${gunler.map(() => '<td>Matematik</td>').join('')}</tr>`;
  const govde = `<div class="as-tablo-kap" tabindex="0" role="region" aria-label="Haftalık dersler"><table class="as-tablo"><thead><tr><td></td>${gunler.map((g) => `<th>${g}</th>`).join('')}</tr></thead><tbody>${satir.repeat(3)}</tbody></table></div>`;
  await ac(govde, async (s) => {
    const [hucre] = await stil(s, 'tbody td', ['paddingTop', 'paddingLeft', 'borderBottomWidth']);
    assert.deepEqual(hucre, { paddingTop: '12px', paddingLeft: '16px', borderBottomWidth: '1px' });
    assert.deepEqual((await stil(s, 'thead :is(th, td)', ['borderBottomWidth'])).map((o) => o.borderBottomWidth), Array(5).fill('2px'));
    assert.equal(new Set((await stil(s, 'tbody tr', ['backgroundColor'])).map((o) => o.backgroundColor)).size, 1);
    const tasma = await s.evaluate(() => {
      const kap = document.querySelector('.as-tablo-kap');
      return [kap.scrollWidth > kap.clientWidth, document.documentElement.scrollWidth - innerWidth];
    });
    assert.deepEqual(tasma, [true, 0]);
    await s.keyboard.press('Tab');
    assert.equal(await s.evaluate(() => document.activeElement.className), 'as-tablo-kap');
    await s.keyboard.press('ArrowRight');
    await s.waitForFunction(() => document.querySelector('.as-tablo-kap').scrollLeft > 0);
  }, { genislik: 320 });
});

test('form: açılır listede paketin oku, alanlar arası 24 px; robot sözü kutu gelince kalkar; hatalı alan ölçüleri', { skip: atla }, async () => {
  const kabuk = await bilesen(oku('astro/FormKabugu.astro'), 'FormKabugu');
  const alan = await bilesen(oku('astro/Alan.astro'), 'Alan');
  const govde = `<div class="as-bolum">${kabuk(
    { uc: '/x', kimlik: 'i', durumlar: [], siteAnahtari: 'k', metinler: { dugme: 'Gönder', gonderiliyor: '…', balKovasi: 'b' } },
    {
      default:
        alan({ ad: 'tur', kimlik: 'tur', etiket: 'Kurum türü', tur: 'secim', secenekler: [['', 'Seçin']] }) +
        alan({ ad: 'ad', kimlik: 'ad', etiket: 'Adınız', denetim: 'metin', bos: 'Adınızı yazmadınız.' }),
    },
  )}</div>`;
  await ac(govde, async (s) => {
    const [liste] = await stil(s, 'select', ['appearance', 'backgroundImage', 'paddingRight']);
    assert.equal(liste.appearance, 'none');
    assert.match(liste.backgroundImage, /linear-gradient/);
    assert.equal(liste.paddingRight, '48px');
    const ara = await s.$$eval('.as-alan', ([a, b]) => Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom));
    assert.equal(ara, 24);
    const soz = s.locator('.as-robot-yeri');
    assert.equal(await soz.isVisible(), true);
    assert.equal(await soz.evaluate((o) => getComputedStyle(o).fontSize), '18px');
    await s.evaluate(() => document.querySelector('.cf-turnstile').insertAdjacentHTML('beforeend', '<div></div>'));
    assert.equal(await soz.isVisible(), false);
    const hata = await s.evaluate(() => {
      const girdi = document.querySelector('#ad');
      const kutu = document.querySelector('#ad-hata');
      girdi.setAttribute('aria-invalid', 'true');
      kutu.textContent = girdi.dataset.bos;
      kutu.hidden = false;
      const stil = getComputedStyle(kutu);
      return { boy: stil.fontSize, agirlik: stil.fontWeight, ara: Math.round(kutu.getBoundingClientRect().top - girdi.getBoundingClientRect().bottom) };
    });
    assert.deepEqual(hata, { boy: '18px', agirlik: '600', ara: 8 });
    await s.hover('#ad');
    await s.waitForTimeout(250);
    assert.equal(hex((await stil(s, '#ad', ['borderTopColor']))[0].borderTopColor), tonlar('acik')['--as-engel'], 'hatalı kenar üstündeyken de kalır');
  });
});

test('yazdırma: düğme basılmaz, kart ve tablo satırı bölünmez, koyu seçiliyken de açık renk', { skip: atla }, async () => {
  const govde =
    '<main class="as-bolum"><h2>Başlık</h2><div class="as-kagit"><p>Kart</p><p><a class="as-dugme" href="#a">Tarayıcıda aç</a></p></div>' +
    '<figure class="as-ekran"><img src="/ornek/gorsel.svg" alt="x" loading="lazy" width="56" height="40"></figure><table class="as-tablo"><tbody><tr><td>x</td></tr></tbody></table></main>';
  await ac(govde, async (s) => {
    await s.emulateMedia({ media: 'print' });
    assert.equal(await s.locator('.as-dugme').isVisible(), false);
    for (const secici of ['figure', '.as-kagit', 'tr']) assert.equal((await stil(s, secici, ['breakInside']))[0].breakInside, 'avoid', secici);
    assert.equal((await stil(s, 'h2', ['breakAfter']))[0].breakAfter, 'avoid');
    assert.equal(hex((await stil(s, 'body', ['color']))[0].color), tonlar('acik')['--as-metin']);
    await s.evaluate(() => dispatchEvent(new Event('beforeprint')));
    assert.equal(await s.locator('img').evaluate((g) => g.loading), 'eager');
    assert.ok((await s.pdf()).length > 1000);
  }, { koyu: true, betik: ['yazdir.js'] });
});
