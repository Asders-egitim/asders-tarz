// Derlenmiş .astro bileşenini Astro kurmadan çizmek için çalışma zamanının küçük bir taslağı. Yalnız paketin
// bileşenlerinin kullandığı işlevler vardır; çıktı testlerde metin olarak okunur.
class Html {
  constructor(metin) {
    this.metin = metin;
  }
}

const kacir = (d) => String(d).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

export function yaz(d) {
  if (d instanceof Html) return d.metin;
  if (Array.isArray(d)) return d.map(yaz).join('');
  return d === undefined || d === null || d === false ? '' : kacir(d);
}

export const Fragment = Symbol('Fragment');
export const render = (parcalar, ...degerler) =>
  new Html(parcalar.reduce((a, p, i) => a + p + (i < degerler.length ? yaz(degerler[i]) : ''), ''));

export function addAttribute(deger, ad) {
  if (ad === 'class:list') {
    const siniflar = [deger]
      .flat(Infinity)
      .flatMap((d) => (!d ? [] : typeof d === 'string' ? [d] : Object.keys(d).filter((k) => d[k])));
    return new Html(` class="${siniflar.join(' ')}"`);
  }
  if (deger === undefined || deger === null || deger === false) return new Html('');
  return new Html(deger === true ? ` ${ad}` : ` ${ad}="${kacir(deger)}"`);
}

/** `{...ozellikler}` yayılımı (Alan.astro). */
export const spreadAttributes = (ozellikler) => new Html(Object.entries(ozellikler).map(([ad, deger]) => addAttribute(deger, ad).metin).join(''));
export const createComponent = (ciz) => ciz;
export const createAstro = () => ({});
export const createMetadata = () => ({});
// Yuva: testte verilen metin, ya da çağıran bileşenin derlenmiş yuvası (işlev).
export const renderSlot = (_, yuva) => (typeof yuva === 'function' ? yuva() : new Html(yuva ?? ''));
// Alt bileşen gerçekten çizilir (astro-ciz.mjs onu da derler); `Fragment` yalnız yuvasını verir.
export const renderComponent = (sonuc, _, Bilesen, ozellikler, yuvalar) =>
  typeof Bilesen === 'function' ? Bilesen(sonuc, ozellikler, yuvalar ?? {}) : (yuvalar?.default?.() ?? new Html(''));
const bos = () => new Html('');
export {
  bos as createTransitionScope, bos as defineScriptVars, bos as defineStyleVars, bos as maybeRenderHead,
  bos as mergeSlots, bos as renderHead, bos as renderScript, bos as renderTransition, bos as unescapeHTML,
};
