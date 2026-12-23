# @asders/tarz

ASDers’in ortak tarz paketi. Tasarım dilinin adı "Masa ve Kâğıt". Sitelerde ve ürünlerde aynı renk, yazı ve parçalar kullanılsın diye var.

İçinde:

- `css/`: belirteçler, temel, parçalar ve ürün vurguları
- `astro/`: üst ve alt bilgi, form parçaları, iletişim listesi, görsel büyütme (betiği `buyut-istemci.ts`)
- `form/`: form kuralları, iletişim yolları, Turnstile anahtarı kuralı ve form istemci betiği (TypeScript)
- `metin/`: Türkçe yazım düzeni (`yazimDuzelt`, isteğe bağlı)
- `yazi/`: IBM Plex yazı yüzleri ve Türkçe alt kümeleri (lisansı yanında)
- `kimlik.json`: uygulamanın 36 kimlik rengi
- `tarz.json`: herkese gösterilebilecek ilke cümleleri, renk ve yazı tablosu
- `docs/`: [tasarım dili](docs/TASARIM-DILI.md) ve [uygulama geçiş planı](docs/UYGULAMA-GECIS.md)
- `ornek/`: canlı örnek sayfalar. `index.html` Derzaman vurgusuyla, `asders.html` ASDers vurgusuyla. Dosyayı tarayıcıda açmak yeter.

Derleme adımı ve çalışma bağımlılığı yoktur (testte yalnız `@astrojs/compiler`).

## Kurulum

Depo GitHub’a çıkana kadar yan klasörden bağlanır:

```json
{ "dependencies": { "@asders/tarz": "file:../asders-tarz" } }
```

GitHub’a çıktıktan sonra etiketle:

```json
{ "dependencies": { "@asders/tarz": "github:Asders-egitim/asders-tarz#v0.2.2" } }
```

## Astro’da kullanım

Ortak layout’ta önce hepsi, sonra ürün dosyası:

```astro
---
import "@asders/tarz/css/hepsi.css";
import "@asders/tarz/css/urun/derzaman.css";
import UstBilgi from "@asders/tarz/astro/UstBilgi.astro";
import AltBilgi from "@asders/tarz/astro/AltBilgi.astro";
---

<UstBilgi
  ad="Derzaman"
  adHref="/"
  menu={[{ ad: "Özellikler", href: "/ozellikler" }]}
  suAn={Astro.url.pathname}
  eylem={{ ad: "Şimdi deneyin", href: "https://app.derzaman.com" }}
  ustMarka={{ once: "Bir", ad: "ASDers", href: "https://asders.net", sonra: "ürünü" }}
/>

<main id="icerik"><slot /></main>

<AltBilgi sutunlar={[{ baslik: "Yardım", baglantilar: [{ ad: "Bize yazın", href: "/iletisim" }] }]} telif="© 2026 ASDers">
  <Fragment slot="imza">Derzaman'ı <a href="https://asders.net">ASDers</a> tasarlıyor, geliştiriyor ve destekliyor.</Fragment>
</AltBilgi>
```

ASDers sitesinde ürün dosyası `css/urun/asders.css` olur ve `ustMarka` verilmez. Koyu tema yalnız `<html data-tema="koyu">` ile açılır.

## Sürümleme

- Değer düzeltmesi: yama (0.1.1)
- Yeni parça ya da belirteç: küçük (0.2.0)
- Bir adı silmek ya da değiştirmek: büyük (1.0.0). 1.0.0’a kadar küçük sürümde de olabilir; aşağıdaki geçiş bölümüne yazılır.

## Test

```sh
npm test
```

Node 22.18 ya da üstü ve `npm ci` gerekir. Test karşıtlık oranlarını, renk ve vurgu kurallarını, Türkçe harf kapsamasını, form kurallarını (`alanHatasi`, `durumKimligi`, `iletisimYollari`), form ve büyütme betiklerini (sahte DOM ile), yazım düzenini, `exports` yollarını ve Astro bileşenlerinin derlendiğini sınar. Görünüş ve gerçek tarayıcı davranışı burada sınanmaz; onu sitelerin uçtan uca testleri sınar.

## Türkçe yazı yüzü alt kümeleri

