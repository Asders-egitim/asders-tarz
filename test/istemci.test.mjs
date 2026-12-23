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

const TAMAMLANMADI = 'Robot denetimi tamamlanmadı. Yukarıdaki kutuyu işaretleyip yeniden gönderin.';
const BETIK = 'https://challenges.cloudflare.com/turnstile/v0/api.js';

/** Sahte Turnstile kutusu: `belirtec` dolunca gizli alan değeri verir. */
function turnstileKutusu() {
  const kutu = new Oge({ belirtec: '' });
  kutu.querySelector = () => (kutu.belirtec ? { value: kutu.belirtec } : null);
  kutu.scrollIntoView = () => {};
  return kutu;
}

function kur(alanlar, yanit, ek = {}) {
  const durum = (id, cumle) => new Oge({ id, textContent: cumle });
  const iletiler = [durum('gonderildi', 'Teşekkürler.'), durum('gecersiz-telefon', 'Telefon yanlış.'), durum('gecersiz-ad', 'Adınız boş kaldı.'), durum('gecersiz-iletisim-yanlis', 'Adres yanlış.'), durum('hata', 'Gönderilemedi.')];
  const girdiler = alanlar.map((a) => a.girdi);
  const dugme = new Oge({ textContent: 'Gönder', parentElement: new Oge() });
  const bekleme = new Oge({ dataset: { bekleme: 'Robot denetimi hazırlanıyor…', tamamlanmadi: TAMAMLANMADI } });
  const form = new Oge({
    querySelectorAll: (secici) => (secici === '[data-denetim]' ? girdiler.filter((g) => g.dataset.denetim) : girdiler),
    querySelector: (secici) => {
      if (secici === '.cf-turnstile') return ek.kutu ?? null;
      return secici.startsWith('button') ? dugme : null;
    },
    reset() {},
  });
  for (const g of girdiler) g.form = form;
  const durumlar = new Oge({ querySelectorAll: () => iletiler, contains: () => false });
  const ozet = new Oge({ dataset: { ozet: '{sayi} alan eksik ya da yanlış.' } });
  const kabukYap = (f) =>
    new Oge({
      querySelector: (secici) =>
        ({ form: f, '[data-durumlar]': durumlar, '[data-yedek-uyari]': ek.uyari, '[data-ozet]': ozet, '[data-bekleme]': bekleme })[secici] ?? null,
    });
  const kabuklar = [kabukYap(form)];
  const ikinci = ek.ikinciForm ? new Oge({ querySelectorAll: () => [], querySelector: () => ek.kutu }) : undefined;
  if (ikinci) kabuklar.push(kabukYap(ikinci));
  const kimlikler = new Map([...iletiler, ...alanlar.flatMap((a) => [a.kutu, a.sinir]).filter(Boolean)].map((o) => [o.id, o]));
  const istekler = [];
  const betikler = [];
  globalThis.document = {
    querySelectorAll: () => kabuklar,
    getElementById: (id) => kimlikler.get(id) ?? null,
    querySelector: () => ek.eldekiBetik ?? null,
    createElement: () => new Oge(),
    head: { append: (o) => betikler.push(o) },
  };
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
  sayfa = { form, ikinci, iletiler, istekler, dugme, ozet, bekleme, betikler };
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

/** Robot denetimli form; `yedek` false ise yedek yol verilmemiş gibi. */
function robotKur({ yedek = true, alanAyari, ...ek } = {}) {
  const bag = new Oge({ href: 'mailto:ad@example.com' });
  const uyari = yedek
    ? new Oge({ hidden: true, textContent: 'Robot denetimi açılamadı.', dataset: { eposta: 'ad@example.com', konu: 'Site formu' }, querySelector: () => bag })
    : undefined;
  const ad = alan('ad', alanAyari);
  ad.girdi.labels = [{ textContent: 'Adınız' }];
  const bal = alan('website', { value: 'robot' });
  const kutu = turnstileKutusu();
  kur([ad, bal], { durum: 'gonderildi' }, { uyari, kutu, ...ek });
  return { bag, uyari, ad, kutu };
}

const tur = () => new Promise((r) => setImmediate(r));
/** Betik yüklendi: `turnstile` false ise engelleyicinin boş dosyası gibi. */
const yuklendi = async (turnstile = true) => {
  if (turnstile) globalThis.window.turnstile = { reset() {} };
  yay(sayfa.betikler[0], 'load');
  await tur();
};
/** Sahte saati `ms` kadar, betiğin yoklama aralığıyla ilerletir. */
const gecir = async (t, ms) => {
  for (let i = 0; i < ms; i += 100) {
    t.mock.timers.tick(100);
    await tur();
  }
};

test('sayfa açılışında betik eklenmez, yedek uyarı da görünmez', () => {
  const { uyari } = robotKur();
  assert.equal(sayfa.betikler.length, 0);
  assert.equal(uyari.hidden, true);
  assert.notEqual(sayfa.dugme.parentElement.hidden, true);
});

test('ilk etkileşimde betik bir kez eklenir (odak, dokunma, yazma)', () => {
  for (const olay of ['focusin', 'pointerdown', 'touchstart', 'input']) {
    robotKur();
    yay(sayfa.form, olay, new Oge());
    assert.equal(sayfa.betikler.length, 1, olay);
    for (const sonraki of ['focusin', 'pointerdown', 'touchstart', 'input']) yay(sayfa.form, sonraki, new Oge());
    assert.equal(sayfa.betikler.length, 1, olay);
    assert.equal(sayfa.betikler[0].src, BETIK);
    assert.equal(sayfa.betikler[0].async, true);
  }
});

test('iki formda tek betik; açılamazsa ikisi de yedek yola geçer', async () => {
  const { uyari } = robotKur({ ikinciForm: true });
  yay(sayfa.form, 'focusin');
  yay(sayfa.ikinci, 'focusin');
  assert.equal(sayfa.betikler.length, 1);
  yay(sayfa.betikler[0], 'error');
  await tur();
  assert.equal(uyari.hidden, false);
});

test('betik sayfada zaten varsa yeniden eklenmez, yüklenmesi beklenir', async () => {
  const eldekiBetik = new Oge();
  const { uyari } = robotKur({ eldekiBetik });
  yay(sayfa.form, 'focusin');
  assert.equal(sayfa.betikler.length, 0);
  yay(eldekiBetik, 'error');
  await tur();
  assert.equal(uyari.hidden, false);

  robotKur({ turnstile: true });
  yay(sayfa.form, 'focusin');
  assert.equal(sayfa.betikler.length, 0);
});

test('denetim formu olmayan sayfada etkileşim betik eklemez', () => {
  kur([alan('ad')], {});
  yay(sayfa.form, 'focusin');
  assert.equal(sayfa.betikler.length, 0);
});

test('belirteçsiz gönderim bekler; belirteç gelince kendiliğinden sürer', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { uyari, kutu } = robotKur();
  await gonder();
  assert.equal(sayfa.betikler.length, 1);
  assert.equal(sayfa.bekleme.textContent, 'Robot denetimi hazırlanıyor…');
  assert.equal(sayfa.dugme.disabled, true);
  await yuklendi();
  await gecir(t, 3000);
  assert.equal(sayfa.istekler.length, 0);
  assert.deepEqual(acik(), []);
  kutu.belirtec = 'belirtec';
  await gecir(t, 100);
  assert.equal(sayfa.istekler.length, 1);
  assert.deepEqual(acik(), ['gonderildi']);
  assert.equal(sayfa.bekleme.textContent, '');
  assert.equal(sayfa.dugme.disabled, false);
  assert.equal(uyari.hidden, true);
});

