// Form istemcisi: hata cümlesi alanın altına yazılır, alana bağlanır, odak alana gider.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { formlariKur } from '../form/istemci.ts';
import { Oge, yay } from './sahte-dom.mjs';

let sayfa;

function alan(ad, { dataset = {}, value = '', kutu = true, yardim = false } = {}) {
  const girdi = new Oge({ id: `f-${ad}`, name: ad, dataset, value });
  if (yardim) girdi.setAttribute('aria-describedby', `f-${ad}-yardim`);
  return { girdi, kutu: kutu ? new Oge({ id: `f-${ad}-hata`, hidden: true }) : undefined };
}

function kur(alanlar, yanit, ek = {}) {
  const durum = (id, cumle) => new Oge({ id, textContent: cumle });
  const iletiler = [durum('gonderildi', 'Teşekkürler.'), durum('gecersiz-telefon', 'Telefon yanlış.'), durum('gecersiz-ad', 'Adınız boş kaldı.'), durum('gecersiz-iletisim-yanlis', 'Adres yanlış.'), durum('hata', 'Gönderilemedi.')];
  const girdiler = alanlar.map((a) => a.girdi);
  const dugme = new Oge({ textContent: 'Gönder', parentElement: new Oge() });
  const form = new Oge({
    querySelectorAll: (secici) => (secici === '[data-denetim]' ? girdiler.filter((g) => g.dataset.denetim) : girdiler),
    querySelector: (secici) => (secici.startsWith('button') ? dugme : null),
    reset() {},
  });
  for (const g of girdiler) g.form = form;
  const durumlar = new Oge({ querySelectorAll: () => iletiler, contains: () => false });
  const ozet = new Oge({ dataset: { ozet: '{sayi} alan eksik ya da yanlış.' } });
  const kabuk = new Oge({
    querySelector: (secici) =>
      ({ form, '[data-durumlar]': durumlar, '[data-yedek-uyari]': ek.uyari, '[data-ozet]': ozet })[secici] ?? null,
  });
  const kimlikler = new Map([...iletiler, ...alanlar.flatMap((a) => [a.kutu, a.sinir]).filter(Boolean)].map((o) => [o.id, o]));
  const istekler = [];
  globalThis.document = { readyState: 'complete', querySelectorAll: () => [kabuk], getElementById: (id) => kimlikler.get(id) ?? null };
  globalThis.window = new Oge();
  if (ek.turnstile) globalThis.window.turnstile = { reset() {} };
  globalThis.location = { hash: '' };
  globalThis.FormData = class {
    *[Symbol.iterator]() {
      for (const g of girdiler) yield [g.name, g.value];
    }
  };
  globalThis.fetch = async (...a) => {
    istekler.push(a);
    return { json: async () => yanit };
  };
  formlariKur();
  sayfa = { form, iletiler, istekler, dugme, ozet };
}

const gonder = async () => {
  yay(sayfa.form, 'submit');
  await new Promise((r) => setImmediate(r));
};
const acik = () => sayfa.iletiler.filter((i) => i.classList.contains('as-durum--acik')).map((i) => i.id);

beforeEach(() => {
  Oge.odakli = undefined;
});

test('boş zorunlu seçim kutusu: gönderilmez, cümle altında, bağlı ve odakta', async () => {
  const konu = alan('konu', { dataset: { denetim: 'metin', bos: 'Konu seçin.' } });
  kur([konu], { durum: 'gonderildi' });
  await gonder();
  assert.equal(sayfa.istekler.length, 0);
  assert.equal(Oge.odakli, konu.girdi);
  assert.equal(konu.kutu.textContent, 'Konu seçin.');
  assert.equal(konu.kutu.hidden, false);
  assert.equal(konu.girdi.getAttribute('aria-invalid'), 'true');
  assert.equal(konu.girdi.getAttribute('aria-describedby'), 'f-konu-hata');
  konu.girdi.value = 'lisans';
  yay(sayfa.form, 'change', konu.girdi);
  assert.equal(konu.kutu.hidden, true);
  assert.equal(konu.girdi.getAttribute('aria-describedby'), null);
});

test('isteğe bağlı telefon: boşken gönderilir, bozukken gönderilmez, yardım bağı korunur', async () => {
  const tel = alan('telefon', { dataset: { denetim: 'telefon', istegeBagli: '', yanlis: 'En az 7 rakam.' }, yardim: true });
  kur([tel], { durum: 'gonderildi' });
  await gonder();
  assert.equal(sayfa.istekler.length, 1);
  tel.girdi.value = '123';
  await gonder();
  assert.equal(sayfa.istekler.length, 1);
  assert.equal(tel.girdi.getAttribute('aria-describedby'), 'f-telefon-yardim f-telefon-hata');
  assert.equal(tel.kutu.textContent, 'En az 7 rakam.');
});