`yazi/ibm-plex-sans-turkce-wght-normal.woff2` (100-700) ve `yazi/ibm-plex-serif-turkce-{400,500,600}-normal.woff2`, latin-ext dosyalarından `pyftsubset` ile kesildi. Kapsadıkları: Ğ ğ (U+011E-011F), İ (U+0130), Ş ş (U+015E-015F), ₺ (U+20BA). ı ve öteki Türkçe harfler latin dosyasındadır. latin-ext dosyaları başka diller için durur ve Türkçe sayfada inmez. Alt kümeleri ön yüklemeyin (ölçümde ilk boyamayı geciktirdi).

## 0.2.1’den 0.2.2’ye

Sitenin kodunda değişiklik gerekmez.

- Turnstile betiği artık sayfa açılışında değil, ziyaretçi formla ilk etkileşime girdiğinde (odak, dokunma, yazma) yüklenir; iki formda tek betik eklenir. CSP değişmez.
- "Gönder"e belirteç hazır olmadan basılırsa düğmenin yanında "Robot denetimi hazırlanıyor…" yazar (isteğe bağlı `metinler.denetimBekleniyor`), belirteç gelince gönderim sürer.
- 15 saniyede belirteç gelmezse ve betik açıksa (kutu işaretlenmemiş olabilir) form kullanılır kalır: odak kutuya gider, "Robot denetimi tamamlanmadı. Yukarıdaki kutuyu işaretleyip yeniden gönderin." yazar (isteğe bağlı `metinler.denetimTamamlanmadi`). Sonradan gelen belirteçle kendiliğinden gönderilmez.
- Yedek yol yalnız betik açılamazsa (yükleme hatası ya da 15 saniyede `window.turnstile` oluşmaması) açılır; `yedek` verilmemişse form eskisi gibi gönderilir, kararı sunucu verir.
- Kutunun yeri (65 px) betik yüklenirken ayrılır.
- "Robot denetimi açılamadı" uyarısı sayfa açılışında değil, yükleme denemesi başarısız olunca çıkar.
- Sitenin uçtan uca testleri güncellenir: sahte Turnstile kutuya dolu belirteç koymalı, yoksa gönderim 15 saniye bekler ve gitmez; engellenmiş denetimin uyarısını arayan test önce bir alana odaklanmalıdır.

```js
// page.route ile verilen sahte api.js
window.turnstile = { reset() {} };
for (const kutu of document.querySelectorAll(".cf-turnstile")) {
  kutu.insertAdjacentHTML("beforeend", '<input type="hidden" name="cf-turnstile-response" value="deneme">');
}
```

## 0.2.0’dan 0.2.1’e: sitede yapılacaklar

Kaldırılan ya da adı değişen sınıf, özellik ve yol yoktur; eski çağrılar çalışır. Aşağıdakiler yeni davranışı açar.

**`Buyut`:** büyük görselin gerçek boyunu verin (`width`, `height`; 2x çekimde dosyanın yarısı). Pencere onu 1:1 açar ve "Sığdır" / "Gerçek boy" düğmesi çıkar; sitedeki `.as-pencere__ic img { width: … }` kuralları silinir. Ölçü verilmezse geniş ekranda görünüş eskisi gibidir. Bağlantının adı küçük görselin alt metninden okunsun istenirse `etiket=""`.

**Dar ekran (kod istemez):** 40rem'den dar ekranda ve yatay telefonda bağlantının sözü "Tamamını gör" olur (`tamaminiGor` ile değişir), erişilebilir adı da ("<ad>: tamamını gör"), pencere sığdırılmış açılır; "Gerçek boy" düğmesi durur, iki parmakla yakınlaştırma açıktır. Ölçüsü verilmemiş görsel orada ekrana sığdırılır (önceden 48rem çiziliyordu). Sitedeki uçtan uca test dar ekranda "büyüt" adını ya da 1:1 açılışı arıyorsa güncellenir.

