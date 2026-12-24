// Eski vurgu adı `derzaman` 1.0.0'a kadar çalışır: 0.2.2'yi kullanan sitede değişiklik istemez. Siteler onu iki
// biçimde kullanıyor: stil olarak içe aktararak ve ham metnini okuyup `:root` seçicisini ürünün sınıfıyla
// değiştirerek (yapılandırmada `vurgu: "derzaman"`). İkincisi yüzünden dosya `@import` değil, kopyadır.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { oku, urunler } from './renk.mjs';

const eski = urunler.find((u) => u.ad === 'derzaman');
const yeni = urunler.find((u) => u.ad === 'cizelge');

test('takma ad: css/urun/derzaman.css paket yolundan çözülür', () => {
  assert.ok(existsSync(fileURLToPath(import.meta.resolve('@asders/tarz/css/urun/derzaman.css'))));
});

test('takma ad: eski dosyanın değerleri iki temada da yeni dosyayla aynı', () => {
  assert.deepEqual(eski.acik, yeni.acik);
  assert.deepEqual(eski.koyu, yeni.koyu);
  assert.equal(Object.keys(eski.acik).length, 4);
});

test('takma ad: kuralları dosyanın kendisinde durur (ham metin olarak okunabilir)', () => {
  const kurallar = (ad) => oku(`css/urun/${ad}.css`).replace(/\/\*[\s\S]*?\*\//g, '').trim();
  assert.doesNotMatch(kurallar('derzaman'), /@import/);
  assert.equal(kurallar('derzaman'), kurallar('cizelge'));
});

test('takma ad kalkacağı sürümle README’de yazılı', () => {
  assert.match(oku('README.md'), /`derzaman`[^\n]*1\.0\.0/);
});
