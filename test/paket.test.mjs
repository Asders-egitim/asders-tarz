// Paketin dışarıya verdiği yollar, Astro bileşenlerinin derlenmesi ve herkese gösterilen metin.
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { transform } from '@astrojs/compiler';
import { yazimDuzelt } from '../metin/yazim.ts';
import { oku } from './renk.mjs';

const paket = JSON.parse(oku('package.json'));
const kok = new URL('../', import.meta.url);

/** `"./form/*": "./form/*.ts"` gibi bir satırın karşıladığı alt yollar. */
function altYollar(anahtar, hedef) {
  if (!anahtar.includes('*')) return [anahtar];
  const [dizin, son] = hedef.split('*');
  return readdirSync(new URL(dizin, kok), { recursive: true })
    .map((d) => d.replaceAll('\\', '/'))
    .filter((d) => d.includes('.') && d.endsWith(son))
    .map((d) => anahtar.replace('*', d.slice(0, d.length - son.length)));
}

for (const [anahtar, hedef] of Object.entries(paket.exports)) {
  test(`exports ${anahtar}: her yol paket adıyla çözülür ve dosyası vardır`, () => {
    const yollar = altYollar(anahtar, hedef);
    assert.ok(yollar.length > 0, `${hedef} altında dosya yok`);
    for (const yol of yollar) {
      const adres = import.meta.resolve(paket.name + yol.slice(1));
      assert.ok(existsSync(fileURLToPath(adres)), yol);
    }
  });
}

test('files listesindeki her klasör ve dosya var', () => {
  for (const ad of paket.files) assert.ok(existsSync(new URL(ad, kok)), ad);
});

test('README ve sitelerin kullandığı yollar çözülür', async () => {
  const yollar = [...oku('README.md').matchAll(/["'](@asders\/tarz\/[^"'?]+)/g)].map((e) => e[1]);
  assert.ok(yollar.length > 5);
  for (const yol of yollar) assert.ok(existsSync(fileURLToPath(import.meta.resolve(yol))), yol);
  for (const form of ['denetim', 'durumlar', 'kanallar']) await import(`${paket.name}/form/${form}`);
});

for (const ad of readdirSync(new URL('astro/', kok)).filter((d) => d.endsWith('.astro'))) {
  test(`astro/${ad}: derlenir`, async () => {
    const sonuc = await transform(oku(`astro/${ad}`), { filename: ad });
    assert.deepEqual(sonuc.diagnostics.filter((d) => d.severity === 1), []);
    assert.ok(sonuc.code.length > 0);
    for (const [, yol] of oku(`astro/${ad}`).matchAll(/from "(\.[^"]+)"|import "(\.[^"]+)"/g)) {
      if (yol) assert.ok(existsSync(new URL(`astro/${yol}`, kok)), yol);
    }
  });
}

test('ürünün eski adı paketin hiçbir metninde, örneğinde ve belgesinde geçmez', () => {
  const dosyalar = ['README.md', 'package.json', 'kimlik.json', 'tarz.json'];
  for (const dizin of ['astro', 'css', 'docs', 'form', 'js', 'metin', 'ornek']) {
    for (const d of readdirSync(new URL(`${dizin}/`, kok), { recursive: true })) {
      if (/\.(astro|css|js|md|ts|html|svg)$/.test(d)) dosyalar.push(`${dizin}/${d.replaceAll('\\', '/')}`);
    }
  }
  assert.ok(dosyalar.length > 20);
  // Küçük harfli `derzaman` yalnız takma ad olarak kalır (dosya adı); görünen ad büyük harfle yazılırdı.
  for (const dosya of dosyalar) assert.doesNotMatch(oku(dosya), /Derzaman|derzaman\.com|derszaman/, dosya);
});

test('tarz.json: yedi ilke, her birinde başlık ve cümle', () => {
  const { ilkeler } = JSON.parse(oku('tarz.json'));
  assert.equal(ilkeler.length, 7);
  for (const i of ilkeler) assert.ok(i.baslik && /[.!?]$/.test(i.cumle), i.baslik);
});

test('yazım: kesme ’, sayı ile birim ve "ders programı" bölünmez, "e-posta" tireden kopmaz', () => {
  const sonuc = yazimDuzelt("Çizelge'de 1024 x 640 ekranda 5 adım; ders programı ve e-posta. 6.1'de.");
  assert.equal(sonuc, 'Çizelge’de 1024\u00a0×\u00a0640\u00a0ekranda 5\u00a0adım; ders\u00a0programı ve e-\u2060posta. 6.1’de.');
  assert.equal(yazimDuzelt(sonuc), sonuc);
  assert.equal(yazimDuzelt("'tek tırnak' ve https://ornek.com/a-b"), "'tek tırnak' ve https://ornek.com/a-b");
});

test('kesme işareti tek biçim: paketin gösterilen metinlerinde düz \' yok', () => {
  for (const dosya of ['tarz.json', 'ornek/index.html', 'ornek/asders.html']) {
    assert.doesNotMatch(oku(dosya), /\p{L}'\p{L}/u, dosya);
  }
});
