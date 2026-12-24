# @asders/tarz

ASDers’in ortak tarz paketi. Tasarım dilinin adı "Masa ve Kâğıt". Sitelerde ve ürünlerde aynı renk, yazı ve parçalar kullanılsın diye var.

İçinde:

- `css/`: belirteçler (açık ve koyu), temel, parçalar, aygıt çerçeveleri, simge ve ürün vurguları
- `astro/`: üst ve alt bilgi (isteğe bağlı dil bağlantılarıyla), form parçaları, iletişim listesi, görsel büyütme (betiği `buyut-istemci.ts`), aygıt çerçevesi, tema düğmesi (yazılı ikili ya da tek güneş / ay), ziyaretçinin kaydırdığı şerit (`Serit.astro`), "Bağlantıyı kendinize gönderin", simge takımı (`Simge.astro`), "Bu sayfada" listesi (`Icindekiler.astro`) ve dar ekranda kapanan bölüm (`Acilir.astro`)
- `form/`: form kuralları, iletişim yolları, Turnstile anahtarı kuralı ve form istemci betiği (TypeScript)
- `js/`: tema düğmesinin betiği (`tema.js`), şerit (`serit.js`), boyamadan önce çalışan küçük betik (`tema-erken.js`), bağlantı gönderme (`gonder.js`), bulunulan bölüm (`icindekiler.js`), dar ekranda kapanan bölüm (`acilir.js`) ve yazdırma (`yazdir.js`)
- `metin/`: Türkçe yazım düzeni (`yazimDuzelt`, isteğe bağlı)
- `yazi/`: IBM Plex yazı yüzleri ve Türkçe alt kümeleri (lisansı yanında)
- `kimlik.json`: uygulamanın 36 kimlik rengi
- `tarz.json`: herkese gösterilebilecek ilke cümleleri, renk ve yazı tablosu
- `docs/`: [tasarım dili](docs/TASARIM-DILI.md) ve [uygulama geçiş planı](docs/UYGULAMA-GECIS.md)
- `ornek/`: canlı örnek sayfalar. `index.html` bir ürün sayfasıdır (ASDers Çizelge vurgusu, iki satırlı üst bilgi), `asders.html` ASDers sayfasıdır (tek satır; dil bağlantıları, simge tema düğmesi ve şerit). Dosyayı tarayıcıda açmak yeter.
- [`THIRD-PARTY.md`](THIRD-PARTY.md): başkalarından alınan ya da uyarlanan parçalar ve lisansları

Derleme adımı ve çalışma bağımlılığı yoktur (testte yalnız `@astrojs/compiler` ve `playwright-core`).

## Kurulum

Siteler paketi etiketle bağlar:

```json
{ "dependencies": { "@asders/tarz": "git+https://github.com/Asders-egitim/asders-tarz.git#v0.6.0" } }
```

Yayımlanmamış bir değişikliği denemek için yan klasörden: `"file:../asders-tarz"`.

## Astro’da kullanım

Ortak layout’ta önce hepsi, sonra vurgu dosyası: ürün sayfasında `css/urun/cizelge.css`, öbür sayfalarda `css/urun/asders.css`.

```astro
---
import "@asders/tarz/css/hepsi.css";
import "@asders/tarz/css/urun/cizelge.css";
import UstBilgi from "@asders/tarz/astro/UstBilgi.astro";
import AltBilgi from "@asders/tarz/astro/AltBilgi.astro";
import BaglantiGonder from "@asders/tarz/astro/BaglantiGonder.astro";

/* Genel satır her sayfada aynıdır; ürün satırı yalnız ürün sayfalarında verilir. */
const genel = {
  ad: "ASDers",
  adHref: "/tr/",
  menu: [
    { ad: "Ürünler", href: "/tr/#urunler" },
    { ad: "Biz kimiz", href: "/tr/#biz" },
    { ad: "İletişim", href: "/tr/iletisim/" },
  ],
};
const urun = {
  ad: "ASDers Çizelge",
  adHref: "/tr/cizelge/",
  menu: [
    { ad: "Özellikler", href: "/tr/cizelge/ozellikler/" },
    { ad: "İndir", href: "/tr/cizelge/indir/" },
    { ad: "Lisans", href: "/tr/cizelge/lisans/" },
    { ad: "Yardım", href: "/tr/cizelge/yardim/" },
  ],
  eylem: { ad: "Tarayıcıda aç", href: "https://cizelge.asders.net/" },
};
---

<a class="as-atla" href="#icerik">İçeriğe atla</a>
<UstBilgi genel={genel} urun={urun} suAn={Astro.url.pathname}>
  <BaglantiGonder slot="eylem-dokunmatik" adres={adres} kisaAdres="asders.net/tr/cizelge" baslik="ASDers Çizelge" birincil />
</UstBilgi>

<main id="icerik"><slot /></main>

<AltBilgi sutunlar={[{ baslik: "Yardım", baglantilar: [{ ad: "Bize yazın", href: "/tr/iletisim/" }] }]} telif="© 2026 ASDers">
  <Fragment slot="imza">ASDers Çizelge’yi ASDers tasarlıyor, geliştiriyor ve destekliyor.</Fragment>
</AltBilgi>
```

ASDers sayfasında `urun` verilmez ve üst bilgi tek satır olur. Koyu görünüm yalnız `<html data-tema="koyu">` ile açılır; düğmesi ve erken betiği aşağıda, "0.3.0’dan 0.4.0’a" bölümünde.

### `UstBilgi` sözleşmesi (`genel` / `urun`)

