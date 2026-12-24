// Tarayıcı testlerinin ortağı: verilen gövdeyi paketin stilleriyle, sıkı CSP başlığıyla açar. Satır içi betik ve
// stil, dış kaynak çalışmaz; dosyalar diskten verilir, ağa istek gitmez. Tarayıcı yoksa (playwright-core tarayıcı
// indirmez) `atla` dolar; CI’de kurulu Chrome kullanılır ve atlanmaz.
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

let tarayici;
for (const secenek of [{}, { channel: 'chrome' }]) {
  try {
    tarayici = await chromium.launch(secenek);
    break;
  } catch {
    // sıradaki seçenek
  }
}
if (!tarayici && process.env.CI) throw new Error('Tarayıcı bulunamadı: davranış ölçülemedi.');

export const atla = tarayici ? false : 'tarayıcı yok (npx playwright-core install chromium)';
export const kapat = () => tarayici?.close();

export const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'";
const TUR = { css: 'text/css', js: 'text/javascript', woff2: 'font/woff2', svg: 'image/svg+xml' };

/**
 * `islem(sayfa, hatalar)`: `hatalar` konsol hataları, betik hataları ve CSP ihlalleridir. `betik`: js/ altından
 * yüklenecekler; `stil`: teste özgü kurallar (/deneme.css); `saat`: sayfanın saati elle ilerletilir.
 */
export async function ac(govde, islem, { genislik = 1366, yukseklik = 700, koyu = false, betik = [], stil = '', saat = false, baglam: ek = {} } = {}) {
  const baglam = await tarayici.newContext({ viewport: { width: genislik, height: yukseklik }, ...ek });
  const hatalar = [];
  const beden =
    `<!doctype html><html lang="tr"${koyu ? ' data-tema="koyu"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
    '<link rel="stylesheet" href="/css/hepsi.css"><link rel="stylesheet" href="/css/urun/asders.css"><link rel="stylesheet" href="/deneme.css"></head>' +
    `<body>${govde}${betik.map((b) => `<script src="/js/${b}"></script>`).join('')}</body></html>`;
  await baglam.route('**/*', async (yol) => {
    const { pathname } = new URL(yol.request().url());
    if (pathname === '/') return yol.fulfill({ contentType: 'text/html; charset=utf-8', headers: { 'content-security-policy': CSP }, body: beden });
    if (pathname === '/deneme.css') return yol.fulfill({ contentType: 'text/css', body: stil });
    try {
      await yol.fulfill({ contentType: TUR[pathname.split('.').pop()], body: await readFile(new URL(`..${pathname}`, import.meta.url)) });
    } catch {
      await yol.fulfill({ status: 404, body: '' });
    }
  });
  await baglam.addInitScript(() => {
    addEventListener('securitypolicyviolation', (o) => console.error(`CSP: ${o.violatedDirective} ${o.blockedURI}`));
  });
  const s = await baglam.newPage();
  s.on('pageerror', (e) => hatalar.push(String(e)));
  s.on('console', (m) => m.type() === 'error' && hatalar.push(m.text()));
  // Sayfanın saati durdurulur: yalnız testin `clock.runFor`u ilerletir.
  if (saat) {
    await s.clock.install({ time: 0 });
    await s.clock.pauseAt(1000);
  }
  await s.goto('http://tarz.test/');
  if (ek.javaScriptEnabled !== false) await s.evaluate(() => document.fonts.ready);
  try {
    return await islem(s, hatalar);
  } finally {
    await baglam.close();
  }
}
