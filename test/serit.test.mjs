// Şerit (astro/Serit.astro, js/serit.js): işaretleme ve gerçek tarayıcıda davranış. Sayfa sıkı CSP başlığıyla
// verilir (satır içi betik ve stil yok, dış kaynak yok); dosyalar diskten gelir, ağa istek gitmez. Tarayıcı yoksa
// davranış testleri atlanır (CI’de atlanmaz).
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { bilesen } from './astro-ciz.mjs';
import { oku } from './renk.mjs';
import { ac, atla, kapat } from './sayfa.mjs';

const ciz = await bilesen(oku('astro/Serit.astro'), 'Serit');
after(kapat);

/** Bileşenin çıktısı, Astro’nun dış dosyaya çevirdiği <script> olmadan. */
const serit = (ozellikler = {}, yuvalar) =>
  ciz({ ad: 'Ürünler', slaytlar: ['ASDers Çizelge', 'Sırada'], kimlik: 'urunler', ...ozellikler }, yuvalar ?? YUVALAR).replace(/<script>[\s\S]*?<\/script>/, '');

const YUVALAR = {
  'slayt-1':
    '<h3>ASDers Çizelge</h3><p id="giris">Haftalık ders programı hazırlamak için kullanılan uygulamanın örnek haftası burada durur.</p>' +
    '<div id="canli" data-serit-tutma class="deneme-canli"><button type="button" class="as-dugme">Ders</button><button type="button" class="as-dugme">Gün</button></div>' +
    '<div class="deneme-kayan" tabindex="0" role="region" aria-label="Uzun satır"><div></div></div>' +
    '<p><input class="as-girdi" aria-label="Ad" value="İlknur"></p><p><a class="as-baglanti--tek" href="#son">Haber verin</a></p>',
  'slayt-2': '<h3>Sırada</h3><p>Akıllı tahta uygulaması ve soru üretim atölyesi hazırlanıyor.</p><p><a class="as-baglanti--tek" id="ikinci" href="#son">Bize yazın</a></p>',
};

const DENEME =
  '.deneme-canli{display:flex;flex-direction:column;gap:1rem;align-items:flex-start;padding:2rem 0;min-height:14rem}' +
  '.deneme-kayan{overflow-x:auto;width:12rem}.deneme-kayan>div{width:60rem;height:2rem}' +
  '.deneme-ara{height:120vh}';

const govde = (ek = {}) => `<main class="as-sayfa">${serit(ek)}<p id="son">son</p><div class="deneme-ara"></div></main>`;
const SERIT = { betik: ['serit.js'], stil: DENEME };

const sol = (s) => s.$eval('.as-serit__yol', (y) => Math.round(y.scrollLeft));
const enCok = (s) => s.$eval('.as-serit__yol', (y) => y.scrollWidth - y.clientWidth);
const isaretli = (s) => s.$$eval('[data-serit-git]', (d) => d.map((x) => x.getAttribute('aria-current')));
/** Kaydırma durana dek bekler (sayfanın saatine bağlı değildir). */
async function dur(s) {
  let once = -1;
  for (let i = 0; i < 40; i++) {
    await s.waitForTimeout(80);
    const simdi = await sol(s);
    if (simdi === once) return simdi;
    once = simdi;
  }
  return once;
}
/** Şeridi başa alır. */
async function basa(s) {
  await s.$eval('.as-serit__yol', (y) => y.scrollTo({ left: 0, behavior: 'instant' }));
  await dur(s);
}

test('işaretleme: karusel bölümü, adlı düğmeler, "1 / 2: ad" slaytları; düğmeler betiğe kadar gizli', () => {
  const html = serit();
  assert.match(html, /^<section id="urunler" class="as-serit" aria-roledescription="kayan şerit" aria-label="Ürünler" data-serit>/);
  assert.match(html, /<div class="as-serit__secici" role="group" aria-label="Slayt seçin" data-serit-secici hidden>/);
  assert.match(html, /<button type="button" class="as-serit__dugme" data-serit-git="0" aria-controls="urunler-1" aria-current="true">ASDers Çizelge<\/button>/);
  assert.match(html, /data-serit-git="1" aria-controls="urunler-2" aria-current="false">Sırada<\/button>/);
  assert.match(html, /<div class="as-serit__yol" id="urunler-yol" tabindex="0" role="group" aria-label="Yana kaydırılan slaytlar">/);
  assert.match(html, /<div class="as-serit__slayt" id="urunler-1" role="group" aria-roledescription="slayt" aria-label="1 \/ 2: ASDers Çizelge"><h3>ASDers Çizelge<\/h3>/);
  assert.match(html, /id="urunler-2"[^>]*aria-label="2 \/ 2: Sırada"><h3>Sırada<\/h3>/);
  // Kendiliğinden kayma öntanım kapalıdır: ne işareti ne "Durdur" düğmesi vardır.
  assert.doesNotMatch(html, /kendiliginden|durdur|Durdur/);
  assert.doesNotMatch(html, /<style|\sstyle=|<script|\son\w+=|aria-live/);
});

