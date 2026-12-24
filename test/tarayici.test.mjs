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
      tema: [...document.querySelectorAll('header .as-tema')]
        .filter((e) => e.getClientRects().length > 0)
        .map((e) => {
          const dugmeler = [...e.querySelectorAll('button')];
          return {
            sol: kutu(e).left,
            sag: kutu(e).right,
            boylar: dugmeler.map((d) => [kutu(d).width, kutu(d).height]),
            // Görünen söz: 1 px’e kırpılmış uzun ad sayılmaz.
            sozler: dugmeler.map((d) => [...d.querySelectorAll('.as-tema__uzun, .as-tema__kisa')].filter((x) => kutu(x).width > 2).map((x) => x.textContent).join('+')),
            adlar: dugmeler.map((d) => d.querySelector('.as-tema__uzun').textContent),
          };
        }),
      marka: (() => {
        const ad = document.querySelector('header .as-ad--ust');
        const im = document.createElement('span');
        im.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        ad.append(im);
        const taban = im.getBoundingClientRect().bottom;
        im.remove();
        return { boy: getComputedStyle(ad).fontSize, sol: kutu(ad).left, taban: Math.round(taban * 10) / 10 };
      })(),
    };
  });
  await baglam.close();
  return sonuc;
}

test('iki satır: yükseklik sınırları; genel satır alçak; bağlantılar 44 px; yana taşma yok', { skip: atla }, async () => {
  // 0.5.0 sınırları (112, 112, 120, 124, 168) artı en çok 8 px: tema düğmesi her genişlikte üstte.
  for (const [genislik, sinir] of [[1366, 120], [820, 120], [390, 128], [360, 132], [320, 176]]) {
    const o = await olc('iki', genislik, { dokunma: genislik < 500 });
    assert.ok(o.yukseklik <= sinir, `${genislik}: ${o.yukseklik} px > ${sinir}`);
    assert.deepEqual([o.disarida, o.kucuk, o.tasma, o.kayan], [[], [], 0, 0], `${genislik}`);
    if (genislik >= 360) {
      // Geniş ekranda genel satırın üstünde tek satırlı üst bilgininkiyle aynı 8 px vardır.
      assert.equal(o.satirlar[0], genislik >= 704 ? 52 : 44, `${genislik}: genel satır`);
      assert.equal(o.genelSatirda, 1, `${genislik}: ad ve üç bağlantı tek satır`);
    }
  }
});

test('tek satır: genel satır alçak; telefonda ad ve tema düğmesi üstte, menü altında', { skip: atla }, async () => {
  for (const [genislik, boy] of [[1366, 61], [820, 61], [683, 45], [390, 89], [320, 89]]) {
    const o = await olc('tek', genislik, { dokunma: genislik < 500 });
    assert.ok(Math.abs(o.yukseklik - boy) <= 1, `${genislik}: ${o.yukseklik} px`);
    assert.deepEqual([o.disarida, o.kucuk, o.tasma, o.kayan], [[], [], 0, 0], `${genislik}`);
  }
});

test('tema düğmesi her genişlikte ve büyütmede üstte, tek kopya, 44 px; 64rem altında kısa sözle', { skip: atla }, async () => {
  for (const ad of ['iki', 'tek']) {
    // 1097 ve 780: 1920 ve 1366’da %175; 683 ve 455: %200 ve %300.
    for (const genislik of [1440, 1366, 1097, 1024, 1023, 820, 780, 683, 576, 575, 455, 390, 360, 356, 355, 320]) {
      for (const aralik of [false, true]) {
        const o = await olc(ad, genislik, { dokunma: genislik < 500, aralik });
        const yer = `${ad} ${genislik}${aralik ? ' metin aralığı' : ''}`;
        assert.equal(o.tema.length, 1, yer);
        assert.deepEqual(o.tema[0].sozler, genislik >= 1024 ? ['Açık renk', 'Koyu renk'] : ['Açık', 'Koyu'], yer);
        // Ekran okuyucudaki ad her zaman tamdır.
        assert.deepEqual(o.tema[0].adlar, ['Açık renk', 'Koyu renk'], yer);
        assert.ok(o.tema[0].boylar.every(([g, y]) => g >= 43.5 && y >= 43.5), `${yer}: ${o.tema[0].boylar}`);
        assert.ok(o.tema[0].sol >= 0 && o.tema[0].sag <= genislik + 0.5, yer);
        assert.deepEqual([o.disarida, o.tasma], [[], 0], yer);
      }
    }
  }
});