test('sunucunun alan hatası: alanın altına yazılır, odak alana gider, üstte ileti açılmaz', async () => {
  const tel = alan('telefon', { value: '0532 000 00 00', yardim: true });
  kur([tel], { durum: 'gecersiz', alanlar: ['telefon'] });
  await gonder();
  assert.equal(Oge.odakli, tel.girdi);
  assert.equal(tel.kutu.textContent, 'Telefon yanlış.');
  assert.equal(tel.girdi.getAttribute('aria-invalid'), 'true');
  assert.equal(tel.girdi.getAttribute('aria-describedby'), 'f-telefon-yardim f-telefon-hata');
  assert.deepEqual(acik(), []);
  assert.equal(sayfa.dugme.disabled, false);
  // Yazınca temizlenir.
  yay(sayfa.form, 'input', tel.girdi);
  assert.equal(tel.kutu.hidden, true);
  assert.equal(tel.girdi.getAttribute('aria-describedby'), 'f-telefon-yardim');
});

test('hatalı alan görünümün ortasına kaydırılır (ekran klavyesi açıkken de görünsün)', async () => {
  const ad = alan('ad', { dataset: { denetim: 'metin', bos: 'Adınızı yazın.' } });
  const kaydirmalar = [];
  ad.girdi.closest = () => ({ scrollIntoView: (ayar) => kaydirmalar.push(ayar) });
  kur([ad], { durum: 'gonderildi' });
  await gonder();
  assert.deepEqual(kaydirmalar, [{ block: 'center' }]);
});

test('data-kodlar: alan adından farklı sunucu kodu o alana gider', async () => {
  const adres = alan('adres', { dataset: { denetim: 'eposta-telefon', kodlar: 'iletisim-bos iletisim-yanlis' }, value: 'ad@ornek.com' });
  kur([adres], { durum: 'gecersiz', alanlar: ['iletisim-yanlis'] });
  await gonder();
  assert.equal(Oge.odakli, adres.girdi);
  assert.equal(adres.kutu.textContent, 'Adres yanlış.');
  assert.deepEqual(acik(), []);
});

test('eşi olmayan, kutusuz ya da gizli alan: ileti formun üstünde ve odakta', async () => {
  for (const ayar of [{ kutu: false }, {}]) {
    const ad = alan('ad', { value: 'Deneme', ...ayar });
    if (ayar.kutu !== false) ad.girdi.gorunur = false;
    kur([ad], { durum: 'gecersiz', alanlar: ['ad'] });
    await gonder();
    assert.deepEqual(acik(), ['gecersiz-ad']);
    assert.equal(Oge.odakli.id, 'gecersiz-ad');
  }
  kur([alan('adres', { value: 'x' })], { durum: 'gecersiz', alanlar: ['iletisim-yanlis'] });
  await gonder();
  assert.deepEqual(acik(), ['gecersiz-iletisim-yanlis']);
});

test('yeni gönderim sunucunun eski alan hatasını siler; sitenin kutudaki sözü geri gelir', async () => {
  const konu = alan('telefon', { value: '0532 000 00 00' });
  konu.kutu.textContent = 'sitenin sözü';
  kur([konu], { durum: 'gecersiz', alanlar: ['telefon'] });
  await gonder();
  assert.equal(konu.kutu.textContent, 'Telefon yanlış.');
  globalThis.fetch = async () => ({ json: async () => ({ durum: 'gonderildi' }) });
  await gonder();
  assert.equal(konu.kutu.hidden, true);
  assert.equal(konu.kutu.textContent, 'sitenin sözü');
  assert.deepEqual(acik(), ['gonderildi']);
});

test('yeni "Gönder" önceki sonuç iletisini siler, alan hatalı olsa bile', async () => {
  const ad = alan('ad', { dataset: { denetim: 'metin', bos: 'Adınızı yazın.' }, value: 'Deneme' });
  kur([ad], { durum: 'hata' });
  await gonder();
  assert.deepEqual(acik(), ['hata']);
  ad.girdi.value = ' ';
  await gonder();
  assert.deepEqual(acik(), []);
});