| Özellik | Anlamı |
|---|---|
| `genel` | `{ ad, adHref, adEtiketi?, menu?, menuAdi? }`. İki satırlı düzeni açar. `menuAdi` öntanımı "Site". |
| `urun` | `{ ad, adHref, adEtiketi?, menu?, menuAdi?, eylem? }`. İkinci satır. `menuAdi` öntanımı ürünün adı. `eylem` `{ ad, href, tur? }`; `tur` "birincil" (öntanım) ya da "ikincil". |
| `suAn` | Şu anki yol. Eşleşen bağlantı `aria-current="page"` alır. Ürün sayfasında genel satırın ürün bağlantısı (`urun.adHref`) `aria-current="true"` alır. Menü ögesi `etkin` verirse o belirler (aşağıda). |
| `eylem-dokunmatik` yuvası | Ürün satırındadır; dokunmatik tablette eylem düğmesinin yerine geçer. |
| `diller`, `dillerAdi` | İsteğe bağlı dil bağlantıları (aşağıda, "0.5.1’den 0.6.0’a"). Verilmezse çıktı değişmez. |
| `simge`, `ust-sag` yuvaları | Genel satırdadır (adın önü ve satırın sonu). |

- Satır başına **en çok dört** bağlantı; beşincide derleme kırılır.
- Menü gizlenmez, kesilmez, kaymaz; yazı 18 px’in altına inmez. Ada sığmayan menü alt satıra geçer, kendi satırına da sığmazsa ögeleri de sarar (metin aralığı artırılınca da).
- Yükseklik ("Ürünler / Biz kimiz / İletişim" ve dört ürün bağlantısıyla ölçüldü): iki satır 1366 ve 820’de 112 px, 390 ve 360’ta 120, 320’de 164; tek satır 1366’da 63, 820’de 61, 390 ve 360’ta 45, 320’de 89. Ölçüler [tasarım dili, "Üst bilgi: iki satır"](docs/TASARIM-DILI.md) bölümünde.
- Ürün eylemi telefonda gizlidir; fareli ekranda 448 px ve üstünde (büyük yakınlaştırma) görünür ve sığmazsa alt satıra iner. Dar tabletteki dokunmatik yuvası "Bağlantıyı kendinize gönderin" ile 744 px’in altında kendi satırına geçer.
- Paket `<html>` üstünde sınıf (`.js` gibi) istemez; betiksiz hâl `@media (scripting: none)` ve `<noscript>` ile çözülür, satır içi betik ve stil yoktur.

**Menü ögesinde `etkin` (isteğe bağlı).** `{ ad, href, etkin? }`. Genel satırdaki "Ürünler" gibi bir bağlantı ürün sayfalarında etkin görünsün diye:

```astro
const genel = { ad: "ASDers", adHref: "/tr/", menu: [{ ad: "Ürünler", href: "/tr/#urunler", etkin: Boolean(urun) }] };
```

`true`: öge etkin görünür; hedefi şu anki sayfaysa `aria-current="page"`, değilse `aria-current="true"`. Gerekçe: "page" ekran okuyucuya "bu bağlantı bulunduğunuz sayfa" der; bölümün bağlantısı başka bir yere götürür. "true" yalnız "bunun içindesiniz" demektir. `false`: işaret konmaz. Alan verilmezse davranış yukarıdaki gibidir.

`ad` + `menu` ile yapılan 0.2.2 çağrıları (`adEtiketi`, `menuSigdir`, `eylem`, `eylem-dokunmatik`, `ustMarka`) aynı çıktıyı verir.

## Aygıt çerçeveleri (`as-aygit`)

Ürünü gösterirken kullanılır: canlı örnek ya da ekran görüntüsü bilgisayar ekranında, öğretmenin okuduğu PDF telefonda, panoya asılan program kâğıtta. Stil `css/aygit.css`’tedir (`hepsi.css` içinde). Betik yoktur.

```astro
---
import Aygit from "@asders/tarz/astro/Aygit.astro";
---

<div class="as-sahne">
  <Aygit tur="ekran" baslik="ASDers Çizelge" ad="Bilgisayar ekranı">
    <CanliOrnek />
  </Aygit>
  <Aygit tur="telefon" ad="Öğretmenin telefonu">
    <OgretmenProgrami />
  </Aygit>
</div>

<Aygit tur="kagit" yatay tutturma="bant" ad="Panodaki kâğıt" adGorunur>
  <img src={kagit.src} alt="Mezun Sayısal A’nın haftalık programı" width="560" height="396" />
</Aygit>
```

| Özellik | Anlamı |
|---|---|
| `tur` | `"ekran"`, `"telefon"` ya da `"kagit"` (zorunlu; başkasında derleme kırılır). |
| `ad` | Çerçevenin adı. Görünmez okunur; `adGorunur` verilirse altında yazar. |
| `baslik` | Yalnız ekran: ince üst çubuktaki pencere adı. |
| `kaydir` | Yalnız telefon, öntanım `true`: uzun içerik çerçevenin içinde kayar ve kaydırma kabı klavyeyle odaklanır (`role="region"`). `false`: telefon içerik kadar uzar, odak durağı olmaz. |
| `tutturma`, `yatay` | Yalnız kâğıt: `"bant"` (`"igne"` kaldırıldı, verilirse yok sayılır); A4 yatay. |
| `class` | Sitenin kendi sınıfı. |

Düz HTML ile (bileşenin çıktısı):

```html
<figure class="as-aygit as-aygit--ekran" aria-label="Bilgisayar ekranı">
  <div class="as-aygit__govde">
    <p class="as-aygit__baslik">ASDers Çizelge</p>
    <div class="as-aygit__ic">…</div>
  </div>
</figure>

<figure class="as-aygit as-aygit--telefon">
  <div class="as-aygit__govde">
    <span class="as-aygit__hoparlor" aria-hidden="true"></span>
    <div class="as-aygit__ic" tabindex="0" role="region" aria-label="Öğretmenin telefonu">…</div>
  </div>
</figure>

<figure class="as-aygit as-aygit--kagit">
  <div class="as-aygit__govde">
    <span class="as-aygit__tutturma as-aygit__tutturma--bant" aria-hidden="true"></span>
    <div class="as-aygit__ic">…</div>
  </div>
  <figcaption class="as-aygit__ad">Panodaki kâğıt</figcaption>
</figure>
```