test('"ASDers" tek satırlı ve iki satırlı üst bilgide aynı boyda, aynı yerde ve aynı taban çizgisinde', { skip: atla }, async () => {
  for (const genislik of [1440, 1366, 820, 780, 683, 390, 360, 320]) {
    const [iki, tek] = [await olc('iki', genislik), await olc('tek', genislik)];
    assert.equal(iki.marka.boy, '21px', `${genislik}`);
    assert.deepEqual(iki.marka, tek.marka, `${genislik}`);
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
  '<a id="bag" href="#x">bağlantı</a><div class="as-ustbilgi"><ul class="as-menu"><li><a href="#m">Menü</a></li></ul>' + tema() + '</div>' +
  `<div class="as-altbilgi__tema">${tema({ class: 'alt-tema' })}</div>` +
  '<div class="as-sss"><details><summary>Soru</summary><p>Yanıt</p></details></div><div class="as-acilir"><button type="button" class="as-acilir__dugme">Bölüm</button></div>' +
  '<input class="as-girdi" aria-label="g"><button class="as-dugme">Düğme</button>';
const KONTROL = ['#bag', '.as-menu a', '.as-tema__yuz', '.as-sss summary', '.as-acilir__dugme', '.as-girdi', '.as-dugme'];
// Tema düğmesi betik bağlanana kadar gizlidir: betikle açılır.
const KONTROL_BETIGI = { betik: ['tema.js'] };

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
    }, { ...KONTROL_BETIGI, ek: { reducedMotion: hareket } });
    assert.deepEqual(sureler, KONTROL.map(() => beklenen), hareket);
  }
});

