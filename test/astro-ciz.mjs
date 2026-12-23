// Bir .astro kaynağını derler ve verilen özellik ve yuvalarla HTML metnine çizer (astro-taslak.mjs ile).
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { transform } from '@astrojs/compiler';
import { yaz } from './astro-taslak.mjs';

export async function bilesen(kaynak, ad) {
  const { code } = await transform(kaynak, { filename: ad, internalURL: new URL('astro-taslak.mjs', import.meta.url).href });
  const dizin = await mkdtemp(join(tmpdir(), 'tarz-'));
  const dosya = join(dizin, `${ad}.ts`);
  // Geçici klasördeki kopyada bileşenin göreli yolları `astro/` klasörünü göstermeli.
  const kok = new URL('../astro/', import.meta.url);
  await writeFile(dosya, code.replace(/(from |import )(["'])(\.\.?\/[^"']+)\2/g, (_, once, __, yol) => `${once}"${new URL(yol, kok).href}"`));
  const { default: ciz } = await import(pathToFileURL(dosya).href);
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