- Tek çerçeve dili: ince koyu kasa (6 px), 14 px köşe, tek yumuşak gölge; ayak ve boyun yoktur. Telefon aynı kasadır, üstünde hoparlör şeridi vardır. Kare köşeli içerik kasanın köşesinden taşmaz (`overflow: clip`): **çerçevenin dışına taşması gereken bir şey (açılan liste, baloncuk) içine konmaz** ve odaklanan ögeler kenardan en az 5 px içeride durmalıdır (kenara dayalı görsel bağlantısının halkasını paket içe çizer).
- İçerik küçültülmez. Ekran ve kâğıt içeriğe sarılır (en çok 72rem; kâğıt dikken 40rem, yatayken 56rem), telefon 280 px’tir (260-320 arası, `--aygit-genislik`).
- Ekranda kenar boşluğu yoktur: canlı örnek kendi boşluğunu getirir. Telefonda 12, kâğıtta 32 px vardır; `--aygit-bosluk` ile değişir. Telefonda ve ekranda tek başına duran `img` / `picture` kenara dayanır. Görsele `width` ve `height` verin; telefona dar kırpım koyun.
- İçerik dar ekrana kendisi uymalıdır: çerçeve sığmayan bir ızgarayı küçültmez. Örneğin sütunları ve kısaltmaları pencereye değil kutusuna (`@container`) bağlıysa ekran ile telefon yan yanayken de doğru dizilir.
- 40rem’den dar ekranda ekran ince bir kenara iner, telefon çerçevesiz bir karta döner; 320 px’te çerçeve yoktur. 30rem’den alçak pencerede telefon içinde kaydırılmaz.
- `.as-sahne` bir ekran ile bir telefonu 1320 px ve üstünde yan yana (kasaların alt kenarı aynı çizgide, görünür adlar onun altında), altında alt alta dizer. `.as-sayfa`’nın **içine** koymayın: kendi yan boşluğu vardır ve yan yanayken 1272 px’e genişler.

## Bağlantıyı gönder (`BaglantiGonder.astro`)

Telefonda ve tablette asıl iş, sayfanın adresini bilgisayara taşımaktır. Stil `css/parca.css` `.as-gonder`, betik `js/gonder.js` (CSP: dış dosya).

```astro
---
import BaglantiGonder from "@asders/tarz/astro/BaglantiGonder.astro";
---

<BaglantiGonder
  adres={new URL("/tr/cizelge/", Astro.site).href}
  kisaAdres="asders.net/tr/cizelge"
  baslik="ASDers Çizelge, haftalık ders programı"
  birincil
/>
```

| Özellik | Anlamı |
|---|---|
| `adres` | Gönderilen ve kopyalanan tam adres. Verilmezse `Astro.site` ile şu anki yoldan kurulur. |
| `kisaAdres` | "ya da bilgisayarınızda … yazın" satırındaki şemasız adres. Verilmezse `adres`ten çıkar. |
| `baslik` | Giden iletinin başı ve e-posta konusu. |
| `metin` | Giden iletinin tamamı. Öntanım "{baslik}. Bunu bilgisayarda açın: {adres}". |
| `birincil`, `class` | Dolu (vurgu) düğme; sitenin sınıfı. |
| `sozler` | Görünen sözler (başka dil için). `dil` eski imzadan kalır ve kullanılmaz. |

Basınca `navigator.share` varsa paylaşım penceresi açılır. Yoksa, ya da pencere kapatılırsa, aynı yerde "WhatsApp’la gönder", "E-postayla gönder", "Bağlantıyı kopyala" görünür ve odak ilkine gider (Esc kapatır). Kopyalanınca "Kopyalandı" duyurulur; pano yoksa adres seçili bir kutuda durur. Betik yoksa düğmenin yerinde "E-postayla gönder" bağlantısı ve kısa adres satırı kalır.

## Sürümleme

- Değer düzeltmesi: yama (0.1.1)
- Yeni parça ya da belirteç: küçük (0.2.0)
- Bir adı silmek ya da değiştirmek: büyük (1.0.0). 1.0.0’a kadar küçük sürümde de olabilir; aşağıdaki geçiş bölümüne yazılır.

## Test

```sh
npm test
```

Node 22.18 ya da üstü ve `npm ci` gerekir. Yerleşim ölçüleri (`test/tarayici.test.mjs`) görünmez Chromium ya da kurulu Chrome ile koşar; tarayıcı yoksa yerelde atlanır (`npx playwright-core install chromium`), CI’de atlanmaz. Test açık ve koyu karşıtlık oranlarını, renk ve vurgu kurallarını, CSS’te belirteçsiz renk kalmadığını, tema düğmesini ve betiklerini, Türkçe harf kapsamasını, form kurallarını (`alanHatasi`, `durumKimligi`, `iletisimYollari`), form ve büyütme betiklerini (sahte DOM ile), yazım düzenini, `exports` yollarını, Astro bileşenlerinin derlendiğini ve `UstBilgi` ile `FormKabugu` çıktısını (küçük bir çalışma zamanı taslağıyla çizerek) sınar. Şerit, dil bağlantıları ve simge tema düğmesi sıkı CSP başlığıyla gerçek tarayıcıda (klavye, fare, dokunma, betiksiz, hareketi azalt) sınanır. Gerçek tarayıcıda üst bilginin yerleşimi ve parçaların tek tarz ölçüleri (kart, başlık boşluğu, geçiş ve basılı hâl, tema düğmesi, simge, içindekiler, dar kapta düğme, tablo, form, yazdırma) ölçülür; sayfa düzenini sitelerin uçtan uca testleri sınar.