test('basılı hâl: bağlantı, menü, soru satırı ve tema seçeneği cevap verir; yalnız düğme iner', { skip: atla }, async () => {
  await ac(KONTROLLER, async (s) => {
    for (const secici of ['#bag', '.as-menu a', '.as-sss summary', '.as-acilir__dugme', '.as-ustbilgi .as-tema__secenek:nth-of-type(2) > .as-tema__yuz', '.alt-tema .as-tema__secenek:nth-of-type(2) > .as-tema__yuz', '.as-dugme']) {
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
  }, { ...KONTROL_BETIGI, ek: { reducedMotion: 'no-preference' } });
});

test('tema düğmesi: üstte ve altta aynı bölmeli parça; geçerli seçenek mürekkeple dolu ve ✓ taşır', { skip: atla }, async () => {
  for (const tema of ['acik', 'koyu']) {
    const d = tonlar(tema);
    const [kutular, yuzler, isaret] = await ac(KONTROLLER, async (s) => {
      await s.waitForTimeout(250); // geçiş 150 ms
      return [
        await s.$$eval('.as-tema', (o) =>
          o.map((e) => {
            const c = getComputedStyle(e, '::before');
            return [c.borderTopColor, c.borderTopWidth, c.borderTopLeftRadius, c.backgroundColor, e.getBoundingClientRect().height, e.getBoundingClientRect().width];
          }),
        ),
        await stil(s, '.as-tema__yuz', ['backgroundColor', 'color', 'borderTopLeftRadius']),
        await s.$$eval('.as-tema__yuz', (o) => o.map((e) => getComputedStyle(e, '::before').visibility)),
      ];
    }, { ...KONTROL_BETIGI, koyu: tema === 'koyu' });
    assert.deepEqual(kutular[0], kutular[1], `${tema}: üst ve alt aynı`);
    assert.deepEqual([hex(kutular[0][0]), kutular[0][1], kutular[0][2], hex(kutular[0][3])], [d['--as-kenar'], '1px', '8px', d['--as-kagit']], tema);
    const secili = tema === 'koyu' ? [1, 0] : [0, 1];
    const [dolu, bos] = secili.map((i) => yuzler[i]);
    assert.deepEqual([hex(dolu.backgroundColor), hex(dolu.color), dolu.borderTopLeftRadius], [d['--as-metin'], d['--as-kagit'], '5px'], tema);
    assert.deepEqual([bos.backgroundColor, hex(bos.color)], ['rgba(0, 0, 0, 0)', d['--as-metin']], tema);
    assert.deepEqual(secili.map((i) => isaret[i]), ['visible', 'hidden'], tema);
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

/* ------------------------------------------------------------------ 0.5.1: çerçeve, açılır bölüm, yazdırma */

const aygit = await bilesen(oku('astro/Aygit.astro'), 'Aygit');
const acilir = await bilesen(oku('astro/Acilir.astro'), 'Acilir');
const gonder = await bilesen(oku('astro/BaglantiGonder.astro'), 'BaglantiGonder');

/** Sayfa noktalarının ekrandaki renkleri (`#rrggbb`): görüntü alınır, tarayıcının kendisinde okunur. */
async function renkler(s, noktalar) {
  const goruntu = (await s.screenshot({ fullPage: true })).toString('base64');
  return s.evaluate(async ([veri, noktalar]) => {
    const g = new Image();
    g.src = `data:image/png;base64,${veri}`;
    await g.decode();
    const tuval = document.createElement('canvas');
    Object.assign(tuval, { width: g.width, height: g.height });
    const c = tuval.getContext('2d');
    c.drawImage(g, 0, 0);
    return noktalar.map(([x, y]) => `#${[...c.getImageData(x, y, 1, 1).data.slice(0, 3)].map((n) => n.toString(16).padStart(2, '0')).join('')}`);
  }, [goruntu, noktalar]);
}

/** Kare köşeli, kasaya dayalı içerik: köşeden taşıyorsa bu renk kasanın üstünde görünür. */
const DOLGU = '<div style="width:20rem;max-width:100%;height:12rem;background:var(--as-engel)"></div>';

test('çerçeve: kare köşeli içerik kasanın yuvarlak köşesinden taşmaz (ekran, telefon; açık ve koyu)', { skip: atla }, async () => {
  const govde =
    `<div style="display:flex;gap:2rem;align-items:flex-start;padding:2rem">` +
    `<div style="width:30rem">${aygit({ tur: 'ekran' }, { default: DOLGU })}</div>${aygit({ tur: 'telefon', kaydir: false }, { default: DOLGU })}${aygit({ tur: 'telefon' }, { default: DOLGU.repeat(4) })}</div>`;
  for (const tema of ['acik', 'koyu']) {
    const d = tonlar(tema);
    await ac(govde, async (s) => {
      const olcum = await s.$$eval('.as-aygit', (o) =>
        o.map((e) => {
          const g = e.querySelector('.as-aygit__govde').getBoundingClientRect();
          const ic = e.querySelector('.as-aygit__ic').getBoundingClientRect();
          const c = getComputedStyle(e.querySelector('.as-aygit__govde'));
          return { kose: c.borderTopLeftRadius, kasa: c.borderLeftWidth, ic: { x: Math.round(ic.left), y: Math.round(ic.top), sag: Math.round(ic.right), alt: Math.round(Math.min(ic.bottom, g.bottom - 6)) }, ayak: e.children.length };
        }),
      );
      for (const o of olcum) assert.deepEqual([o.kose, o.kasa, o.ayak], ['14px', '6px', 1], tema);
      // İçeriğin dört köşesindeki piksel: kare köşe taşsaydı içerik rengi, kesildiyse kasa rengi okunurdu.
      const noktalar = olcum.flatMap(({ ic }) => [[ic.x, ic.y], [ic.sag - 1, ic.y], [ic.x, ic.alt - 1], [ic.sag - 1, ic.alt - 1]]);
      const orta = olcum.map(({ ic }) => [Math.round((ic.x + ic.sag) / 2), ic.y + 40]);
      const okunan = await renkler(s, [...noktalar, ...orta]);
      const icerik = okunan.slice(noktalar.length);
      assert.deepEqual(icerik, Array(3).fill(d['--as-engel']), `${tema}: içerik görünür`);
      assert.deepEqual(okunan.slice(0, noktalar.length).filter((r) => r === d['--as-engel']), [], `${tema}: köşede içerik`);
    }, { koyu: tema === 'koyu' });
  }
});

test('sahne: ekranın ve telefonun kasaları aynı alt çizgide; adlardan biri olmasa da', { skip: atla }, async () => {
  const ic = '<div style="height:20rem">x</div>';
  for (const adlar of [{}, { ekran: true }, { telefon: true }, { ekran: true, telefon: true }]) {
    const govde =
      '<div class="as-sahne">' +
      aygit({ tur: 'ekran', ad: 'Ekran', adGorunur: adlar.ekran === true }, { default: ic }) +
      aygit({ tur: 'telefon', ad: 'Telefon', adGorunur: adlar.telefon === true }, { default: ic }) +
      '</div>';
    const [ekran, telefon] = await ac(govde, (s) => s.$$eval('.as-aygit__govde', (o) => o.map((e) => [e.getBoundingClientRect().bottom, e.getBoundingClientRect().left])), { genislik: 1440 });
    assert.ok(Math.abs(ekran[0] - telefon[0]) < 0.6, `${JSON.stringify(adlar)}: ${ekran[0]} ${telefon[0]}`);
    assert.ok(ekran[1] < telefon[1], 'yan yana');
  }
});

const ACILIR =
  acilir({ ac: 'Kısaltmaları göster', kapa: 'Kısaltmaları gizle', id: 'k' }, { default: '<p>Matematik</p><p id="ic">Türkçe</p>' }).replace(/<script>[\s\S]*?<\/script>/, '') +
  '<details class="as-acilir"><summary>Satır</summary><p>Yanıt</p></details>';

test('açılır bölüm: dar ekranda `hidden="until-found"`, açıkken "gizle"; çapa ve sayfa içi arama açar; genişte düğme yok', { skip: atla }, async () => {
  const hal = (s) =>
    s.evaluate(() => {
      const d = document.querySelector('.as-acilir__dugme');
      const g = document.querySelector('#k');
      return [d.hidden, d.getAttribute('aria-expanded'), d.textContent.trim(), g.getAttribute('hidden'), getComputedStyle(g).contentVisibility === 'visible' && g.getBoundingClientRect().height > 0];
    });
  await ac(ACILIR, async (s) => {
    assert.deepEqual(await hal(s), [false, 'false', 'Kısaltmaları göster', 'until-found', false]);
    await s.click('.as-acilir__dugme');
    assert.deepEqual(await hal(s), [false, 'true', 'Kısaltmaları gizle', null, true]);
    await s.click('.as-acilir__dugme');
    assert.deepEqual(await hal(s), [false, 'false', 'Kısaltmaları göster', 'until-found', false]);
    // Tarayıcının araması gövdeye `beforematch` gönderir.
    await s.evaluate(() => document.querySelector('#k').dispatchEvent(new Event('beforematch')));
    assert.deepEqual(await hal(s), [false, 'true', 'Kısaltmaları gizle', null, true]);
    await s.click('.as-acilir__dugme');
    await s.evaluate(() => (location.hash = '#ic'));
    await s.waitForFunction(() => document.querySelector('.as-acilir__dugme').getAttribute('aria-expanded') === 'true');
    assert.deepEqual(await hal(s), [false, 'true', 'Kısaltmaları gizle', null, true]);
    // Aynı biçim: düğme satırı ile <summary> aynı ölçü ve yazıda; hedef 44 px’ten büyük.
    const [dugme, ozet] = await stil(s, '.as-acilir__dugme, details.as-acilir > summary', ['minHeight', 'fontSize', 'fontWeight', 'paddingLeft', 'display']);
    assert.deepEqual(dugme, ozet);
    assert.equal(dugme.minHeight, '60px');
    // Genişleyen ekranda düğme kalkar, içerik açık kalır.
    await s.setViewportSize({ width: 1366, height: 700 });
    await s.waitForFunction(() => document.querySelector('.as-acilir__dugme').hidden);
    assert.equal(await s.locator('#k').getAttribute('hidden'), null);
    assert.equal(await s.locator('.as-acilir__dugme').isVisible(), false);
  }, { genislik: 390, betik: ['acilir.js'] });
  // Betik yoksa her şey açıktır, düğme yoktur.
  const betiksiz = await ac(ACILIR, hal, { genislik: 390 });
  assert.deepEqual([betiksiz[0], betiksiz[3], betiksiz[4]], [true, null, true]);
});

test('yazdırma: kapalı yanıtlar ve bölümler basılır, sonra kapanır; künye yalnız kâğıtta', { skip: atla }, async () => {
  const govde =
    '<div class="as-sss"><details name="g"><summary>Bir</summary><p class="y">Yanıt bir</p></details><details name="g"><summary>İki</summary><p class="y">Yanıt iki</p></details></div>' +
    ACILIR + '<p class="as-baski-kunye"><span>ornek.example</span><span>ad@example.com</span></p>';
  await ac(govde, async (s) => {
    const olc = () =>
      s.evaluate(() => ({
        acik: [...document.querySelectorAll('details')].map((d) => d.open),
        yanit: [...document.querySelectorAll('.y, #k, details.as-acilir p')].map((e) => e.checkVisibility() && e.getBoundingClientRect().height > 0),
        kunye: document.querySelector('.as-baski-kunye').getClientRects().length,
        bolum: document.querySelector('#k').getAttribute('hidden'),
      }));
    const once = await olc();
    assert.deepEqual([once.acik, once.yanit, once.kunye, once.bolum], [[false, false, false], [false, false, false, false], 0, 'until-found']);
    // Tarayıcı yazdırırken bu olayları kendisi gönderir.
    await s.evaluate(() => {
      window.olaylar = [];
      for (const tur of ['beforeprint', 'afterprint']) addEventListener(tur, () => window.olaylar.push(tur));
    });
    await s.pdf();
    assert.deepEqual(await s.evaluate(() => window.olaylar), ['beforeprint', 'afterprint']);
    await s.evaluate(() => dispatchEvent(new Event('beforeprint')));
    await s.emulateMedia({ media: 'print' });
    const baski = await olc();
    assert.deepEqual([baski.acik, baski.yanit, baski.bolum], [[true, true, true], [true, true, true, true], null]);
    assert.ok(baski.kunye > 0);
    assert.equal(await s.locator('.as-acilir__dugme').isVisible(), false);
    await s.emulateMedia({ media: 'screen' });
    await s.evaluate(() => dispatchEvent(new Event('afterprint')));
    const sonra = await olc();
    assert.deepEqual([sonra.acik, sonra.kunye, sonra.bolum], [once.acik, 0, 'until-found']);
    assert.deepEqual(await s.$$eval('details[name]', (d) => d.map((x) => x.getAttribute('name'))), ['g', 'g']);
  }, { genislik: 390, betik: ['acilir.js', 'yazdir.js'] });
});

test('bağlantıyı gönder: düğme ve yollar arası boşluk eşit; kısa adres sola yaslı, ortalı sütunda ortalı', { skip: atla }, async () => {
  const kutu = gonder({ adres: 'https://ornek.example/urun/' }).replace(/<script>[\s\S]*?<\/script>/, '');
  // Site boşluğu kıssa da (dar ilk ekran) yollar aynı boşlukta kalır.
  for (const [stilEki, bosluk] of [['', 8], ['<style>.as-gonder{gap:4px}</style>', 4]]) {
    await ac(stilEki + kutu, async (s) => {
      await s.click('[data-gonder-dugme]');
      const [aralar, adres] = await s.evaluate(() => {
        const d = [...document.querySelectorAll('.as-gonder__dugme, .as-gonder__secenekler > *')].map((e) => e.getBoundingClientRect());
        const p = document.querySelector('.as-gonder__adres');
        const soz = document.createRange();
        soz.selectNodeContents(p);
        return [d.slice(1).map((k, i) => Math.round(k.top - d[i].bottom)), Math.round(soz.getClientRects()[0].left - document.querySelector('.as-gonder').getBoundingClientRect().left)];
      });
      assert.deepEqual(aralar, [bosluk, bosluk, bosluk]);
      assert.equal(adres, 0);
    }, { genislik: 390, betik: ['gonder.js'] });
  }
  const orta = await ac(`<div class="as-ortali">${kutu}</div>`, (s) => stil(s, '.as-gonder__adres', ['textAlign', 'alignSelf']), { genislik: 390 });
  assert.deepEqual(orta, [{ textAlign: 'center', alignSelf: 'center' }]);
});
