// Üst bilginin yerleşimi gerçek tarayıcıda ölçülür: iki satırın boyu, metin aralığı artırılınca (WCAG 1.4.12)
// hiçbir bağlantının dışarıda kalmaması, büyük yakınlaştırmada ürün eyleminin görünmesi. Görünmez tarayıcı; sayfa
// ve dosyalar diskten verilir, ağa istek gitmez. Tarayıcı yoksa (playwright-core tarayıcı indirmez) atlanır;
// CI’de kurulu Chrome kullanılır ve atlanmaz.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, test } from 'node:test';
import { chromium } from 'playwright-core';
import { bilesen } from './astro-ciz.mjs';
import { oku } from './renk.mjs';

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
