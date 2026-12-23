// Tarayıcı modüllerini (istemci.ts, buyut-istemci.ts) sınamak için yetecek kadar DOM. Gerçek yerleşim,
// Esc ya da kaydırma burada yoktur; onlar tarayıcının kendisindedir.
export class Oge extends EventTarget {
  constructor(ozellikler = {}) {
    super();
    this.nitelikler = new Map();
    this.dataset = {};
    this.textContent = '';
    this.hidden = false;
    this.value = '';
    this.gorunur = true;
    const siniflar = new Set();
    this.classList = {
      contains: (s) => siniflar.has(s),
      toggle: (s, acik) => (acik ? siniflar.add(s) : siniflar.delete(s)),
    };
    Object.assign(this, ozellikler);
  }
  getAttribute(ad) {
    return this.nitelikler.get(ad) ?? null;
  }
  setAttribute(ad, deger) {
    this.nitelikler.set(ad, String(deger));
  }
  removeAttribute(ad) {
    this.nitelikler.delete(ad);
  }
  hasAttribute(ad) {
    return this.nitelikler.has(ad);
  }
  toggleAttribute(ad, acik) {
    if (acik) this.setAttribute(ad, '');
    else this.removeAttribute(ad);
  }
  focus() {
    Oge.odakli = this;
  }
  closest() {
    return { scrollIntoView() {} };
  }
  getClientRects() {
    return this.gorunur ? [1] : [];
  }
}

/** `hedef`i değiştirip olayı `dinleyen`de yayar (kabarma yerine). */
export function yay(dinleyen, tur, hedef = dinleyen, ek = {}) {
  const olay = new Event(tur, { cancelable: true });
  Object.defineProperty(olay, 'target', { value: hedef });
  Object.assign(olay, ek);
  dinleyen.dispatchEvent(olay);
  return olay;
}
