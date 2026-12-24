// Dil bağlantıları (astro/Diller.astro; UstBilgi ve AltBilgi `diller`) ve simge tema düğmesinin üst bilgideki hâli:
// işaretleme, verilmeyince değişmeyen çıktı, gerçek tarayıcıda (sıkı CSP) yerleşim, eşzamanlılık ve betiksiz hâl.
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { bilesen } from './astro-ciz.mjs';
import { oku } from './renk.mjs';
import { ac, atla, kapat } from './sayfa.mjs';

const ust = await bilesen(oku('astro/UstBilgi.astro'), 'UstBilgi');
const alt = await bilesen(oku('astro/AltBilgi.astro'), 'AltBilgi');
const tema = await bilesen(oku('astro/TemaDugmesi.astro'), 'TemaDugmesi');
after(kapat);

const DILLER = [
  { kisa: 'TR', ad: 'Türkçe', href: '/tr/', hreflang: 'tr', acik: true },
  { kisa: 'EN', ad: 'English', href: '/en/', hreflang: 'en' },
  { kisa: 'DE', ad: 'Deutsch', href: '/de/', hreflang: 'de' },
];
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
const ALT = { sutunlar: [{ baslik: 'ASDers', baglantilar: [{ ad: 'Künye', href: '/tr/kunye/' }] }], telif: '© 2026 ASDers' };
const betiksiz = (h) => h.replace(/<script>[\s\S]*?<\/script>/g, '');
const SIMGE = betiksiz(tema({ bicim: 'simge' }));

const NAV =
  '<nav class="as-diller" aria-label="Dil"><ul>' +
  '<li><a href="/tr/" hreflang="tr" lang="tr" aria-current="true">TR<span class="as-gorunmez">, Türkçe</span></a></li>' +
  '<li><a href="/en/" hreflang="en" lang="en">EN<span class="as-gorunmez">, English</span></a></li>' +
  '<li><a href="/de/" hreflang="de" lang="de">DE<span class="as-gorunmez">, Deutsch</span></a></li></ul></nav>';

test('UstBilgi `diller`: kısa ad görünür, tam ad okunur; `lang`, `hreflang`, açık olanda `aria-current`', () => {
  const html = ust({ genel: GENEL, diller: DILLER }, { 'ust-sag': '<i>tema</i>' });
  assert.ok(html.includes(`<div class="as-ustbilgi__sag">${NAV}<i>tema</i></div>`), html);
  // Yuva boşken de sarmal ve liste çizilir; ürün sayfasında iki satıra (CSS birini gösterir).
  assert.equal(ust({ genel: GENEL, diller: DILLER }).split(`<div class="as-ustbilgi__sag">${NAV}</div>`).length - 1, 1);
  assert.equal(ust({ genel: GENEL, urun: URUN, diller: DILLER }).split(NAV).length - 1, 2);
  // Tek satırlı eski çağrı ve ürün sitesinin üst şeridi.
  assert.equal(ust({ ad: 'ASDers', adHref: '/', diller: DILLER }).split(NAV).length - 1, 1);
  const serit = ust({ ad: 'Ürün', adHref: '/', ustMarka: { once: 'Bir', ad: 'ASDers', href: '/a', sonra: 'ürünü' }, diller: DILLER });
  assert.match(serit, /^<header><div class="as-ustserit">.*<nav class="as-diller"/);
  assert.equal(serit.split(NAV).length - 1, 1);
  // Gezintinin adı dışarıdan.
  assert.match(ust({ genel: GENEL, diller: DILLER, dillerAdi: 'Language' }), /<nav class="as-diller" aria-label="Language">/);
  assert.doesNotMatch(html, /<select|<img|<button|\sstyle=/);
});

test('`diller` verilmeyen ve boş verilen çağrıda çıktı aynıdır (üst ve alt bilgi)', () => {
  for (const cagri of [{ genel: GENEL }, { genel: GENEL, urun: URUN }, { ad: 'ASDers', adHref: '/' }]) {
    for (const yuva of [{}, { 'ust-sag': '<i>t</i>' }]) {
      const once = ust(cagri, yuva);
      assert.doesNotMatch(once, /as-diller/);
      assert.equal(ust({ ...cagri, diller: [] }, yuva), once);
      assert.equal(ust({ ...cagri, diller: undefined }, yuva), once);
    }
  }
  assert.equal(alt({ ...ALT, diller: [] }), alt(ALT));
  assert.doesNotMatch(alt(ALT), /as-diller/);
});