**Form:**
- Seçim kutusu: `tur="secim" denetim="metin" bos="…"` (ilk seçeneğin değeri boş). Sitedeki yan `submit` dinleyicisi ve elle yazılan hata paragrafı silinir.
- İsteğe bağlı ama denetlenen alan: `zorunlu={false}` ile `denetim="telefon"` (`tur="tel"`) ya da `denetim="sayi"` (1-9999).
- Alan adı dışındaki sunucu kodları: `kodlar={["iletisim-bos", "iletisim-yanlis"]}`.
- Uzun yazı: `sinirSozu="5000 harften fazlası yazılmaz."`. Söz boş bir canlı bölgeye betikle yazılır (ekran okuyucu duyar) ve o sırada alana bağlanır.
- Alan hata kutuları artık `role="alert"` taşımaz; hatalı gönderimde formun tek durum cümlesi okunur ("3 alan eksik ya da yanlış."; `metinler.ozet` ile değişir).
- Turnstile anahtarı: sitedeki deneme anahtarı denetimi yerine
  `export const siteAnahtari = siteAnahtariSec({ anahtar: import.meta.env.PUBLIC_TURNSTILE_SITEKEY, formAcik, uretim: import.meta.env.PROD });`
  (`@asders/tarz/form/anahtar`; üretimde açık formda anahtar yoksa ya da deneme anahtarıysa derlemeyi kırar).
- Robot denetimi ve betiksiz hâl: `FormKabugu` üstünde `yedek={{ eposta, uyari, konu }}`. Sitedeki kendi `data-robot-yok` paragrafı ve betiği silinir. Bu hâlde "Gönder" gizlenir: betiksiz gönderimi ya da engellenmiş denetimden sonra sonucu sınayan uçtan uca testler güncellenir.
- Sunucunun alan hatasında odak artık sonuç iletisine değil alana gider (ileti formun üstünde açılmaz).
- Hatalı alan görünümün ortasına kaydırılır (`block: "center"`): sitedeki kendi kaydırma betiği silinir.

**`UstBilgi` (beş menü ögesi ve dokunmatik yuvası):** ikisi de istemeyen çağrıyı değiştirmez.

```astro
<UstBilgi ad="Derzaman" adHref="/tr/" menu={besOge} menuSigdir eylem={{ ad: "Tarayıcıda aç", href: uygulama }}>
  <BaglantiGonder slot="eylem-dokunmatik" />
</UstBilgi>
```