test('işaretleme: bütün sözler dışarıdan; "Durdur" yalnız istenince; tek slaytta düğme yok; yanlış çağrı kırılır', () => {
  const sozler = { karusel: 'carousel', slayt: 'slide', secici: 'Choose a slide', yol: 'Slides', durdur: 'Stop', durdu: 'Stopped' };
  const html = serit({ ad: 'Products', sozler, kendiliginden: true, class: 'ek' });
  assert.match(html, /class="as-serit ek" aria-roledescription="carousel" aria-label="Products" data-serit data-serit-kendiliginden="">/);
  assert.match(html, /aria-label="Choose a slide"[^>]*><button type="button" class="as-serit__dugme as-serit__durdur" data-serit-durdur data-durdu="Stopped" hidden>Stop<\/button>/);
  assert.match(html, /aria-label="Slides"/);
  assert.equal(html.match(/aria-roledescription="slide"/g).length, 2);
  assert.doesNotMatch(html, />Durdur<|Durduruldu|slayt seç|Yana kaydırılan|kayan şerit/i);
  assert.doesNotMatch(serit({ slaytlar: ['Tek'] }, { 'slayt-1': 'x' }), /<button|data-serit-secici/);
  assert.throws(() => serit({ slaytlar: [] }), /1-4/);
  assert.throws(() => serit({ slaytlar: ['a', 'b', 'c', 'd', 'e'] }), /1-4/);
  assert.throws(() => serit({ slaytlar: ['a', 'b', 'c'] }), /slayt-3/);
  // Dört slayta kadar her yuva kendi slaytına gider.
  const dort = serit({ slaytlar: ['a', 'b', 'c', 'd'] }, { 'slayt-1': 'bir', 'slayt-2': 'iki', 'slayt-3': 'üç', 'slayt-4': 'dört' });
  assert.deepEqual([...dort.matchAll(/aria-label="\d \/ 4: (\w)">([^<]+)</g)].map((e) => e[2]), ['bir', 'iki', 'üç', 'dört']);
});

test('sıkı CSP altında: ihlal ve hata yok, düğmeler görünür, düğmeye basınca yumuşak kayar ve işaret geçer', { skip: atla }, async () => {
  for (const hareket of ['no-preference', 'reduce']) {
    await ac(govde(), async (s, hatalar) => {
      assert.equal(await s.locator('[data-serit-secici]').isVisible(), true);
      assert.deepEqual(await isaretli(s), ['true', 'false']);
      // Ara konumlar: yumuşak kaymada görülür, hareketi azaltta hedefe doğrudan gidilir.
      await s.$eval('.as-serit__yol', (y) => {
        window.__yerler = [];
        y.addEventListener('scroll', () => window.__yerler.push(y.scrollLeft));
      });
      await s.click('[data-serit-git="1"]');
      assert.equal(await dur(s), await enCok(s), hareket);
      assert.deepEqual(await isaretli(s), ['false', 'true']);
      const ara = await s.evaluate(() => new Set(window.__yerler.map(Math.round)).size);
      assert.equal(ara > 3, hareket === 'no-preference', `${hareket}: ${ara} konum`);
      await s.click('[data-serit-git="0"]');
      assert.equal(await dur(s), 0);
      assert.deepEqual(await isaretli(s), ['true', 'false']);
      // Betik hiçbir ögeye satır içi stil yazmaz.
      assert.equal(await s.$$eval('[style]', (o) => o.length), 0);
      assert.deepEqual(hatalar, []);
    }, { ...SERIT, baglam: { reducedMotion: hareket } });
  }
});