test('belirteç hazırsa beklenmez', async () => {
  const { kutu } = robotKur({ turnstile: true });
  kutu.belirtec = 'belirtec';
  await gonder();
  assert.equal(sayfa.istekler.length, 1);
  assert.equal(sayfa.bekleme.textContent, '');
});

test('beklerken alan boşaltılırsa gönderilmez, hata alanın altında', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { ad, kutu } = robotKur({ alanAyari: { dataset: { denetim: 'metin', bos: 'Adınızı yazın.' }, value: 'Deneme' } });
  await gonder();
  await yuklendi();
  ad.girdi.value = '';
  kutu.belirtec = 'belirtec';
  await gecir(t, 100);
  assert.equal(sayfa.istekler.length, 0);
  assert.equal(ad.kutu.textContent, 'Adınızı yazın.');
  assert.equal(sayfa.dugme.disabled, false);
});

test('betik 15 saniyede hiç açılmazsa kalıcı yedek yol: istek gitmez, odak uyarıda', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { uyari } = robotKur();
  await gonder();
  await gecir(t, 14_900);
  assert.equal(uyari.hidden, true);
  await gecir(t, 200);
  assert.equal(uyari.hidden, false);
  assert.equal(Oge.odakli, uyari);
  assert.equal(sayfa.dugme.parentElement.hidden, true);
  assert.equal(sayfa.bekleme.textContent, '');
  assert.equal(sayfa.istekler.length, 0);
});

