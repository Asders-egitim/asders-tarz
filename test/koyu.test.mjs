// Koyu görünüm: her rengin koyu karşılığı, CSS'te belirteçsiz renk kalmaması, yalnız ekranda açılması, makine
// tercihinin izlenmemesi, erken betik, tema düğmesi ve betiği, belge tablolarının CSS ile aynı olması.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { bilesen } from './astro-ciz.mjs';
import { SIMGELER } from '../astro/simgeler.ts';
import { cekirdek, oku, urunler } from './renk.mjs';
import { Oge, yay } from './sahte-dom.mjs';

const kok = new URL('../', import.meta.url);
const yorumsuz = (metin) => metin.replace(/\/\*[\s\S]*?\*\//g, '');
const cssDosyalari = readdirSync(new URL('css/', kok), { recursive: true })
  .map((d) => `css/${d.replaceAll('\\', '/')}`)
  .filter((d) => d.endsWith('.css'));

/* ---------------------------------------------------------------- belirteçler */

/** Renk olmayan belirteç aileleri. Yeni bir renk eklenip koyusu unutulursa aşağıdaki test kırılır. */
const RENK_DEGIL = /^--as-(kose|yazi|boy|satir|bosluk|sayfa|olcu|kenar-boslugu|sure|yay|basma|odak-boslugu|hat)/;
/** Temayla bilerek değişmeyenler: kimlik renkleri ve üstündeki yazı; odak halkası `--as-vurgu`yu izler. */
const SABIT = /^--as-(renk-ustu|kimlik-\d+|odak)$/;

test('her renk ve gölge belirtecinin koyu karşılığı var', () => {
  const beklenen = Object.keys(cekirdek.acik).filter((ad) => !RENK_DEGIL.test(ad) && !SABIT.test(ad));
  assert.ok(beklenen.length > 30);
  assert.deepEqual(beklenen.filter((ad) => !(ad in cekirdek.koyu)), []);
  assert.deepEqual(Object.keys(cekirdek.koyu).filter((ad) => !beklenen.includes(ad)), []);
});

test('koyu görünümde saf siyah ve saf beyaz yok', () => {
  for (const kaynak of [cekirdek, ...urunler]) {
    for (const deger of Object.values(kaynak.koyu)) assert.doesNotMatch(deger, /#(000000|ffffff|000|fff)\b|rgba?\((0, 0, 0|255, 255, 255)/i);
  }
});

test('kâğıt adası yalnız yumuşatır: beyazı ve ona bağlı zeminleri', () => {
  assert.deepEqual(Object.keys(cekirdek.kagit).sort(), ['--as-arac', '--as-arac-2', '--as-cizgi-koyu', '--as-kagit', '--as-kagit-gomuk', '--as-soluk']);
  assert.notEqual(cekirdek.kagit['--as-kagit'], '#ffffff');
});

/* ---------------------------------------------------------------- belirteçsiz renk */

/** İzinli istisnalar: renk seçmeyen sözler. Zorlanmış renklerin sistem adları (Canvas, ButtonText…) listede yoktur. */
const IZINLI = ['transparent', 'currentColor', 'inherit', 'none'];
const RENK_ADLARI = 'white|black|red|green|blue|yellow|orange|purple|gr[ae]y|silver|navy|teal|maroon|olive|lime|aqua|fuchsia|pink|brown';
const DOGRUDAN = new RegExp(`#[0-9a-f]{3,8}\\b|\\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\\(|(?<![\\w-])(?:${RENK_ADLARI})(?![\\w-])`, 'i');

/** `özellik: değer` bildirimleri; seçiciler (ör. `#icerik`) sayılmaz. */
function bildirimler(css) {
  const govdeler = yorumsuz(css).replace(/url\([^)]*\)|"[^"]*"/g, '');
  return [...govdeler.matchAll(/(?<=[{;]\s*)([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)].map((e) => [e[1], e[2]]);
}

test('tarayıcı kendisi yakalıyor (denetimin denetimi)', () => {
  for (const kotu of ['#fff', 'rgba(0,0,0,.2)', '1px solid white', 'black']) assert.match(kotu, DOGRUDAN);
  for (const iyi of ['var(--as-metin)', 'nowrap', ...IZINLI, 'ButtonFace']) assert.doesNotMatch(iyi, DOGRUDAN);
});

for (const dosya of cssDosyalari) {
  test(`${dosya}: belirteçsiz renk yok`, () => {
    const degerDosyasi = dosya === 'css/belirtec.css' || dosya.startsWith('css/urun/');
    const liste = bildirimler(oku(dosya));
    // Renk değeri yalnız belirteç dosyalarında, yalnız --as-* tanımında yazılır.
    const kotu = liste.filter(([ad, deger]) => !(degerDosyasi && ad.startsWith('--as-')) && DOGRUDAN.test(deger));
    assert.deepEqual(kotu, []);
  });
}

/* ---------------------------------------------------------------- ne zaman koyu */

test('koyu seçicisi yalnız ekranda: yazdırmada her zaman açık', () => {
  for (const dosya of cssDosyalari) {
    let derinlik = 0;
    const yigin = [];
    let baslik = '';
    for (const c of yorumsuz(oku(dosya))) {
      if (c === '{') {
        const secici = baslik.trim().replace(/\s+/g, ' ');
        // Açık değerler listesindeki kâğıt adası seçicisi koyu değer atamaz; o satır `:root,` ile başlar.
        if (/data-tema/.test(secici) && !/^:root,/.test(secici)) assert.ok(yigin.includes('@media screen'), `${dosya}: ${secici}`);
        yigin[derinlik++] = secici;
        baslik = '';
      } else if (c === '}') {
        yigin.length = --derinlik;
        baslik = '';
      } else if (c === ';') baslik = '';
      else baslik += c;
    }
  }
});

test('makinenin renk tercihi izlenmez', () => {
  for (const dosya of [...cssDosyalari, 'js/tema.js', 'js/tema-erken.js']) {
    assert.doesNotMatch(yorumsuz(oku(dosya)), /prefers-color-scheme|color-scheme:\s*light dark/, dosya);
  }
});

/* ---------------------------------------------------------------- erken betik */

function erken({ kayit, hata } = {}) {
  const html = new Oge();
  const localStorage = {
    getItem(anahtar) {
      if (hata) throw new Error('SecurityError');
      return anahtar === 'asders-tema' ? (kayit ?? null) : null;
    },
  };
  new Function('localStorage', 'document', oku('js/tema-erken.js'))(localStorage, { documentElement: html });
  return html.getAttribute('data-tema');
}

test('erken betik: yalnız kayıtlı "koyu" seçimini uygular', () => {
  assert.equal(erken({ kayit: 'koyu' }), 'koyu');
  for (const kayit of [undefined, 'acik', 'dark']) assert.equal(erken({ kayit }), null);
});

test('erken betik: depo hata verince çökmez, sayfa açık kalır', () => {
  assert.equal(erken({ hata: true }), null);
  assert.doesNotThrow(() => new Function('document', oku('js/tema-erken.js'))({}));
});

test('erken betik küçük ve düz betik (modül değil)', () => {
  const kod = yorumsuz(oku('js/tema-erken.js')).trim();
  assert.ok(kod.length < 200, `${kod.length} karakter`);
  assert.doesNotMatch(kod, /\b(import|export)\b/);
});

/* ---------------------------------------------------------------- düğme */

const ciz = await bilesen(oku('astro/TemaDugmesi.astro'), 'TemaDugmesi');
const altBilgi = await bilesen(oku('astro/AltBilgi.astro'), 'AltBilgi');

test('düğme: iki gerçek düğme; her birinde simge, tam ad ve ekran okuyucudan gizli kısa söz; betiğe kadar gizli', () => {
  const html = ciz();
  assert.match(html, /^<div class="as-tema" role="group" aria-label="Sayfanın rengi" data-tema-dugmesi hidden><button type="button" class="as-tema__secenek" data-tema-sec="acik" aria-pressed="true"><span class="as-tema__yuz"><svg class="as-simge as-tema__simge"[^>]*aria-hidden="true"/);
  assert.match(html, /<span class="as-tema__uzun">Açık renk<\/span><span class="as-tema__kisa" aria-hidden="true">Açık<\/span><\/span><\/button><button type="button" class="as-tema__secenek" data-tema-sec="koyu" aria-pressed="false">/);
  assert.match(html, /<span class="as-tema__uzun">Koyu renk<\/span><span class="as-tema__kisa" aria-hidden="true">Koyu<\/span><\/span><\/button><\/div>$/);
  // Güneş ve ay paketin çizimleridir.
  assert.deepEqual([...html.matchAll(/<path d="([^"]+)"/g)].map((e) => e[1]), [...SIMGELER.gunes, ...SIMGELER.ay]);
  // Örnek sayfalar bileşenin çıktısını birebir taşır: ürün sayfasında üstte (iki satırda) ve altta aynı parça;
  // ASDers sayfasında üstte simge biçimi, altta yazılı ikili.
  for (const [sayfa, kez] of [['ornek/index.html', 3], ['ornek/asders.html', 1]]) assert.equal(oku(sayfa).split(html).length - 1, kez, sayfa);
  assert.equal(oku('ornek/asders.html').split(ciz({ bicim: 'simge' })).length - 1, 1);
});

test('düğme: sözler başka dilde verilebilir; kısa söz verilmezse tam ad yazar', () => {
  const html = ciz({ acik: 'Light', koyu: 'Dark', ad: 'Page colour' });
  assert.match(html, /aria-label="Page colour".*>Light<\/span><span class="as-tema__kisa" aria-hidden="true">Light<\/span>.*>Dark<\/span><span class="as-tema__kisa" aria-hidden="true">Dark</);
});

test('sözleşme: gizli grup gerçekten gizli, hedef 44 px, betiksiz satır içi kod yok; dar ekranda düğme gizlenmez', () => {
  const css = oku('css/parca.css');
  assert.match(css, /\.as-tema\[hidden\] \{\s*display: none;/);
  assert.match(css, /\.as-tema__secenek \{[^}]*min-height: 2\.75rem;/);
  assert.doesNotMatch(css, /\.as-ust(bilgi|serit) \.as-tema,?\s*[^{]*\{\s*display: none;/);
  assert.doesNotMatch(ciz(), /<style|\sstyle=|<script|\son\w+=/);
});

test('alt bilgi: `tema` yuvası verilince sarmal çizilir, verilmeyince çıktı değişmez', () => {
  const ozellik = { sutunlar: [], telif: '©' };
  assert.match(altBilgi(ozellik, { tema: 'DÜĞME' }), /<div class="as-altbilgi__tema">DÜĞME<\/div><div class="as-imza">/);
  assert.doesNotMatch(altBilgi(ozellik), /as-altbilgi__tema/);
});

/* ---------------------------------------------------------------- düğmenin betiği */

let yukleme = 0;

/** Sahte sayfayla js/tema.js'i baştan yükler. `gruplar`: üst ve alt bilgideki iki düğme grubu. */
async function sayfa({ kayit, oznitelik, yazilamaz, okunamaz, meta, simge = 0 } = {}) {
  const depo = new Map(kayit ? [['asders-tema', kayit]] : []);
  const html = new Oge();
  if (oznitelik) html.setAttribute('data-tema', oznitelik);
  const gruplar = [0, 1].map(() => {
    const dugmeler = ['acik', 'koyu'].map((tema) => new Oge({ dataset: { temaSec: tema } }));
    return new Oge({ hidden: true, dugmeler, querySelectorAll: () => dugmeler });
  });
  const cevirenler = Array.from({ length: simge }, () => new Oge({ hidden: true }));
  const pencere = new EventTarget();
  globalThis.document = {
    documentElement: html,
    querySelectorAll: (secici) => (secici === '[data-tema-cevir]' ? cevirenler : gruplar),
    querySelector: () => meta ?? null,
  };
  globalThis.localStorage = {
    getItem: (a) => {
      if (okunamaz) throw new Error('SecurityError');
      return depo.get(a) ?? null;
    },
    setItem: (a, d) => {
      if (okunamaz || yazilamaz) throw new Error('QuotaExceededError');
      depo.set(a, d);
    },
  };
  globalThis.addEventListener = pencere.addEventListener.bind(pencere);
  globalThis.getComputedStyle = () => ({ getPropertyValue: () => (html.getAttribute('data-tema') ? ' KOYU-ARAC ' : ' ACIK-ARAC ') });
  await import(`../js/tema.js?yukleme=${++yukleme}`);
  const basili = () => gruplar.map((g) => g.dugmeler.filter((d) => d.getAttribute('aria-pressed') === 'true').map((d) => d.dataset.temaSec));
  const bas = (tema) => yay(gruplar[0].dugmeler.find((d) => d.dataset.temaSec === tema), 'click');
  return { html, gruplar, cevirenler, depo, pencere, basili, bas };
}

test('betik: kayıt yoksa açık; düğmeler görünür olur', async () => {
  const s = await sayfa();
  assert.equal(s.html.getAttribute('data-tema'), null);
  assert.deepEqual(s.basili(), [['acik'], ['acik']]);
  assert.deepEqual(s.gruplar.map((g) => g.hidden), [false, false]);
});

test('betik: seçim bütün düğme gruplarına yansır ve saklanır; geri dönülür', async () => {
  const s = await sayfa();
  s.bas('koyu');
  assert.equal(s.html.getAttribute('data-tema'), 'koyu');
  assert.deepEqual(s.basili(), [['koyu'], ['koyu']]);
  assert.equal(s.depo.get('asders-tema'), 'koyu');
  s.bas('acik');
  assert.equal(s.html.getAttribute('data-tema'), null);
  assert.equal(s.depo.get('asders-tema'), 'acik');
});

test('betik: kayıtlı seçim erken betik eklenmemiş sitede de uygulanır', async () => {
  const s = await sayfa({ kayit: 'koyu' });
  assert.equal(s.html.getAttribute('data-tema'), 'koyu');
  assert.deepEqual(s.basili(), [['koyu'], ['koyu']]);
});

test('betik: depo okunamaz ya da yazılamazsa düğme yine çalışır', async () => {
  for (const ek of [{ okunamaz: true }, { yazilamaz: true }]) {
    const s = await sayfa(ek);
    s.bas('koyu');
    assert.equal(s.html.getAttribute('data-tema'), 'koyu');
  }
});

test('betik: başka sekmedeki seçim ve geri tuşuyla dönülen sayfa güncellenir', async () => {
  const s = await sayfa();
  yay(s.pencere, 'storage', s.pencere, { key: 'asders-tema', newValue: 'koyu' });
  assert.deepEqual(s.basili(), [['koyu'], ['koyu']]);
  yay(s.pencere, 'storage', s.pencere, { key: 'baska', newValue: 'x' });
  assert.equal(s.html.getAttribute('data-tema'), 'koyu');
  s.depo.set('asders-tema', 'acik');
  yay(s.pencere, 'pageshow');
  assert.equal(s.html.getAttribute('data-tema'), null);
});

test('betik: theme-color metası varsa araç zeminini izler', async () => {
  const meta = new Oge();
  const s = await sayfa({ meta });
  assert.equal(meta.getAttribute('content'), 'ACIK-ARAC');
  s.bas('koyu');
  assert.equal(meta.getAttribute('content'), 'KOYU-ARAC');
});

test('betik: simge düğmesi yazılı ikiliyle birlikte çalışır ve eşzamanlı kalır', async () => {
  const s = await sayfa({ simge: 2 });
  const simge = () => s.cevirenler.map((d) => d.getAttribute('aria-pressed'));
  assert.deepEqual(s.cevirenler.map((d) => d.hidden), [false, false]);
  assert.deepEqual(simge(), ['false', 'false']);
  yay(s.cevirenler[0], 'click');
  assert.deepEqual([s.html.getAttribute('data-tema'), s.depo.get('asders-tema'), s.basili(), simge()], ['koyu', 'koyu', [['koyu'], ['koyu']], ['true', 'true']]);
  // Yazılı ikiliden açığa dönülünce simge de bilir; yeniden basış yine koyu yapar.
  s.bas('acik');
  assert.deepEqual([s.html.getAttribute('data-tema'), simge()], [null, ['false', 'false']]);
  yay(s.cevirenler[1], 'click');
  assert.deepEqual([s.html.getAttribute('data-tema'), s.basili()], ['koyu', [['koyu'], ['koyu']]]);
  yay(s.cevirenler[1], 'click');
  assert.deepEqual([s.html.getAttribute('data-tema'), s.depo.get('asders-tema'), simge()], [null, 'acik', ['false', 'false']]);
  // Başka sekmedeki seçim de yansır.
  yay(s.pencere, 'storage', s.pencere, { key: 'asders-tema', newValue: 'koyu' });
  assert.deepEqual(simge(), ['true', 'true']);
});

test('betik: kayıtlı koyu seçimle simge düğmesi basılı açılır; depo yazılamazsa yine çevirir', async () => {
  const s = await sayfa({ kayit: 'koyu', simge: 1, yazilamaz: true });
  assert.equal(s.cevirenler[0].getAttribute('aria-pressed'), 'true');
  yay(s.cevirenler[0], 'click');
  assert.equal(s.html.getAttribute('data-tema'), null);
});

test('simge biçimi: tek düğme, sabit ad ve `title`, `aria-pressed`, betiğe kadar gizli, kimliksiz çizim', () => {
  const html = ciz({ bicim: 'simge' });
  assert.match(html, /^<button type="button" class="as-tema-simge" aria-pressed="false" aria-label="Koyu renk" title="Koyu renk" data-tema-cevir hidden><span class="as-tema-simge__cizim" aria-hidden="true"><svg class="as-tema-simge__gunes"/);
  assert.equal(html.match(/<button/g).length, 1);
  // Görünen söz yok; iki çizim: güneş (hilale dönen daire) ve ışınlar.
  assert.equal(html.replace(/<[^>]+>/g, '').trim(), '');
  assert.match(html, /<circle cx="12" cy="12" r="6" fill="currentColor"/);
  assert.match(html, /class="as-tema-simge__isinlar"/);
  // Üst bilgi yuvayı iki kez çizebilir: `id` ve `url(#…)` olmaz; satır içi stil ve betik yok.
  assert.doesNotMatch(html, /\sid=|url\(#|<mask|<style|\sstyle=|<script|\son\w+=/);
  // Ad dışarıdan verilir; sınıf eklenebilir.
  const en = ciz({ bicim: 'simge', koyu: 'Dark mode', class: 'ek' });
  assert.match(en, /class="as-tema-simge ek" aria-pressed="false" aria-label="Dark mode" title="Dark mode"/);
  assert.throws(() => ciz({ bicim: 'yuvarlak' }), /yuvarlak/);
  // Öntanım değişmedi: `bicim` verilmeyen ve "yazili" verilen çağrı aynı yazılı ikiliyi basar.
  assert.equal(ciz({ bicim: 'yazili' }), ciz());
  assert.doesNotMatch(ciz(), /data-tema-cevir|as-tema-simge/);
});

test('sözleşme, simge biçimi: 44 px, gizliyken görünmez, geçiş yalnız hareket azaltılmamışsa, lisans notu yanında', () => {
  const css = oku('css/parca.css');
  assert.match(css, /\.as-tema-simge \{[^}]*width: 2\.75rem;\s*height: 2\.75rem;/);
  assert.match(css, /\.as-tema-simge\[hidden\] \{\s*display: none;/);
  // Güneş-ay geçişi yalnız "no-preference" içinde tanımlıdır.
  const disarida = css.replace(/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/g, '');
  assert.doesNotMatch(disarida, /\.as-tema-simge__(gunes|isinlar) \{[^}]*transition/);
  const lisans = oku('THIRD-PARTY.md');
  assert.match(lisans, /https:\/\/github\.com\/argyleink\/gui-challenges\/tree\/main\/theme-switch/);
  assert.match(lisans, /Apache License\s+Version 2\.0, January 2004/);
  assert.match(lisans, /TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION[\s\S]*9\. Accepting Warranty or Additional Liability/);
  assert.ok(JSON.parse(oku('package.json')).files.includes('THIRD-PARTY.md'));
});

/* ---------------------------------------------------------------- belgeler */

test('tarz.json ve TASARIM-DILI tablosu CSS’teki iki değeri gösterir', () => {
  const koyu = (ad) => cekirdek.koyu[ad] ?? cekirdek.acik[ad];
  for (const r of JSON.parse(oku('tarz.json')).renkler) {
    assert.deepEqual([r.acik, r.koyu], [cekirdek.acik[r.belirtec], koyu(r.belirtec)], r.belirtec);
  }
  const satirlar = [...oku('docs/TASARIM-DILI.md').matchAll(/^\| `(--as-[\w-]+)` \| `([^`]+)` \| (aynı|`[^`]+`) \|/gm)];
  assert.deepEqual(satirlar.map((s) => s[1]).sort(), Object.keys(cekirdek.acik).sort());
  for (const [, ad, a, k] of satirlar) {
    assert.equal(a, cekirdek.acik[ad], ad);
    assert.equal(k === 'aynı' ? a : k.slice(1, -1), koyu(ad), ad);
  }
});

test('örnek sayfaların renk listesi CSS’teki iki değeri yazar', () => {
  for (const sayfa of ['ornek/index.html', 'ornek/asders.html']) {
    const satirlar = [...oku(sayfa).matchAll(/<code>(--as-[\w-]+)<\/code><span>açık (#[0-9a-f]{6})<\/span><span>koyu (#[0-9a-f]{6})<\/span>/g)];
    assert.ok(satirlar.length > 20, sayfa);
    for (const [, ad, a, k] of satirlar) assert.deepEqual([a, k], [cekirdek.acik[ad], cekirdek.koyu[ad]], `${sayfa}: ${ad}`);
  }
});