test('klavye: odak şeritteyken ← → Home End slayt değiştirir; dikey tuşlar sayfanındır', { skip: atla }, async () => {
  await ac(govde(), async (s) => {
    await s.focus('.as-serit__yol');
    const bas = async (tus) => {
      await s.keyboard.press(tus);
      return dur(s);
    };
    const son = await enCok(s);
    assert.equal(await bas('ArrowRight'), son);
    assert.equal(await bas('ArrowRight'), son);
    assert.equal(await bas('ArrowLeft'), 0);
    assert.equal(await bas('End'), son);
    assert.equal(await bas('Home'), 0);
    await s.keyboard.press('PageDown');
    await s.waitForTimeout(600);
    assert.ok((await s.evaluate(() => scrollY)) > 0, 'PageDown sayfayı kaydırır');
    assert.equal(await sol(s), 0);
  }, SERIT);
});

test('klavye: slaytın içindeki hiçbir ögeden gelen tuş şeridi oynatmaz; yazı kutusu ve iç kaydırma kendi tuşunu kullanır', { skip: atla }, async () => {
  await ac(govde(), async (s) => {
    const ogeler = await s.$$('#urunler-1 :is(button, a, input, [tabindex])');
    assert.ok(ogeler.length >= 5);
    for (const [i, oge] of ogeler.entries()) {
      for (const tus of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'End', 'Home', 'PageDown', 'PageUp']) {
        await basa(s);
        await oge.focus();
        await s.keyboard.press(tus);
        assert.equal(await dur(s), 0, `öge ${i}: ${tus}`);
      }
    }
    // Yazı kutusunda ok tuşu imleci yürütür.
    await s.focus('input[aria-label="Ad"]');
    await s.$eval('input[aria-label="Ad"]', (g) => g.setSelectionRange(0, 0));
    await s.keyboard.press('ArrowRight');
    assert.equal(await s.$eval('input[aria-label="Ad"]', (g) => g.selectionStart), 1);
    // İçerideki yana kayan kutu kayar, ucuna gelince de şerit yerinde kalır.
    await basa(s);
    await s.focus('.deneme-kayan');
    await s.keyboard.press('ArrowRight');
    await s.waitForTimeout(500);
    assert.ok((await s.$eval('.deneme-kayan', (k) => k.scrollLeft)) > 0);
    assert.equal(await sol(s), 0);
    await s.$eval('.deneme-kayan', (k) => k.scrollTo({ left: k.scrollWidth, behavior: 'instant' }));
    for (let i = 0; i < 3; i++) await s.keyboard.press('ArrowRight');
    assert.equal(await dur(s), 0);
  }, SERIT);
});

test('fare: slaytın içinde başlayan sürükleme şeridi oynatmaz; dikey tekerlek sayfayı kaydırır', { skip: atla }, async () => {
  await ac(govde(), async (s) => {
    for (const secici of ['#giris', '#urunler-1 h3', '#canli button']) {
      await basa(s);
      const k = await s.locator(secici).first().boundingBox();
      await s.mouse.move(k.x + 4, k.y + k.height / 2);
      await s.mouse.down();
      await s.mouse.move(1300, k.y + k.height / 2, { steps: 8 });
      // Görünmez tarayıcı, sürüklerken kenarda kendiliğinden kaydırmayı yapmıyor: tarayıcının yapacağı kaydırma
      // elle verilir. Basılıyken şerit eski yerine döner.
      await s.$eval('.as-serit__yol', (y) => y.scrollTo({ left: 700, behavior: 'instant' }));
      assert.equal(await dur(s), 0, `${secici}: basılıyken`);
      await s.mouse.up();
      assert.equal(await dur(s), 0, secici);
      await s.evaluate(() => getSelection().removeAllRanges());
    }
    // Bırakınca kilit kalkar; boşluktan (hedef şeridin kendisi) basılınca hiç kurulmaz.
    await s.$eval('.as-serit__yol', (y) => y.scrollTo({ left: 700, behavior: 'instant' }));
    assert.ok((await dur(s)) > 0);
    // Sürüklemeden sonra düğme yine çalışır.
    await s.click('[data-serit-git="1"]');
    assert.equal(await dur(s), await enCok(s));
    await basa(s);
    const y = await s.locator('.as-serit__yol').boundingBox();
    await s.mouse.move(y.x + 100, y.y + 60);
    await s.mouse.wheel(0, 300);
    await s.waitForTimeout(600);
    assert.ok((await s.evaluate(() => scrollY)) > 100, 'dikey tekerlek sayfanındır');
    assert.equal(await sol(s), 0);
    // Yatay tekerlek (dokunma yüzeyi) şeridindir.
    await s.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await s.waitForTimeout(600); // dikey tekerlek hareketi bitsin
    await s.mouse.move(y.x + 110, y.y + 70);
    await s.mouse.wheel(700, 0); // slayt aralığının yarısından çok: sıradakine oturur
    assert.ok((await dur(s)) > 0);
  }, SERIT);
});

