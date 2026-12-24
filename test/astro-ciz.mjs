// Bir .astro kaynağını derler ve verilen özellik ve yuvalarla HTML metnine çizer (astro-taslak.mjs ile).
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { transform } from '@astrojs/compiler';
import { yaz } from './astro-taslak.mjs';

// Geçici klasördeki kopyada bileşenin göreli yolları `astro/` klasörünü göstermeli.
const kok = new URL('../astro/', import.meta.url);

/** Bileşeni `dizin`e derler; çağırdığı `.astro` bileşenleri de aynı yere derlenir. Dönüş: derlenen dosyanın adresi. */
async function derle(kaynak, ad, dizin) {
  const { code } = await transform(kaynak, { filename: ad, internalURL: new URL('astro-taslak.mjs', import.meta.url).href });
  const cocuklar = new Map();
  for (const [, yol] of code.matchAll(/(?:from |import )["'](\.\/[^"']+\.astro)["']/g)) {
    const cocuk = yol.slice(2, -'.astro'.length);
    cocuklar.set(yol, await derle(await readFile(new URL(yol, kok), 'utf8'), cocuk, dizin));
  }
  const dosya = join(dizin, `${ad}.ts`);
  await writeFile(dosya, code.replace(/(from |import )(["'])(\.\.?\/[^"']+)\2/g, (_, once, __, yol) => `${once}"${cocuklar.get(yol) ?? new URL(yol, kok).href}"`));
  return pathToFileURL(dosya).href;
}

export async function bilesen(kaynak, ad) {
  const dizin = await mkdtemp(join(tmpdir(), 'tarz-'));
  const { default: ciz } = await import(await derle(kaynak, ad, dizin));
  await rm(dizin, { recursive: true, force: true });
  return (ozellikler = {}, yuvalar = {}, astro = {}) => {
    // `astro`: bileşenin okuduğu öbür `Astro` alanları (ör. `site`, `url`).
    const sonuc = { createAstro: (props, slots) => ({ props, slots: { has: (y) => y in slots }, ...astro }) };
    // Boşluk farkı sayılmaz: etiketlerin ve sözlerin sırası karşılaştırılır.
    return yaz(ciz(sonuc, ozellikler, yuvalar))
      .replace(/\s+/g, ' ')
      .replace(/> /g, '>')
      .replace(/ </g, '<')
      .trim();
  };
}
