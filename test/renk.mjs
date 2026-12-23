// Renk ölçümünün ortak yardımcıları: belirteç ayrıştırma, WCAG karşıtlığı, CIE76 ΔE.
import { readFileSync, readdirSync } from 'node:fs';

const kok = new URL('../', import.meta.url);
export const oku = (yol) => readFileSync(new URL(yol, kok), 'utf8');

/** `secici { ... }` bloğundaki --as-* tanımları. Yalnız en dıştaki kurallar okunur, @media atlanır. */
function bloklar(css) {
  const temiz = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const sonuc = { acik: {}, koyu: {} };
  let derinlik = 0;
  let baslik = '';
  let govde = '';
  for (const c of temiz) {
    if (c === '{') {
      derinlik++;
      if (derinlik === 1) continue;
    } else if (c === '}') {
      derinlik--;
      if (derinlik === 0) {
        const secici = baslik.replace(/\s+/g, '');
        const hedef = secici === ':root' ? sonuc.acik : secici === ':root[data-tema="koyu"]' ? sonuc.koyu : null;
        if (hedef) {
          for (const [, ad, deger] of govde.matchAll(/(--as-[\w-]+)\s*:\s*([^;]+);/g)) hedef[ad] = deger.trim();
        }
        baslik = '';
        govde = '';
        continue;
      }
    }
    if (derinlik === 0) baslik += c;
    else govde += c;
  }
  return sonuc;
}

export const cekirdek = bloklar(oku('css/belirtec.css'));

export const urunler = readdirSync(new URL('css/urun/', kok))
  .filter((d) => d.endsWith('.css'))
  .map((d) => ({ ad: d.replace('.css', ''), ...bloklar(oku(`css/urun/${d}`)) }));

/** Tarayıcıdaki sırayla birleştirir: koyu seçici daha özgül olduğu için açık ürün değerini de ezer. */
export function temalar(urun) {
  const acik = { ...cekirdek.acik, ...urun.acik };
  return { acik, koyu: { ...acik, ...cekirdek.koyu, ...urun.koyu } };
}

function dogrusal(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex ?? '')) throw new Error(`#rrggbb bekleniyordu, gelen: ${hex}`);
  return [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
}

function parlaklik(hex) {
  const [r, g, b] = dogrusal(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG karşıtlık oranı, 1 ile 21 arası. */
export function oran(a, b) {
  const [x, y] = [parlaklik(a), parlaklik(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function lab(hex) {
  const [r, g, b] = dogrusal(hex);
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** CIE76 renk uzaklığı. */
export function deltaE(a, b) {
  const [p, q] = [lab(a), lab(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
