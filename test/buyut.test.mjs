// Büyütme penceresi: açılır, kapanınca sayfa açıldığı yerde durur ve odak bağlantıya döner; arka sayfa kaymaz.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import { buyutleriKur, DAR_EKRAN } from '../astro/buyut-istemci.ts';
import { oku } from './renk.mjs';
import { Oge, yay } from './sahte-dom.mjs';

let bag, pencere, kapat, boy;

/** Yeni pencere ve düğmeleri: her kurulum kendi ögelerine bağlanır. */
function ogeler() {
  kapat = new Oge();
  boy = new Oge({ textContent: 'Sığdır', dataset: { sigdir: 'Sığdır', gercek: 'Gerçek boy' } });
  pencere = new Oge({
    acik: false,
    querySelector: (secici) => (secici === '.as-pencere__boy' ? boy : kapat),
    showModal() {
      this.acik = true;
    },
    close() {
      this.acik = false;
      yay(this, 'close');
    },
  });
}

/** `bag`lı tek bir [data-buyut] kökü olan sayfa. */
function sayfaKur() {
  const kok = new Oge({ querySelector: (secici) => (secici === 'a' ? bag : pencere) });
  globalThis.document = { querySelectorAll: () => [kok] };
}

beforeEach(() => {
  Oge.odakli = undefined;
  bag = new Oge();
  ogeler();
  sayfaKur();
  globalThis.window = {
    scrollX: 0,
    scrollY: 1962,
    scrollTo({ left, top, behavior }) {
      assert.equal(behavior, 'instant');
      this.scrollX = left;
      this.scrollY = top;
    },
  };
  buyutleriKur();
});

test('bağlantıya basınca pencere açılır, sayfa başka adrese gitmez', () => {
  const olay = yay(bag, 'click');
  assert.equal(pencere.acik, true);
  assert.equal(olay.defaultPrevented, true);
  assert.equal(bag.getAttribute('aria-haspopup'), 'dialog');
});

test('yeni sekme isteği bağlantıya kalır', () => {
  for (const tus of ['ctrlKey', 'metaKey', 'shiftKey']) {
    const olay = yay(bag, 'click', bag, { [tus]: true });
    assert.equal(pencere.acik, false, tus);
    assert.equal(olay.defaultPrevented, false, tus);
  }
});

for (const [ad, kapatma] of [
  ['"Kapat" düğmesi', () => yay(kapat, 'click')],
  ['karartı', () => yay(pencere, 'click', pencere)],
  ['Esc (tarayıcının close olayı)', () => pencere.close()],
]) {
  test(`${ad}: açmadan önceki ve kapattıktan sonraki scrollY eşit, odak bağlantıda`, () => {
    const once = window.scrollY;
    yay(bag, 'click');
    window.scrollY = 2862; // pencere açıkken arka sayfa bir şekilde kaydıysa
    kapatma();
    assert.equal(pencere.acik, false);
    assert.equal(window.scrollY, once);
    assert.equal(Oge.odakli, bag);
  });
}

test('"Sığdır" / "Gerçek boy": tek düğme ikisi arasında geçer, her açılış gerçek boydan başlar', () => {
  yay(bag, 'click');
  assert.equal(pencere.hasAttribute('data-sigdir'), false);
  yay(boy, 'click');
  assert.equal(pencere.hasAttribute('data-sigdir'), true);
  assert.equal(boy.textContent, 'Gerçek boy');
  yay(boy, 'click');
  assert.equal(pencere.hasAttribute('data-sigdir'), false);
  assert.equal(boy.textContent, 'Sığdır');
  yay(boy, 'click');
  pencere.close();
  assert.equal(pencere.hasAttribute('data-sigdir'), false);
  assert.equal(boy.textContent, 'Sığdır');
});

test('pencerenin içine basmak kapatmaz', () => {
  yay(bag, 'click');
  yay(pencere, 'click', new Oge());
  assert.equal(pencere.acik, true);
});

/** Ekranı `dar` olan bir sayfa kurar; dönen işlev ekranı döndürür (genişlik değişir). */
function darKur(dar) {
  const sorgu = new Oge({ matches: dar });
  bag = new Oge({ dataset: { darEtiket: 'Program: tamamını gör' } });
  bag.setAttribute('aria-label', 'Program: büyüt');
  ogeler();
  sayfaKur();
  window.matchMedia = (metin) => {
    assert.equal(metin, DAR_EKRAN);
    return sorgu;
  };
  buyutleriKur();
  return (yeni) => {
    sorgu.matches = yeni;
    yay(sorgu, 'change');
  };
}

