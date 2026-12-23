// Formların saf kuralları: alan denetimi, sunucu yanıtından durum kimliği, iletişim yolları.
// .ts dosyaları Node'un tür soymasıyla doğrudan okunur.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DENEME_SITE_ANAHTARI, denemeAnahtariMi, siteAnahtariSec } from '../form/anahtar.ts';
import { alanHatasi, EN_AZ_RAKAM, EN_UZUN_MESAJ } from '../form/denetim.ts';
import { durumKimligi, HATA, hataKodu } from '../form/durumlar.ts';
import { epostaAdresi, iletisimYollari } from '../form/kanallar.ts';

const TURLER = ['metin', 'eposta', 'eposta-telefon', 'telefon', 'sayi'];

test('boş ve yalnız boşluk: zorunlu alanda "bos", isteğe bağlıda hatasız', () => {
  for (const tur of TURLER) {
    for (const deger of ['', '   ', '\n\t ', ' ']) {
      assert.equal(alanHatasi(deger, tur), 'bos', `${tur} ${JSON.stringify(deger)}`);
      assert.equal(alanHatasi(deger, tur, false), '', `${tur} ${JSON.stringify(deger)} isteğe bağlı`);
    }
  }
});

test('metin: Türkçe harf ve çok uzun yazı geçer (uzunluğu maxlength ve sunucu tutar)', () => {
  for (const deger of ['İlknur Şahin', 'ğüşıöç', 'Ş', 'a'.repeat(EN_UZUN_MESAJ * 4)]) {
    assert.equal(alanHatasi(deger, 'metin'), '');
  }
});

test('e-posta: düzgün adresler (Türkçe harfli dahil) geçer, yarım ve bozuklar "yanlis"', () => {
  for (const deger of ['ad@ornek.com', '  ad@ornek.com  ', 'ilknur.şahin@örnek.com.tr', `${'a'.repeat(5000)}@ornek.com`]) {
    assert.equal(alanHatasi(deger, 'eposta'), '', deger.slice(0, 40));
  }
  for (const deger of ['ad', 'ad@', '@ornek.com', 'ad@ornek', 'ad @ornek.com', 'a@b@ornek.com', '<ad@ornek.com>', 'ad@ornek.', 'İlknur']) {
    assert.equal(alanHatasi(deger, 'eposta'), 'yanlis', deger);
  }
});

test(`telefon: ${EN_AZ_RAKAM - 1} rakam "yanlis", ${EN_AZ_RAKAM} rakam geçer`, () => {
  assert.equal(EN_AZ_RAKAM, 7);
  for (const tur of ['eposta-telefon', 'telefon']) {
    assert.equal(alanHatasi('123456', tur), 'yanlis', tur);
    assert.equal(alanHatasi('12 34 56', tur), 'yanlis', tur);
    assert.equal(alanHatasi('1234567', tur), '', tur);
    assert.equal(alanHatasi('+90 (532) 000-00-00', tur), '', tur);
    assert.equal(alanHatasi('0532.000.00.00', tur), '', tur);
    for (const deger of ['-------', '(   )  -  ', '0532 000 00 0O', 'beş yüz otuz iki', '0532 000 00 00 dahili 3']) {
      assert.equal(alanHatasi(deger, tur), 'yanlis', `${tur} ${deger}`);
    }
  }
});

test('telefon e-posta yerine geçmez, e-posta telefon yerine geçmez', () => {
  assert.equal(alanHatasi('0532 000 00 00', 'eposta'), 'yanlis');
  assert.equal(alanHatasi('ad@ornek.com', 'telefon'), 'yanlis');
  assert.equal(alanHatasi('ad@ornek.com', 'eposta-telefon'), '');
});

test('e-posta: sunucunun geri çevirdiği virgül, noktalı virgül, tırnak ve ayraç burada da "yanlis"', () => {
  for (const deger of ['deneme@ornek,com.tr', 'a,"x";b@ornek.com', 'a;b@ornek.com', 'a:b@ornek.com', '(a)@ornek.com', 'a[1]@ornek.com', 'a\\b@ornek.com']) {
    assert.equal(alanHatasi(deger, 'eposta'), 'yanlis', deger);
  }
});

test('sayı: 1 ile 9999 arası tam sayı', () => {
  for (const deger of ['1', '7', '42', '9999', ' 12 ']) assert.equal(alanHatasi(deger, 'sayi', false), '', deger);
  for (const deger of ['0', '-5', '12.5', '12,5', '10000', '007', '1e3', 'bilmiyorum']) {
    assert.equal(alanHatasi(deger, 'sayi', false), 'yanlis', deger);
  }
});

test('isteğe bağlı alana yazılan bozuk şey yine "yanlis"', () => {
  assert.equal(alanHatasi('123', 'telefon', false), 'yanlis');
  assert.equal(alanHatasi('ad@', 'eposta', false), 'yanlis');
});

test('hataKodu: yalnız "gecersiz" yanıtının ilk kodu', () => {
  assert.equal(hataKodu({ durum: 'gecersiz', alanlar: ['telefon', 'ad'] }), 'telefon');
  for (const yanit of [undefined, null, 'gecersiz', 7, {}, { durum: 'gecersiz' }, { durum: 'gecersiz', alanlar: [] }, { durum: 'gecersiz', alanlar: [3] }, { durum: 'gecersiz', alanlar: 'ad' }, { durum: 'hata', alanlar: ['ad'] }]) {
    assert.equal(hataKodu(yanit), undefined, JSON.stringify(yanit));
  }
});