- `menuSigdir`: telefonda menü öğeleri adın yanından başlayıp altına akar (320-390 px'te iki satır, üst şeritle en çok 140 px), 44-64rem arasında aralar daralır. Sitedeki kendi üst bilgi kuralları (dikey boşluk, `::before` ile ada yer açma, tablet aralığı) silinir.
- `slot="eylem-dokunmatik"`: dokunmatik tablette (`hover: none`, en az 44rem) eylem düğmesinin yerine geçer; fareli ekranda ve telefonda görünmez. İçine öge basılmazsa düğme yerinde kalır. Sitedeki gizli sarmal ve onu üst bilgiye taşıyan betik silinir.

**Sık sorulanlar:** çapa yanıtın içindeki bir ögeyi gösterdiğinde de soru satırı işaretlenir (`details:has(:target)`); tarayıcı kutuyu betiksiz açar. Sitedeki kopya kural silinir.

**`tarz.json`:** "Renk kimliktir" cümlesi değişti (durum renkleri ile ders kutusu renkleri ayrıldı). İlkeleri buradan okuyan sayfa kendiliğinden yenilenir.

**Stil (kod istemez, görünüşe bakın):** `.as-akis` başlık altı 16 px, bölüm çizgisinin üstü 48 altı 32 px; `p` ve `li` en çok 35rem; `.as-not` sütun genişliğinde; SSS sorusu 18 px; alt bilgi sütun adları `h2` değil `p.as-altbilgi__baslik`; telefonda menü daha sıkı.

**Yeni, isteğe bağlı** (kullanmayan sitede bir şey değişmez): `.as-icindekiler` (ve yan sütun için `.as-yanli`), `@asders/tarz/metin/yazim`:

```js
import { yazimDuzelt } from "@asders/tarz/metin/yazim"; // kesme ’, bölünmez boşluk, "e-posta"
// denetim testi: her görünen metin için yazimDuzelt(metin) === metin
```

`yazimDuzelt` yalnız düz yazıya uygulanır (adres, kod ve dosya adı değil). Metni değiştirdiği için düz kesmeyle metin arayan testler de güncellenir.

## 0.1.0’dan 0.2.0’a: sitede yapılacaklar

**Kaldırılan adlar:** `.as-etiket`, `.as-dugmeler--ortali`, `--as-masa-acik`, `--as-kot-0`, `--as-kose-xs`, `--as-kose-xl`, `--as-sure-yavas`, `./logo/*`. `--as-boy-1` artık 16 px’lik eski bir addır; kullanmayın.

**Davranışı değişenler** (kod değişikliği istemez, görünüşe bakın):
- `.as-kucuk`, menü, alt bilgi, rozet, form sözleri, tablo, görsel altı: 18 px.
- `.as-ad` ürün sitesinde vurgu renginde; `ustMarka` verilmeyen sitede `.as-ad--ust` (Serif, mürekkep).
- `UstBilgi`: şerit ve üst bilgi tek `<header>` içinde; `.as-ustbilgi` artık `header` değil `div`. CSS ya da test seçicisinde `header.as-ustbilgi` varsa düzeltin.
- `.as-yigin > h2:first-child` ve `.as-akis h2`: altında 48 px.
- `.as-bolum--siki` geniş ekranda 48 px (önceden 64).
- Masa bölümündeki bağlantılar mürekkep, araç zeminindekiler `--as-vurgu-koyu`. Sitedeki kopya kuralı silin.

**Astro’da:**
- `tarz` sayfası iç belgeyi okumasın: `import tarz from "@asders/tarz/tarz.json"` (`ilkeler`, `renkler`, `yazi`, `aileler`).
- İletişim bağlantıları: telefon ile WhatsApp aynı numara olsa da iki satır gelir; `telefonVeWhatsapp` etiketi yoktur.
- Tek başına duran bağlantıya `class="as-baglanti--tek"`.
- Sunucu tarafında telefon "en az 7 rakam" istemeli (sunucu kodu paketten gelmez).
- `vite.build.assetsInlineLimit: 0` olmalı (CSP: bileşen betikleri dosya olarak çıksın).

```astro
---
import Alan from "@asders/tarz/astro/Alan.astro";
import FormKabugu from "@asders/tarz/astro/FormKabugu.astro";
import Kanallar from "@asders/tarz/astro/Kanallar.astro";
import Buyut from "@asders/tarz/astro/Buyut.astro";
import { iletisimYollari } from "@asders/tarz/form/kanallar";
import type { Durum } from "@asders/tarz/form/durumlar";

const siteAnahtari = import.meta.env.PUBLIC_TURNSTILE_SITEKEY || "1x00000000000000000000AA";
const durumlar: Durum[] = [
  ["gonderildi", "Teşekkürler, mesajınız bize ulaştı.", true],
  ["gecersiz-ad", "Adınızı yazmadınız.", false],
  ["hata", "Yazınız gönderilemedi. Yeniden “Gönder”e basın.", false],
];
---

<FormKabugu uc="/api/iletisim" kimlik="iletisim" gizli={{ dil: "tr" }} durumlar={durumlar}
  siteAnahtari={siteAnahtari} dil="tr"
  metinler={{ dugme: "Gönder", gonderiliyor: "Gönderiliyor", balKovasi: "Bu alanı boş bırakın" }}>
  <Alan ad="ad" kimlik="iletisim-ad" etiket="Adınız" denetim="metin" bos="Adınızı yazmadınız." enUzun={100} />
</FormKabugu>

<Kanallar yollar={iletisimYollari(ayar, "example.com", { eposta: "E-posta", telefon: "Telefon", whatsapp: "WhatsApp" })} />

<Buyut href={buyuk.src} ad="Program ekranı" alt="Haftalık ders programı" width={1200} height={800}>
  <img src={kucuk.src} alt="Haftalık ders programı" width="560" height="400" />
  <Fragment slot="altyazi">Seçili öğretmenin uygun saatleri.</Fragment>
</Buyut>
```

Sunucu sözleşmesi: form gönderimine 303 `…#<durum>`, JSON isteğine `{ durum, alanlar? }`. Sayfadaki kimlikler `gonderildi`, `hata`, `gecersiz-<alan>` gibi durum adlarıdır; `hata` listede bulunmalıdır. `:target` için sitede ayrıca CSS yazılmaz.

Betikli gönderimde `{ durum: "gecersiz", alanlar: ["telefon"] }` yanıtı, adı (ya da `kodlar` listesi) eşleşen ve hata kutusu olan alanın altına `gecersiz-telefon` cümlesini yazar, odağı alana götürür. Hata kutusu `denetim` ya da `yanlis` verilen alanda vardır.

Soru başlığı deseni: `<details id="excel"><summary><h3>Soru</h3></summary><p>Yanıt</p></details>`.