for (const yedek of [true, false]) {
  test(`betik açık, belirteç yok (yedek ${yedek ? 'var' : 'yok'}): söz yazılır, odak kutuda, form kullanılır, kendiliğinden gitmez`, async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { uyari, kutu } = robotKur({ yedek });
    await gonder();
    await yuklendi();
    await gecir(t, 15_100);
    assert.equal(sayfa.bekleme.textContent, TAMAMLANMADI);
    assert.equal(Oge.odakli, kutu);
    assert.equal(sayfa.dugme.disabled, false);
    assert.equal(sayfa.dugme.textContent, 'Gönder');
    assert.notEqual(sayfa.dugme.parentElement.hidden, true);
    if (uyari) assert.equal(uyari.hidden, true);
    // Kutu sonradan işaretlendi: ziyaretçi basmadan bir şey gitmez.
    kutu.belirtec = 'belirtec';
    await gecir(t, 20_000);
    assert.equal(sayfa.istekler.length, 0);
    await gonder();
    assert.equal(sayfa.istekler.length, 1);
    assert.equal(sayfa.bekleme.textContent, '');
  });
}

test('yedek yol verilmemiş ve betik açılamamışsa form gönderilir: karar sunucunun', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  robotKur({ yedek: false });
  await gonder();
  await gecir(t, 15_100);
  assert.equal(sayfa.istekler.length, 1);
});

// Yer CSS'te form çizilirken ayrılır (kabuk.test.mjs); betik yalnız yedek yola geçince kutuyu gizler.
for (const yedek of [true, false]) {
  test(`betik açılamazsa kutu ${yedek ? 'gizlenir (gönderim kapandı)' : 'yerinde kalır (yedek yol yok, düğme kaymaz)'}`, async () => {
    const { kutu } = robotKur({ yedek });
    yay(sayfa.form, 'focusin');
    assert.equal(kutu.hidden, false);
    yay(sayfa.betikler[0], 'error');
    await tur();
    assert.equal(kutu.hidden, yedek);
  });
}

test('beklerken betik açılamazsa süre beklenmeden yedek yol', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { uyari } = robotKur();
  await gonder();
  yay(sayfa.betikler[0], 'error');
  await tur();
  assert.equal(uyari.hidden, false);
  await gecir(t, 100);
  assert.equal(Oge.odakli, uyari);
  assert.equal(sayfa.istekler.length, 0);
});

test('betik açılamadıysa: uyarı görünür ve okunur, "Gönder" gizlenir, istek gitmez, e-posta yazılanlarla dolar', async () => {
  const { bag, uyari, ad } = robotKur();
  ad.girdi.value = 'İlknur Şahin';
  yay(sayfa.form, 'input', ad.girdi);
  yay(sayfa.betikler[0], 'error');
  await tur();
  assert.equal(uyari.hidden, false);
  assert.equal(sayfa.dugme.parentElement.hidden, true);
  assert.equal(sayfa.ozet.textContent, 'Robot denetimi açılamadı.');
  assert.equal(Oge.odakli, undefined);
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

test('betik boş gelirse de yedek yol; gizlenen düğmedeki odak uyarıya gider', async () => {
  const { uyari } = robotKur();
  yay(sayfa.form, 'focusin');
  globalThis.document.activeElement = sayfa.dugme;
  await yuklendi(false);
  assert.equal(uyari.hidden, false);
  assert.equal(Oge.odakli, uyari);
});