test('dar ekran: pencere sığdırılmış açılır, "Gerçek boy" düğmesi gerçek boya geçirir', () => {
  darKur(true);
  yay(bag, 'click');
  assert.equal(pencere.hasAttribute('data-sigdir'), true);
  assert.equal(boy.textContent, 'Gerçek boy');
  yay(boy, 'click');
  assert.equal(pencere.hasAttribute('data-sigdir'), false);
  assert.equal(boy.textContent, 'Sığdır');
  pencere.close();
  yay(bag, 'click');
  assert.equal(pencere.hasAttribute('data-sigdir'), true, 'yeni açılış yine sığdırılmış');
});

test('bağlantının adı ekrandaki sözü taşır; ekran dönünce değişir', () => {
  const dondur = darKur(false);
  assert.equal(bag.getAttribute('aria-label'), 'Program: büyüt');
  yay(bag, 'click');
  assert.equal(pencere.hasAttribute('data-sigdir'), false, 'geniş ekran gerçek boyda açar');
  pencere.close();
  dondur(true);
  assert.equal(bag.getAttribute('aria-label'), 'Program: tamamını gör');
  dondur(false);
  assert.equal(bag.getAttribute('aria-label'), 'Program: büyüt');
});

const css = oku('css/parca.css');

test('sözleşme: dar ekran koşulu betikte ve CSS\'te aynı; "Tamamını gör" yalnız orada görünür', () => {
  const blok = css.slice(css.indexOf(`@media ${DAR_EKRAN} {`));
  assert.notEqual(css.indexOf(`@media ${DAR_EKRAN} {`), -1);
  assert.match(blok, /\.as-buyut__genis\s*\{\s*display:\s*none;/);
  assert.match(blok, /\.as-buyut__dar\s*\{\s*display:\s*inline;/);
  assert.match(css, /\n\.as-buyut__dar\s*\{\s*display:\s*none;/);
  assert.ok(oku('ornek/index.html').includes(DAR_EKRAN), 'örnek sayfanın kopyası');
});

test('sözleşme: iki parmakla yakınlaştırma hiçbir stilde ya da görünüm etiketinde kapatılmaz', () => {
  // `touch-action` yazılan her yerde `pinch-zoom` da yazılır (şerit: `pan-y pinch-zoom`); büyütme penceresine
  // hiçbiri uygulanmaz. Bütün stil dosyaları ve örnek sayfalar taranır.
  const stiller = readdirSync(new URL('../css/', import.meta.url), { recursive: true })
    .map((d) => `css/${d.replaceAll('\\', '/')}`)
    .filter((d) => d.endsWith('.css'));
  assert.ok(stiller.length > 6);
  for (const dosya of [...stiller, 'ornek/index.html', 'ornek/asders.html']) {
    const metin = oku(dosya).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, deger] of metin.matchAll(/touch-action\s*:\s*([^;}]*)/g)) assert.match(deger.trim(), /(^|\s)pinch-zoom(\s|$)/, `${dosya}: ${deger}`);
    assert.doesNotMatch(metin, /user-scalable|maximum-scale/, dosya);
  }
  assert.doesNotMatch(css, /\.as-(pencere|buyut)[^{}]*\{[^}]*touch-action/);
});

test('sözleşme (CSS): pencere açıkken arka sayfa kaymaz, içerideki kaydırma dışarı taşmaz', () => {
  assert.match(css, /html:has\(\.as-pencere\[open\]\)\s*\{[^}]*overflow:\s*hidden;[^}]*scrollbar-gutter:\s*stable;/);
  assert.match(css, /\.as-pencere__ic\s*\{[^}]*overscroll-behavior:\s*contain;/);
});

test('sözleşme (CSS): "Sığdır" seçicisi sitenin ".ekran[data-tam] .as-pencere__ic img" genişlik kuralından güçlüdür', () => {
  assert.match(css, /\.as-pencere\[data-sigdir\] \.as-pencere__ic > img\[width\]\s*\{[^}]*object-fit:\s*contain;/);
});

test('sözleşme (CSS): ölçüsü verilen görsel küçültülmez, yazdırmada "Büyüt" basılmaz', () => {
  assert.match(css, /\.as-pencere__ic img\[width\]\s*\{[^}]*max-width:\s*none;/);
  assert.match(css.slice(css.indexOf('@media print')), /\.as-buyut__soz[^{}]*\{\s*display:\s*none;/);
});