## Türkçe yazı yüzü alt kümeleri

`yazi/ibm-plex-sans-turkce-wght-normal.woff2` (100-700), `yazi/ibm-plex-serif-turkce-{400,500,600}-normal.woff2` ve `yazi/ibm-plex-sans-condensed-turkce-{400,600,700}-normal.woff2`, latin-ext dosyalarından `pyftsubset` ile kesildi. Kapsadıkları: Ğ ğ (U+011E-011F), İ (U+0130), Ş ş (U+015E-015F), ₺ (U+20BA). ı ve öteki Türkçe harfler latin dosyasındadır. latin-ext dosyaları başka diller için durur ve Türkçe sayfada inmez. Alt kümeleri ön yüklemeyin (ölçümde ilk boyamayı geciktirdi).

## Dar yazı: IBM Plex Sans Condensed

Yalnız ürün önizlemesinin içinde (aygıt çerçevesindeki canlı örnek): ASDers Çizelge ders kartlarını bu kesimle yazar. Site metninde kullanılmaz ve `hepsi.css`’e girmez; önizlemesi olan sayfa ayrıca yükler:

```js
import "@asders/tarz/css/yazi-condensed.css";
```

```css
.onizleme .ders-karti {
  font-family: var(--as-yazi-dar);
}
```

Ağırlıklar 400, 600 ve 700; başka ağırlık yoktur. Dosyalar `@fontsource/ibm-plex-sans-condensed` 5.3.1’den kopyalandı (lisans `yazi/OFL-IBM-Plex-Condensed.txt`), paketin bağımlılığı değildir. Ağırlık başına latin 19-20 KB, latin-ext 15-16 KB, Türkçe alt küme 2,4-2,5 KB; Türkçe sayfada yalnız latin ve Türkçe iner (kullanılan ağırlık başına yaklaşık 22 KB). Dokuz dosyanın toplamı 111 KB.

## 0.2.2’den 0.3.0’a

Ürünün adı **ASDers Çizelge** oldu (kısa adı "Çizelge") ve ürün sayfaları asders.net altına taşınıyor. Etiketi `#v0.3.0` yapmak kod değişikliği istemez: eski çağrılar ve eski vurgu adı çalışır. Davranışı değişen tek yer betiksiz formdur (aşağıda).

**Yeni, isteğe bağlı:** aygıt çerçeveleri (`Aygit.astro`, `.as-aygit`, `.as-sahne`; yukarıda). Kullanmayan sitede bir şey değişmez.

**Takma adlar:**

| Eski | Yeni |
|---|---|
| `css/urun/derzaman.css` | `css/urun/cizelge.css` |
| yapılandırmada `vurgu: "derzaman"` | `vurgu: "cizelge"` |

`derzaman` adı (dosya ve `vurgu` değeri) 1.0.0’da kalkacak (0.5.0’da hâlâ çalışır); o sürüme geçmeden sitede `cizelge` yazılmış olmalı.

**Sitede yapılacaklar:**

- Vurgu adını ve görünen adı değiştirin (yukarıdaki tablo). `kimlik === "derzaman"` gibi karşılaştırmalar sitenin kendi kodudur.
- Tek sitede `UstBilgi` çağrısını `genel` / `urun` biçimine geçirin (yukarıda).
- **Silinecek geçici kural:** `Taban.astro` içindeki `.as-formkabugu .cf-turnstile { min-height: 65px; line-height: 0 }`. Yeri artık paket, form çizilirken ayırıyor.
- Silinecek kopya kurallar (ürün sitesinden taşınırken): `.as-sayfa--sola > .as-not` genişliği ve `menuSigdir` için telefon düzeni (15 px’lik menü yazısı dahil).
- Büyük başlıklar (`h1`, `h2`, `.as-ilk-baslik`) paketten `overflow-wrap: break-word` ve `hyphens: manual` alır; sitedeki başlık kuralları silinebilir.

**Betik kapalıyken form:** `yedek` verilen ve robot denetimi olan formda alanlar ve "Gönder" artık hiç gösterilmez; formun yerinde `metinler.jsGerekli` cümlesi e-posta bağlantısıyla durur (verilmemişse paketin cümlesi). Betiksiz hâlde alan arayan uçtan uca test güncellenir. `scripting` medya sorgusunu tanımayan eski tarayıcıda (Chrome 120, Firefox 113, Safari 17 öncesi) alanlar eskisi gibi görünür, uyarı yine çıkar.

**Robot denetimi:** betik açılamayıp yedek yola geçilince ayrılan yer de kapanır (kutu `hidden` olur). Kutudaki `data-yer` özelliği kaldırıldı.

## 0.3.0’dan 0.4.0’a

**Koyu görünüm.** Site açık renkle başlar ve makinenin `prefers-color-scheme` tercihini izlemez; ziyaretçi "Koyu renk"e basar, seçim `localStorage` içinde `asders-tema` anahtarında kalır. Etiketi `#v0.4.0` yapmak koyu görünümü tek başına açmaz (düğme eklenmeli); üst bilgi, menü ve kâğıt iğnesindeki değişiklikler ise hemen görünür (aşağıda). İlkeler: [tasarım dili, bölüm 11](docs/TASARIM-DILI.md).

**Sitede yapılacaklar:**

1. **Erken betik** (parlama olmasın). Ortak yerleşimin (`Kabuk` / `Taban`) `<head>`’ine, stillerden önce, `defer`, `async` ve `type="module"` olmadan:

```astro
---
import temaErken from "@asders/tarz/js/tema-erken.js?url";
---

<head>
  <meta charset="utf-8" />
  <meta name="color-scheme" content="light" />
  <meta name="theme-color" content="#f3f6fb" />
  <script is:inline src={temaErken}></script>
</head>
```

`is:inline` betiğin içini değil etiketi olduğu gibi bırakır; dosya `_astro/` altına dış dosya olarak çıkar (`script-src 'self'` yeter). `vite.build.assetsInlineLimit: 0` şarttır. `color-scheme` hep `light` kalır (`light dark` yazılmaz); koyu seçilince stil `color-scheme: dark` verir. `theme-color`’ı düğmenin betiği günceller.

2. **Düğme:** alt bilgide ve üst bilginin `ust-sag` yuvasında. İkisi aynı bölmeli parçadır; üst bilgidekini paket hiçbir genişlikte gizlemez (64rem altında kısa biçim; ayrıntı "0.5.0’dan 0.5.1’e").

```astro
---
import TemaDugmesi from "@asders/tarz/astro/TemaDugmesi.astro";
---

<UstBilgi genel={genel} urun={urun} suAn={suAn}>
  <TemaDugmesi slot="ust-sag" />
</UstBilgi>

<AltBilgi sutunlar={sutunlar} telif="© 2026 ASDers">
  <TemaDugmesi slot="tema" />
  <Fragment slot="imza">…</Fragment>
</AltBilgi>
```

İngilizce sayfada: `<TemaDugmesi acik="Light" koyu="Dark" ad="Page colour" />`.

3. **Kendi CSS’inizdeki sabit renkler** (`#…`, `rgb()`, `white`, `black`) belirtece çevrilir; yoksa koyuda beyaz ada ya da okunmayan yazı kalır. Zemin `--as-kagit` / `--as-arac` / `--as-masa`, yazı `--as-metin` / `--as-soluk`, çizgi `--as-cizgi`, kenar `--as-kenar`, gölge `--as-kot-*`, karartma `--as-karartma`, çerçeve `--as-cerceve`. `@media (prefers-color-scheme: dark)` yazılmaz; gerekiyorsa `:root[data-tema="koyu"]` (`@media screen` içinde).

4. **Kendi görselleriniz:** açık zeminli ekran görüntüsü koyuda göz alıyorsa `class="as-gorsel--yumusat"` (görsele ya da sarmalına). Saydam zeminli çizim ve simgeleri koyu zeminde gözle denetleyin; koyu renkli çizgisi kaybolan çizime `--as-kagit` üstünde yer verin. Favicon ve paylaşım görseli değişmez.

5. Koyu hâli her sayfada gözle gezin; uçtan uca testte en az: makine koyu isterken site açık açılır, "Koyu renk" seçimi yeniden yüklemede korunur, konsolda CSP uyarısı yoktur.

**Üst bilgi, gönderme ve kâğıt (yine 0.4.0):**

- Ürün sayfasında genel satır alçaldı: ad 18 px, satır 44 px, bağlantılar düz ağırlık, geçerli olan alttan çizili; "Açık renk / Koyu renk" bu satırda çerçevesiz. Ürün adı aynı boyda kaldı. Tek satırlı kullanım değişmedi. `UstBilgi` genel satıra `as-ustbilgi--ustte` sınıfını kendi ekler.
- Menü artık kaymaz, sarar. Ürün eylemi büyük yakınlaştırmada görünür.
- "Bağlantıyı gönder" pakete geldi (`BaglantiGonder.astro`, yukarıda).
- Kâğıt çerçevesinde `tutturma="igne"` kaldırıldı.

Sitede ayrıca yapılacaklar:

- `components/cizelge/BaglantiGonder.astro` silinir, paketinki kullanılır; bütün çağrılara (üst bilgi, `TarayicidaAc`, İndir) `adres` (`kok` değerinden), `kisaAdres` ve `baslik` verilir. `dil` kalabilir. `eylem.baglantiyiGonder` ve `paylas.*` sözleri silinir.
- Sitenin stilinde `.gonder` seçicisi `.as-gonder` olur; `> a` yerine `> .as-dugme`.
- `a[data-paylas]`, "Bağlantıyı gönder" adı ve eski kopyalama cümlesini arayan testler güncellenir (yeni işaretler `[data-gonder]`, `[data-gonder-dugme]`, `[data-gonder-yedek]`; sızıntı testindeki `data-paylas` yerine `data-gonder`).
- Üst bilginin yüksekliğine ya da menünün kaymasına bağlı testler yeni ölçülerle güncellenir; 448 px’ten geniş fareli ekranda ürün eylemini gizli bekleyen test de.
- `tutturma="igne"` kullanımları silinir.

**Davranışı değişenler** (kod istemez):
- Koyu değerler yenilendi (lacivert-kömür aile; saf siyah ve beyaz kalktı). `data-tema="koyu"`yu kendisi yazan sayfa yeni renkleri görür.
- Koyu görünüm yalnız ekranda geçerlidir (`@media screen`): yazdırma açık renktir.
- Kâğıt çerçevesinin içi koyuda da açık kalır. Kendi stilinizde o kutunun içine `:root[data-tema="koyu"]` kuralı yazmayın.
- Ürün dosyaları (`css/urun/*.css`) ikinci bir seçici ve `@media screen` sarmalı taşır. Dosyayı ham okuyup `:root`’u ürün sınıfıyla değiştiren kod (`urunler.css`) aynen çalışır.