test('dokunma: canlı bölümden başlayan parmak şeridi oynatmaz, sayfayı dikey kaydırır; öbür yerden şerit kayar', { skip: atla }, async () => {
  await ac(govde(), async (s) => {
    const cdp = await s.context().newCDPSession(s);
    // Gerçek dokunma olayları: tarayıcı `touch-action`ı bunlara uygular.
    const surukle = async (x, y, dx, dy) => {
      const nokta = (i) => [{ x: x + (dx * i) / 12, y: y + (dy * i) / 12 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: nokta(0) });
      for (let i = 1; i <= 12; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: nokta(i) });
        await s.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await s.waitForTimeout(600);
      return dur(s);
    };
    const canli = await s.locator('#canli').boundingBox();
    const orta = { x: canli.x + canli.width - 30, y: canli.y + canli.height / 2 };
    assert.equal(await surukle(orta.x, orta.y, -220, 0), 0, 'boş yerinden');
    const dugme = await s.locator('#canli button').first().boundingBox();
    assert.equal(await surukle(dugme.x + dugme.width - 4, dugme.y + 8, -60, 0), 0, 'düğmesinden');
    assert.equal(await surukle(orta.x, orta.y, 0, -200), 0);
    assert.ok((await s.evaluate(() => scrollY)) > 50, 'dikey kaydırma sayfanındır');
    await s.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    // Denetim: aynı el hareketi canlı bölümün dışında şeridi kaydırır (yoksa test hiçbir şey ölçmez).
    const giris = await s.locator('#giris').boundingBox();
    assert.ok((await surukle(giris.x + giris.width - 10, giris.y + 10, -240, 0)) > 0, 'canlı olmayan yer');
  }, { ...SERIT, genislik: 390, yukseklik: 700, baglam: { hasTouch: true, isMobile: true } });
});

test('Tab ile sıradaki slayta geçilince şerit onu gösterir ve işaret geçer', { skip: atla }, async () => {
  await ac(govde(), async (s) => {
    await s.focus('#urunler-1 a');
    await s.keyboard.press('Tab');
    assert.equal(await s.evaluate(() => document.activeElement.id), 'ikinci');
    assert.equal(await dur(s), await enCok(s));
    assert.deepEqual(await isaretli(s), ['false', 'true']);
  }, SERIT);
});

test('kenar: sıradaki slaytın yalnız kenarı görünür, kesik yazı yok; sayfa yana taşmaz; düğmeler 44 px', { skip: atla }, async () => {
  for (const genislik of [320, 390, 640, 820, 1024, 1440]) {
    await ac(govde(), async (s) => {
      for (const [i, komsu] of [[0, 1], [1, 0]]) {
        await s.click(`[data-serit-git="${i}"]`);
        await dur(s);
        const o = await s.evaluate((komsu) => {
          const yol = document.querySelector('.as-serit__yol').getBoundingClientRect();
          const slayt = document.querySelectorAll('.as-serit__slayt')[komsu];
          const r = slayt.getBoundingClientRect();
          const gezgin = document.createTreeWalker(slayt, NodeFilter.SHOW_TEXT);
          const kesik = [];
          for (let n = gezgin.nextNode(); n; n = gezgin.nextNode()) {
            const alan = document.createRange();
            alan.selectNodeContents(n);
            for (const k of alan.getClientRects()) if (k.width > 1 && k.right > yol.left + 0.5 && k.left < yol.right - 0.5) kesik.push(n.textContent);
          }
          return {
            kesik,
            gorunen: Math.round(Math.min(r.right, yol.right) - Math.max(r.left, yol.left)),
            tasma: document.documentElement.scrollWidth - innerWidth,
            kucuk: [...document.querySelectorAll('[data-serit-git]')].filter((d) => d.getBoundingClientRect().height < 43.5).length,
          };
        }, komsu);
        assert.deepEqual([o.kesik, o.tasma, o.kucuk], [[], 0, 0], `${genislik} slayt ${i + 1}`);
        assert.equal(o.gorunen, genislik >= 640 ? 24 : 16, `${genislik} slayt ${i + 1}: kenar`);
      }
    }, { ...SERIT, genislik });
  }
});