const BILINEN = ['gonderildi', 'cok-fazla', 'gecersiz-ad', 'gecersiz-iletisim-yanlis', HATA];

test('durumKimligi: bilinen durum ve alan kodu kimliğe döner', () => {
  assert.equal(durumKimligi({ durum: 'gonderildi' }, BILINEN), 'gonderildi');
  assert.equal(durumKimligi({ durum: 'cok-fazla', alanlar: ['ad'] }, BILINEN), 'cok-fazla');
  assert.equal(durumKimligi({ durum: 'gecersiz', alanlar: ['ad'] }, BILINEN), 'gecersiz-ad');
  assert.equal(durumKimligi({ durum: 'gecersiz', alanlar: ['iletisim-yanlis'] }, BILINEN), 'gecersiz-iletisim-yanlis');
});

test('durumKimligi: tanınmayan, bozuk ya da boş her yanıt "hata"', () => {
  for (const yanit of [undefined, null, '', 'gonderildi', 0, [], {}, { durum: 1 }, { hata: 'yapilandirilmamis' }, { durum: 'başka' }, { durum: 'gecersiz' }, { durum: 'gecersiz', alanlar: ['yok'] }]) {
    assert.equal(durumKimligi(yanit, BILINEN), HATA, JSON.stringify(yanit));
  }
});

const ETIKET = { eposta: 'E-posta', telefon: 'Telefon', whatsapp: 'WhatsApp' };
const ayar = (ek = {}) => ({ telefon: '', whatsapp: '', eposta: '', yanitSuresi: '', ...ek });

test('iletişim yolları: boş ya da yalnız boşluk olan alan satır üretmez', () => {
  assert.deepEqual(iletisimYollari(ayar(), 'ornek.com', ETIKET), []);
  assert.deepEqual(iletisimYollari(ayar({ telefon: '  ', whatsapp: ' ', eposta: '   ' }), 'ornek.com', ETIKET), []);
  assert.equal(epostaAdresi(ayar({ eposta: ' ' }), 'ornek.com'), '');
});

test('iletişim yolları: sıra, bağlantı ve görünen değer', () => {
  const yollar = iletisimYollari(ayar({ eposta: 'bilgi', telefon: '+90 (532) 000-00-00', whatsapp: '0532 000 00 00' }), 'ornek.com', ETIKET);
  assert.deepEqual(
    yollar.map((y) => [y.tur, y.etiket, y.deger, y.href]),
    [
      ['eposta', 'E-posta', 'bilgi@ornek.com', 'mailto:bilgi@ornek.com'],
      ['telefon', 'Telefon', '+90 (532) 000-00-00', 'tel:+905320000000'],
      ['whatsapp', 'WhatsApp', '0532 000 00 00', 'https://wa.me/905320000000'],
    ],
  );
});

test('WhatsApp: baştaki 0 ülke koduna (90), 00 ve + olduğu gibi ülke koduna döner', () => {
  const wa = (numara) => iletisimYollari(ayar({ whatsapp: numara }), 'ornek.com', ETIKET)[0].href;
  assert.equal(wa('0532 000 00 00'), 'https://wa.me/905320000000');
  assert.equal(wa('+90 532 000 00 00'), 'https://wa.me/905320000000');
  assert.equal(wa('0090 532 000 00 00'), 'https://wa.me/905320000000');
  assert.equal(wa('+49 721 0000000'), 'https://wa.me/497210000000');
});

test('telefon bağlantısı: yerel numarada + eklenmez', () => {
  const [yol] = iletisimYollari(ayar({ telefon: '0312 000 00 00' }), 'ornek.com', ETIKET);
  assert.equal(yol.href, 'tel:03120000000');
});

test('Turnstile anahtarı: deneme anahtarları tanınır, gerçek anahtar değil', () => {
  for (const anahtar of [DENEME_SITE_ANAHTARI, '2x00000000000000000000AB', '3x00000000000000000000FF']) {
    assert.equal(denemeAnahtariMi(anahtar), true, anahtar);
  }
  for (const anahtar of ['0x4AAAAAAAbcdefghij', '']) assert.equal(denemeAnahtariMi(anahtar), false, anahtar);
});

test('Turnstile anahtarı: açık formda üretim derlemesi anahtarsız ya da deneme anahtarıyla kırılır', () => {
  for (const anahtar of [undefined, '', DENEME_SITE_ANAHTARI]) {
    assert.throws(() => siteAnahtariSec({ anahtar, formAcik: true, uretim: true }), /PUBLIC_TURNSTILE_SITEKEY/);
  }
  assert.equal(siteAnahtariSec({ anahtar: '0x4AAAgercek', formAcik: true, uretim: true }), '0x4AAAgercek');
  assert.equal(siteAnahtariSec({ anahtar: undefined, formAcik: true, uretim: false }), DENEME_SITE_ANAHTARI);
  assert.equal(siteAnahtariSec({ anahtar: '', formAcik: false, uretim: true }), DENEME_SITE_ANAHTARI);
});