**Yeni adlar:** `.as-gonder` (ve `__dugme`, `__secenekler`, `__durum`, `__kutu`, `__adres`), `.as-ustbilgi--ustte`, `--as-kutu-cizgi`, `--as-karartma`, `--as-karartma-zemin`, `--as-cerceve`, `--as-cerceve-cizgi`; `.as-tema`, `.as-altbilgi__tema`, `.as-gorsel--yumusat`; `AltBilgi` `tema` yuvası; `./js/*`.

## 0.4.0’dan 0.5.0’a

Tek tarz sürümü: aynı iş için tek ölçü. Silinen ya da adı değişen sınıf ve bileşen yoktur, ama **görünüş etiket yükseltilince hemen değişir**. Kurallar: [tasarım dili, bölüm 12](docs/TASARIM-DILI.md).

**Kendiliğinden değişenler** (kod istemez, sayfaları gözle gezin):

1. **Kart zemine göre.** Beyaz bantta (`.as-bolum`, `.as-akis`, `.as-sayfa-basi`) kart araç zeminli ve gölgesiz; masa ve araç bandında (ve bandın dışında) beyaz ve gölgeli. Kenar her yerde 1 px `--as-cizgi`. `.as-kagit--genis` artık dar ekranda 24, geniş ekranda 32 px’tir (48 kalktı); koyu görünümde kart kenarı seçilir.
2. **Başlık altı.** `h2` 24 px (okuma akışında 16), `h3` 8 px; **yığın dışındaki başlıklar da artık alt boşluk alır.** Aralığı `gap` ile veren kendi ızgara ve flex kaplarınızda başlığa `margin: 0` yazın; başlığı yanındaki düğmeyle ortalayan satırı denetleyin.
3. **ASDers düğmesi** üstüne gelince `#34435e` olur (koyuda `#9fb0d0`); gidilmiş ve araç zeminindeki bağlantı da bu tondadır.
4. Bütün kontrollerde 150 ms geçiş ve basılı hâl; notun şeridi düz iner; madde imi her listede dolu; `.as-akis` ayracı `--as-cizgi`.
5. Üst bilgide tema düğmesi her sayfada çerçevesiz; alt bilgide geçerli seçenek mürekkep dolu (ürün vurgusu değil). Ürün satırının üst çizgisi 3 px: iki satırlı üst bilgi **1 px uzadı** (1366’da 112).
6. `.as-tablo`: zebra kalktı. Açılır liste paketin okunu çizer; `.as-yigin` sınıflı formda alanlar arası 24 px; robot denetimi gelene dek yerinde "Robot denetimi burada açılır." yazar (`metinler.robotYeri`).
7. Büyük düğme taşıyan kart dar olduğunda (içi 18rem’den dar) düğme 18 px’e iner. Bu kartlar ve `.as-kap` artık "kap"tır (`container-type: inline-size`): böyle bir kartı içeriğine göre genişleten (`width: fit-content`, `justify-self: start`) kendi kuralınız varsa kart daralır; genişlik verin.
8. Yazdırmada bütün `.as-dugme`’ler gizlidir; görsel, kart ve tablo satırı bölünmez. `AltBilgi` `js/yazdir.js`’i kendisi yükler.
9. `Buyut` sözünün başında büyüteç simgesi çıkar.

**Sitede yapılacaklar:**

1. Etiketi `#v0.5.0` yapın; `vite.build.assetsInlineLimit: 0` aynen kalır (yeni betikler de dış dosya çıkar).
2. **Silinecek ezmeler:** karta zemin, kenar, gölge ya da 48 px iç boşluk veren kurallar (`.urun`, `ic-kutu`, `ozet` benzerleri); beyaz bantta elle yazılmış `as-kagit--duz` sınıfları (artık gereksiz); `.as-yigin > h2` ve `.as-akis h2` boşluğunu ezen kurallar; rehber yazısının tablo kuralları (`.ic-yazi th, .ic-yazi td`, `.ic-tablo th, .ic-tablo td` dolgusu) ve `.ic-tablo-kap` kenarı.
3. **Yeni sınıflar:** ürün ve form kartına `as-kagit--genis-ic`; rehber tablolarına `<table class="as-tablo">` ve sarmala `as-tablo-kap` (`tabindex="0" role="region" aria-label` ile; markdown için bir rehype adımı); sık maddeli listeye `as-liste-sik`; ayıran ya da seçileni gösteren üst çizgiye `as-hat`, `as-hat as-hat--secili`.
4. **Simge** (yalnız yön gösterdiği yerde, hep sözüyle):

```astro
---
import Simge from "@asders/tarz/astro/Simge.astro";
---

<h3 class="as-simgeli"><Simge ad="kilit" /><span>Bilgileriniz</span></h3>
<a class="as-dugme" href="#"><Simge ad="yazici" />Yazdır</a>
```

Adlar: `yazici`, `telefon`, `bilgisayar`, `kilit`, `takvim`, `posta`, `indir`, `buyut`, `onay`, `bilgi`, `dis-baglanti`, `ok`. React’te çizimler `@asders/tarz/astro/simgeler.ts`’ten okunur.

5. **İçindekiler:** sitenin `Icindekiler.astro`’su silinip paketinki kullanılır (`baglar={[{ yol: "#kurulum", ad: "Kurulum" }]}`, isteğe bağlı `baslik`, `kimlik`, `class`; sitedeki `ad` yerine `baslik`, `yalnizGenis` yerine `class="ic-yalniz-genis"`). Kendi bileşeninizi tutacaksanız listenin üstüne `<p class="as-icindekiler__baslik">Bu sayfada</p>` koyun, gezintiyi ona bağlayın (`aria-labelledby`) ve betiği yükleyin: `<script>import "@asders/tarz/js/icindekiler.js";</script>`.
6. **Testler:** üst bilgi yüksekliği 112 / 120 / 164; "Robot denetimi" kutusunun boş olduğunu varsayan test (kutuda artık söz var, sahte Turnstile bir öge ekleyince gizlenir); koyu ya da üstünde hâlinde `#000000` bekleyen ölçüm; bağlantı altı çizgisini içindekilerde arayan test.