test('betiksiz: düğmeler gizli, kaydırma çubuğu kalır, bütün slaytlar yana kaydırılıp okunur', { skip: atla }, async () => {
  await ac(govde({ kendiliginden: true }), async (s) => {
    assert.equal(await s.locator('[data-serit-secici]').isVisible(), false);
    assert.equal(await s.locator('[data-serit-durdur]').isVisible(), false);
    const o = await s.evaluate(() => {
      const yol = document.querySelector('.as-serit__yol');
      return [getComputedStyle(document.querySelector('[data-serit-secici]')).display, getComputedStyle(yol).scrollbarWidth, getComputedStyle(yol).overflowX, yol.scrollWidth > yol.clientWidth];
    });
    assert.deepEqual(o, ['none', 'auto', 'auto', true]);
    await s.focus('.as-serit__yol');
    for (let i = 0; i < 40; i++) await s.keyboard.press('ArrowRight');
    assert.equal(await dur(s), await enCok(s), 'tarayıcının kendi kaydırması');
    assert.equal(await s.locator('#ikinci').isVisible(), true);
  }, { stil: DENEME, baglam: { javaScriptEnabled: false } });
});

test('yazdırma: bütün slaytlar alt alta, düğmeler basılmaz', { skip: atla }, async () => {
  await ac(govde(), async (s) => {
    await s.emulateMedia({ media: 'print' });
    assert.equal(await s.locator('[data-serit-secici]').isVisible(), false);
    const [bir, iki] = await s.$$eval('.as-serit__slayt', (o) => o.map((e) => [e.getBoundingClientRect().left, e.getBoundingClientRect().top, e.getBoundingClientRect().bottom]));
    assert.equal(bir[0], iki[0]);
    assert.ok(iki[1] >= bir[2]);
  }, SERIT);
});

const DONEN = { ...SERIT, saat: true };

test('kendiliğinden kayma öntanım kapalı: yarım dakikada yerinden oynamaz', { skip: atla }, async () => {
  await ac(govde(), async (s) => {
    await s.clock.runFor(30_000);
    assert.equal(await dur(s), 0);
  }, DONEN);
});

test('kendiliğinden kayma istenince: 8 saniyede bir, sona gelince başa; "Durdur" kalıcıdır', { skip: atla }, async () => {
  await ac(govde({ kendiliginden: true }), async (s) => {
    const dugme = s.locator('[data-serit-durdur]');
    assert.equal(await dugme.isVisible(), true);
    assert.equal(await dugme.textContent().then((t) => t.trim()), 'Durdur');
    await s.clock.runFor(7_900);
    assert.equal(await dur(s), 0, '8 saniyeden önce');
    await s.clock.runFor(100);
    assert.equal(await dur(s), await enCok(s));
    assert.deepEqual(await isaretli(s), ['false', 'true']);
    await s.clock.runFor(8_000);
    assert.equal(await dur(s), 0, 'sondan başa');
    await dugme.click();
    assert.deepEqual([(await dugme.textContent()).trim(), await dugme.getAttribute('aria-disabled')], ['Durduruldu', 'true']);
    await s.mouse.move(0, 0);
    await s.evaluate(() => document.activeElement.blur());
    await s.clock.runFor(60_000);
    assert.equal(await dur(s), 0, 'bir daha başlamaz');
  }, DONEN);
});

test('kendiliğinden kayma: fare, odak ya da dokunuş kalıcı durdurur', { skip: atla }, async () => {
  const yollar = {
    fare: async (s) => {
      const k = await s.locator('#giris').boundingBox();
      await s.mouse.move(k.x + 5, k.y + 5);
      await s.mouse.move(0, 0);
    },
    odak: async (s) => {
      await s.focus('#urunler-1 a');
      await s.evaluate(() => document.activeElement.blur());
    },
    dokunus: async (s) => {
      await s.dispatchEvent('#giris', 'touchstart');
    },
  };
  for (const [ad, yap] of Object.entries(yollar)) {
    await ac(govde({ kendiliginden: true }), async (s) => {
      await yap(s);
      await basa(s);
      await s.clock.runFor(60_000);
      assert.equal(await dur(s), 0, ad);
      assert.equal(await s.locator('[data-serit-durdur]').getAttribute('aria-disabled'), 'true', ad);
    }, DONEN);
  }
});

test('kendiliğinden kayma: hareketi azaltta hiç başlamaz, "Durdur" görünmez', { skip: atla }, async () => {
  await ac(govde({ kendiliginden: true }), async (s) => {
    await s.clock.runFor(60_000);
    assert.equal(await dur(s), 0);
    assert.equal(await s.locator('[data-serit-durdur]').isVisible(), false);
    assert.equal(await s.locator('[data-serit-git="1"]').isVisible(), true);
  }, { ...DONEN, baglam: { reducedMotion: 'reduce' } });
});