test('AltBilgi `diller`: tam adlarla, sütunlardan sonra ve tema düğmesinden önce', () => {
  const html = alt({ ...ALT, diller: DILLER }, { tema: 'DÜĞME' });
  assert.match(html, /<\/nav><nav class="as-diller as-diller--uzun as-altbilgi__diller" aria-label="Dil seçimi"><ul><li><a href="\/tr\/" hreflang="tr" lang="tr" aria-current="true">Türkçe<\/a>/);
  assert.match(html, /<a href="\/de\/" hreflang="de" lang="de">Deutsch<\/a><\/li><\/ul><\/nav><div class="as-altbilgi__tema">/);
  assert.doesNotMatch(html, /as-gorunmez/);
  // İki gezinti aynı adı taşımaz (ekran okuyucunun yer imi listesi); ikisinin de adı dışarıdan verilir.
  const ustAd = /<nav class="as-diller[^"]*" aria-label="([^"]*)"/.exec(ust({ genel: GENEL, diller: DILLER }))[1];
  assert.notEqual(ustAd, 'Dil seçimi');
  assert.match(alt({ ...ALT, diller: DILLER, dillerAdi: 'Choose language' }), /aria-label="Choose language"/);
});

const SAYFA = (cagri, yuva = SIMGE) =>
  betiksiz(ust(cagri, { 'ust-sag': yuva })) + '<main><p>x</p></main>' + betiksiz(alt({ ...ALT, diller: DILLER }, { tema: tema() }));
const TEMA = { betik: ['tema.js'] };

/** Üst bilgide görünen ögelerin ölçüsü. */
const olc = (s) =>
  s.evaluate(() => {
    const gorunen = (secici) => [...document.querySelectorAll(secici)].filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible');
    const kutu = (e) => e.getBoundingClientRect();
    return {
      yukseklik: Math.round(kutu(document.querySelector('header')).height),
      dil: gorunen('header .as-diller').length,
      tema: gorunen('header .as-tema-simge, header .as-tema').length,
      disarida: gorunen('header a, header button').filter((e) => kutu(e).left < -0.5 || kutu(e).right > innerWidth + 0.5).map((e) => e.textContent),
      kucuk: gorunen('header a, header button, footer .as-diller a').filter((e) => kutu(e).height < 43.5 || (e.closest('.as-diller, .as-tema-simge') && kutu(e).width < 43.5)).map((e) => e.textContent),
      tasma: document.documentElement.scrollWidth - innerWidth,
    };
  });

test('üst bilgi: her genişlikte tek dil listesi ve tek düğme, 44 px, yana taşma yok (tek ve iki satır)', { skip: atla }, async () => {
  for (const [ad, cagri] of [['tek', { genel: GENEL }], ['iki', { genel: GENEL, urun: URUN }]]) {
    for (const genislik of [320, 355, 356, 390, 430, 575, 576, 640, 700, 820, 1024, 1366]) {
      for (const [bicim, yuva] of [['simge', SIMGE], ['yazili', betiksiz(tema())]]) {
        await ac(SAYFA({ ...cagri, diller: DILLER }, yuva), async (s, hatalar) => {
          const o = await olc(s);
          const yer = `${ad} ${genislik} ${bicim}`;
          assert.deepEqual([o.dil, o.tema, o.disarida, o.kucuk, o.tasma], [1, 1, [], [], 0], yer);
          assert.deepEqual(hatalar, [], yer);
        }, { ...TEMA, genislik, baglam: genislik < 500 ? { hasTouch: true, isMobile: true } : {} });
      }
    }
  }
});

test('üst bilgi: dil listesi ASDers sayfasının yüksekliğini artırmaz; ürün sayfasında 390 px’te de', { skip: atla }, async () => {
  const boy = (cagri, genislik) => ac(SAYFA(cagri), olc, { ...TEMA, genislik }).then((o) => o.yukseklik);
  for (const genislik of [320, 356, 390, 575, 576, 820, 1366]) {
    assert.equal(await boy({ genel: GENEL, diller: DILLER }, genislik), await boy({ genel: GENEL }, genislik), `tek ${genislik}`);
  }
  for (const genislik of [320, 390, 430, 575, 576, 820, 1366]) {
    assert.equal(await boy({ genel: GENEL, urun: URUN, diller: DILLER }, genislik), await boy({ genel: GENEL, urun: URUN }, genislik), `iki ${genislik}`);
  }
  // Ürün sayfasında 356 px’te ürün adının yanında yer yoktur: dil listesi ve düğme ikinci satıra iner.
  assert.ok((await boy({ genel: GENEL, urun: URUN, diller: DILLER }, 356)) <= (await boy({ genel: GENEL, urun: URUN }, 356)) + 44);
});

test('simge düğmesi: 44 px, adıyla bulunur; basınca renk döner ve alt bilgideki ikili eşzamanlı kalır', { skip: atla }, async () => {
  await ac(SAYFA({ genel: GENEL, diller: DILLER }), async (s, hatalar) => {
    const simge = s.locator('header').getByRole('button', { name: 'Koyu renk' });
    assert.equal(await simge.getAttribute('class'), 'as-tema-simge');
    const kutu = await simge.boundingBox();
    assert.deepEqual([kutu.width, kutu.height], [44, 44]);
    const hal = () =>
      s.evaluate(() => [
        document.documentElement.getAttribute('data-tema'),
        document.querySelector('.as-tema-simge').getAttribute('aria-pressed'),
        [...document.querySelectorAll('footer [data-tema-sec]')].map((d) => d.getAttribute('aria-pressed')).join(),
        getComputedStyle(document.querySelector('.as-tema-simge__gunes')).maskPosition,
        getComputedStyle(document.querySelector('.as-tema-simge__isinlar')).opacity,
      ]);
    assert.deepEqual(await hal(), [null, 'false', 'true,false', '-12px -26px', '1']);
    await simge.click();
    await s.waitForTimeout(600);
    assert.deepEqual(await hal(), ['koyu', 'true', 'false,true', '-19px -26px', '0']);
    // Alt bilgideki yazılı ikiliden dönünce üstteki de döner.
    await s.locator('footer').getByRole('button', { name: 'Açık renk' }).click();
    await s.waitForTimeout(600);
    assert.deepEqual(await hal(), [null, 'false', 'true,false', '-12px -26px', '1']);
    // Klavyeyle de.
    await simge.focus();
    await s.keyboard.press('Space');
    assert.equal(await simge.getAttribute('aria-pressed'), 'true');
    await s.keyboard.press('Enter');
    assert.equal(await simge.getAttribute('aria-pressed'), 'false');
    assert.deepEqual(hatalar, []);
  }, TEMA);
});

test('simge düğmesi: güneş-ay geçişi yalnız hareket azaltılmamışsa', { skip: atla }, async () => {
  for (const [hareket, var_] of [['no-preference', true], ['reduce', false]]) {
    const sureler = await ac(SAYFA({ genel: GENEL }), (s) =>
      s.$$eval('.as-tema-simge__gunes, .as-tema-simge__isinlar', (o) => o.flatMap((e) => getComputedStyle(e).transitionDuration.split(', ').map(Number.parseFloat))),
    { ...TEMA, baglam: { reducedMotion: hareket } });
    assert.equal(sureler.every((x) => x > 0), var_, `${hareket}: ${sureler}`);
    assert.equal(sureler.some((x) => x > 0), var_, `${hareket}: ${sureler}`);
  }
});

test('simge düğmesi betiksiz gizli; dil bağlantıları betiksiz de çalışır', { skip: atla }, async () => {
  await ac(SAYFA({ genel: GENEL, diller: DILLER }), async (s) => {
    assert.equal(await s.locator('.as-tema-simge').isVisible(), false);
    assert.equal(await s.locator('header .as-diller a').count(), 3);
    assert.equal(await s.locator('header .as-diller a').first().isVisible(), true);
    assert.equal(await s.$eval('.as-tema-simge', (e) => getComputedStyle(e).display), 'none');
  }, { baglam: { javaScriptEnabled: false } });
});