**Yeni adlar:** `Simge.astro`, `simgeler.ts`, `css/simge.css`, `Icindekiler.astro`, `js/icindekiler.js`, `js/yazdir.js`; `.as-kagit--genis-ic`, `.as-kap`, `.as-hat`, `.as-hat--secili`, `.as-liste-sik`, `.as-tablo-kap`, `.as-simge`, `.as-simgeli`, `.as-icindekiler__baslik`, `.as-robot-yeri`; `--as-bosluk-kart`, `--as-bosluk-kart-genis`, `--as-hat-ayirir`, `--as-hat-secili`; `metinler.robotYeri`.

## 0.5.0’dan 0.5.1’e

Altıncı denetim turunun pakete düşen maddeleri. **Görünüş etiket yükseltilince hemen değişir.**

**Görünen değişiklikler (kırılabilecekler):**

1. **Çerçeve:** ayak ve boyun kalktı (`.as-aygit__ayak` artık yok), kasa 6 px, köşe 14, gölge `--as-kot-3`, içerik köşeden kesilir. Ekran çerçevesi 1024 px ve üstünde **44 px alçaldı** (ayak 32, kenar 12); telefon 8 px alçaldı. Çerçevenin içinden dışarı taşan açılır liste ya da baloncuk artık kesilir.
2. **Tema düğmesi** her genişlikte ve büyütmede üst bilgidedir; 64rem altında güneş / ay ve "Açık" / "Koyu". İşaretlemesi değişti (her düğmede `.as-tema__yuz` içinde simge, `.as-tema__uzun`, `.as-tema__kisa`); ekran okuyucudaki ad yine "Açık renk" / "Koyu renk". Telefonda (356-575 px) ürün sayfasında ürün adının sağında, ASDers sayfasında adın sağında durur ve menü alta iner. İki satırlı düzende `ust-sag` yuvası **iki kez çizilir** (biri gizli): yuvaya `id` taşıyan bir şey koymayın.
3. **"ASDers"** her sayfada ve genişlikte 21 px ve aynı yerde (0.5.0’da 24 / 18 / 21).
4. **Üst bilgi yüksekliği (px):**

| Genişlik | 1366 | 820 | 390 | 360 | 320 |
|---|---|---|---|---|---|
| İki satır, 0.5.0 | 112 | 112 | 120 | 120 | 164 |
| İki satır, 0.5.1 | 116 | 116 | 128 | 128 | 164 |
| Tek satır, 0.5.0 | 63 | 61 | 45 | 45 | 89 |
| Tek satır, 0.5.1 | 61 | 61 | 89 | 89 | 89 |

5. **Yazdırma:** kapalı bütün `details` ve dar ekranda kapalı bölümler açık basılır, sonra eski hâline döner (`js/yazdir.js`; `AltBilgi` yükler).
6. **Bağlantıyı gönder:** düğme ile yollar arası 8 px ve yollar arasıyla hep aynı; "ya da bilgisayarınızda …" satırı sola yaslı (`.as-ortali` içinde ortalı).

**Sitede yapılacaklar:**

1. Etiketi `#v0.5.1` yapın.
2. **Silinecek ezmeler:** `.as-aygit__ayak` gizleyen kurallar; ekran ve telefon çerçevesine `--aygit-kalinlik`, `--aygit-kose`, ayrı iç köşe ya da gölge veren kurallar (tek dil); `.as-tema`, `.as-tema__secenek` görünüş kuralları; `.as-ad` yazı boyu; `.as-gonder` boşluğu ve `.as-gonder__adres` hizası.
3. **Uçtan uca testler:** düğmeyi rolüyle bulun (`getByRole("button", { name: "Koyu renk" })`): `[data-tema-sec]` artık ürün sayfasında üç tanedir ve düğmenin metni iki sözü de taşır. Üst bilgi yüksekliği tablosu; ilk ekran ölçüleri (ASDers sayfasında telefonda üst bilgi 44 px uzadı).
4. **Kâğıda künye:** `<AltBilgi baski={{ adres: site.alanAdi, eposta: site.eposta }} …>`. Yalnız yazdırmada görünür; adresi site verir.
5. **Dar ekranda kapanan bölümler** kendi "+" düğmeleri yerine (arama ve çapa bağlantısı bölümü açar):

```astro
---
import Acilir from "@asders/tarz/astro/Acilir.astro";
---

<Acilir ac="Kısaltmaları göster" kapa="Kısaltmaları gizle" id="kisaltmalar">
  <Kisaltmalar />
</Acilir>
```

`medya` kapandığı ekranı söyler (öntanım `(max-width: 39.99rem)`, her genişlikte `"all"`). Tek başına açılır satır için `<details class="as-acilir"><summary>…</summary>…</details>`. React’te aynı işaretleme ve `@asders/tarz/js/acilir.js`.

6. **Ad bölünmesin:** başlık ve cümle içinde `<span class="as-bolunmez">ASDers Çizelge</span>`.
7. **Düğme rengi:** ASDers sayfalarında dolu düğme mürekkep; ürün sayfasında ve ürüne götüren düğmede ürün vurgusu; bir ekranda tek dolu düğme (tasarım dili, bölüm 12).

**Yeni adlar:** `Acilir.astro`, `js/acilir.js`; `.as-acilir`, `.as-acilir__dugme`, `.as-acilir__soz`, `.as-acilir__govde`, `.as-ustbilgi__sag`, `.as-tema__yuz`, `.as-tema__simge`, `.as-tema__uzun`, `.as-tema__kisa`, `.as-bolunmez`, `.as-urun-adi`, `.as-baski-kunye`; simgeler `gunes`, `ay`; `AltBilgi` `baski`; `TemaDugmesi` `acikKisa`, `koyuKisa`.