const SOZ = '5000 harften fazlası yazılmaz.';
function sinirliMesaj() {
  const mesaj = alan('mesaj', { yardim: true });
  mesaj.girdi.setAttribute('maxlength', '5000');
  mesaj.sinir = new Oge({ id: 'f-mesaj-sinir', dataset: { soz: SOZ } });
  return mesaj;
}

test('sınır sözü yüzde 90 dolunca boş canlı bölgeye yazılır ve alana bağlanır, azalınca silinir', () => {
  const mesaj = sinirliMesaj();
  kur([mesaj], {});
  for (const [uzunluk, dolu] of [[10, false], [4499, false], [4500, true], [5000, true], [5, false]]) {
    mesaj.girdi.value = 'a'.repeat(uzunluk);
    yay(sayfa.form, 'input', mesaj.girdi);
    assert.equal(mesaj.sinir.textContent, dolu ? SOZ : '', String(uzunluk));
    assert.equal(mesaj.girdi.getAttribute('aria-describedby'), dolu ? 'f-mesaj-yardim f-mesaj-sinir' : 'f-mesaj-yardim');
  }
});

test('başarılı gönderimden sonra sınır sözü silinir', async () => {
  const mesaj = sinirliMesaj();
  kur([mesaj], { durum: 'gonderildi' });
  // Gerçek "reset" alanı boşaltır; sahte form için burada.
  sayfa.form.reset = () => (mesaj.girdi.value = '');
  mesaj.girdi.value = 'a'.repeat(4600);
  yay(sayfa.form, 'input', mesaj.girdi);
  assert.equal(mesaj.sinir.textContent, SOZ);
  await gonder();
  assert.deepEqual(acik(), ['gonderildi']);
  assert.equal(mesaj.sinir.textContent, '');
  assert.equal(mesaj.girdi.getAttribute('aria-describedby'), 'f-mesaj-yardim');
});

test('hatalı gönderim tek cümleyle duyurulur: kaç alan; düzelince cümle silinir', async () => {
  const ad = alan('ad', { dataset: { denetim: 'metin', bos: 'Adınızı yazın.' } });
  const konu = alan('konu', { dataset: { denetim: 'metin', bos: 'Konu seçin.' } });
  kur([ad, konu], { durum: 'gonderildi' });
  await gonder();
  assert.equal(sayfa.ozet.textContent, '2 alan eksik ya da yanlış.');
  ad.girdi.value = 'Deneme';
  await gonder();
  assert.equal(sayfa.ozet.textContent, '1 alan eksik ya da yanlış.');
  konu.girdi.value = 'lisans';
  await gonder();
  assert.equal(sayfa.ozet.textContent, '');
  assert.equal(sayfa.istekler.length, 1);
});

function yedekKur(turnstile) {
  const bag = new Oge({ href: 'mailto:ad@example.com' });
  const uyari = new Oge({ hidden: true, dataset: { eposta: 'ad@example.com', konu: 'Site formu' }, querySelector: () => bag });
  const ad = alan('ad');
  ad.girdi.labels = [{ textContent: 'Adınız' }];
  const bal = alan('website', { value: 'robot' });
  kur([ad, bal], { durum: 'gonderildi' }, { uyari, turnstile });
  return { bag, uyari, ad };
}

test('robot denetimi açılmadıysa: uyarı görünür, "Gönder" gizlenir, istek gitmez, e-posta yazılanlarla dolar', async () => {
  const { bag, uyari, ad } = yedekKur(false);
  assert.equal(uyari.hidden, false);
  assert.equal(sayfa.dugme.parentElement.hidden, true);
  ad.girdi.value = 'İlknur Şahin';
  yay(sayfa.form, 'input', ad.girdi);
  const adres = new URL(bag.href);
  assert.equal(adres.pathname, 'ad@example.com');
  assert.equal(adres.searchParams.get('subject'), 'Site formu');
  assert.equal(adres.searchParams.get('body'), 'Adınız: İlknur Şahin');
  await gonder();
  assert.equal(sayfa.istekler.length, 0);
  assert.equal(Oge.odakli, uyari);
  ad.girdi.value = 'a'.repeat(5000);
  yay(sayfa.form, 'input', ad.girdi);
  assert.ok(new URL(bag.href).searchParams.get('body').length <= 1501);
});

test('robot denetimi açıldıysa yedek uyarı görünmez, form gönderilir', async () => {
  const { uyari } = yedekKur(true);
  assert.equal(uyari.hidden, true);
  await gonder();
  assert.equal(sayfa.istekler.length, 1);
});
