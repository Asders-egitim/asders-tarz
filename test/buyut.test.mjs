// Büyütme penceresi: açılır, kapanınca sayfa açıldığı yerde durur ve odak bağlantıya döner; arka sayfa kaymaz.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { buyutleriKur } from '../astro/buyut-istemci.ts';
import { oku } from './renk.mjs';
import { Oge, yay } from './sahte-dom.mjs';

let bag, pencere, kapat, boy;

beforeEach(() => {
  Oge.odakli = undefined;
  bag = new Oge();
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
  const kok = new Oge({ querySelector: (secici) => (secici === 'a' ? bag : pencere) });
  globalThis.document = { querySelectorAll: () => [kok] };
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

const css = oku('css/parca.css');

test('CSS: pencere açıkken arka sayfa kaymaz, içerideki kaydırma dışarı taşmaz', () => {
  assert.match(css, /html:has\(\.as-pencere\[open\]\)\s*\{[^}]*overflow:\s*hidden;[^}]*scrollbar-gutter:\s*stable;/);
  assert.match(css, /\.as-pencere__ic\s*\{[^}]*overscroll-behavior:\s*contain;/);
});

test('CSS: "Sığdır" seçicisi sitenin ".ekran[data-tam] .as-pencere__ic img" genişlik kuralından güçlüdür', () => {
  assert.match(css, /\.as-pencere\[data-sigdir\] \.as-pencere__ic > img\[width\]\s*\{[^}]*object-fit:\s*contain;/);
});

test('CSS: ölçüsü verilen görsel küçültülmez, yazdırmada "Büyüt" basılmaz', () => {
  assert.match(css, /\.as-pencere__ic img\[width\]\s*\{[^}]*max-width:\s*none;/);
  assert.match(css.slice(css.indexOf('@media print')), /\.as-buyut__soz[^{}]*\{\s*display:\s*none;/);
});