## 0.5.1’den 0.6.0’a

Üç yeni, **isteğe bağlı** parça: simge tema düğmesi, dil bağlantıları, şerit. Etiketi `#v0.6.0` yapmak tek başına görünüşü değiştirmez. Kurallar: [tasarım dili, bölüm 11 ve 14](docs/TASARIM-DILI.md).

```astro
---
import UstBilgi from "@asders/tarz/astro/UstBilgi.astro";
import AltBilgi from "@asders/tarz/astro/AltBilgi.astro";
import TemaDugmesi from "@asders/tarz/astro/TemaDugmesi.astro";
import Serit from "@asders/tarz/astro/Serit.astro";
import type { Dil } from "@asders/tarz/astro/diller.ts";

/* Yalnız bu sayfanın çevirisi olan diller. Liste boşsa hiçbir şey çizilmez. */
const diller: Dil[] = [
  { kisa: "TR", ad: "Türkçe", href: "/tr/", hreflang: "tr", acik: true },
  { kisa: "EN", ad: "English", href: "/en/", hreflang: "en" },
  { kisa: "DE", ad: "Deutsch", href: "/de/", hreflang: "de" },
];
---

<UstBilgi genel={genel} suAn={suAn} diller={diller} dillerAdi="Dil">
  <TemaDugmesi slot="ust-sag" bicim="simge" koyu="Koyu renk" />
</UstBilgi>

<div class="as-sayfa">
  <h2 class="as-gorunmez">Ürünler</h2>
  <Serit ad="Ürünler" kimlik="urunler" slaytlar={["ASDers Çizelge", "Sırada"]}>
    <Fragment slot="slayt-1">
      <h3>ASDers Çizelge</h3>
      <div data-serit-tutma><!-- canlı ders ızgarası --></div>
    </Fragment>
    <Fragment slot="slayt-2"><h3>Sırada</h3></Fragment>
  </Serit>
</div>

<AltBilgi sutunlar={sutunlar} telif="© 2026 ASDers" diller={diller} dillerAdi="Dil seçimi">
  <TemaDugmesi slot="tema" />
</AltBilgi>
```

| `Serit` özelliği | Anlamı |
|---|---|
| `ad` | Bölümün ekran okuyucudaki adı (zorunlu). |
| `slaytlar` | 1-4 ad; düğmelerin sözü. İçerikler sırayla `slayt-1` … `slayt-4` yuvalarına. Boş yuva derlemeyi kırar. |
| `kimlik` | Bölümün `id`’si ve slayt kimliklerinin başı (öntanım `as-serit`). |
| `kendiliginden` | Öntanım `false`. 8 saniyede bir kayar; fare, odak, dokunuşta kalıcı durur; hareketi azaltta başlamaz. |
| `sozler` | `karusel` ("kayan şerit"), `slayt`, `secici` ("Slayt seçin"), `yol` ("Yana kaydırılan slaytlar"), `durdur`, `durdu`. |
| `class` | Sitenin sınıfı. |

**Sitede dikkat edilecekler:**

- Şeridi `.as-sayfa` içine koyun. Slaytlar kart görünüşündedir; içine bir kart daha koymayın. Kenarda görünen pay ve iç boşluk `--as-serit-gorunen`, `--as-serit-ara`, `--as-serit-ic` ile okunur.
- Canlı ızgaranın sarmalına `data-serit-tutma` yazın; yoksa parmakla ızgaranın üstünden kaydırmak ürünü değiştirir. (`[draggable="true"]`, `role="grid"` ve `role="slider"` ögelerinde kendiliğinden geçerlidir.) Sahnenin ölçülerini pencereye değil kutusuna (`@container`) bağlayın: slayt pencereden dardır.
- Simge biçimi yalnız üst bilgide kullanılır. O sayfada "Koyu renk" adlı iki düğme olur (üstte simge, altta yazılı): uçtan uca testte `page.locator("header")` ya da `page.locator("footer")` içinden seçin.
- Dil bağlantılarıyla üst bilgide simge biçimini kullanın; yazılı ikili ile de taşma olmaz ama üst bilgi uzar.
- Başka dilde: `TemaDugmesi` `acik`, `koyu`, `ad`; `Serit` `sozler`; `UstBilgi` / `AltBilgi` `dillerAdi` (ikisine farklı ad), `menuAdi`, `ad`; `Buyut` sözleri ve `yerel` ("en", "de": erişilebilir addaki küçük harf kuralı); `BaglantiGonder` `sozler` (yeni `konu`) ve `metin`.

**Yeni adlar:** `Serit.astro`, `Diller.astro`, `diller.ts`, `js/serit.js`; `.as-serit`, `.as-serit__secici`, `.as-serit__dugme`, `.as-serit__durdur`, `.as-serit__yol`, `.as-serit__slayt`, `.as-diller`, `.as-diller--uzun`, `.as-altbilgi__diller`, `.as-tema-simge`; `data-serit-tutma`; `TemaDugmesi` `bicim`; `UstBilgi` ve `AltBilgi` `diller`, `dillerAdi`; `Buyut` `yerel`; `BaglantiGonder` `sozler.konu`.

## Sonraki sürüm için

- Türkçe alt küme yazı yüzlerinin ön yüklenmesi canlıda ölçülecek; sonuç bu dosyadaki öneriyi doğrular ya da değiştirir.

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
<UstBilgi ad="ASDers Çizelge" adHref="/tr/" menu={besOge} menuSigdir eylem={{ ad: "Tarayıcıda aç", href: uygulama }}>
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
