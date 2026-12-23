# @asders/tarz

ASDers'in ortak tarz paketi. Tasarım dilinin adı "Masa ve Kâğıt". Sitelerde ve ürünlerde aynı renk, yazı ve parçalar kullanılsın diye var.

İçinde:

- `css/`: belirteçler, temel, parçalar ve ürün vurguları
- `astro/`: üst ve alt bilgi, form parçaları, iletişim listesi, görsel büyütme
- `form/`: form kuralları, iletişim yolları ve form istemci betiği (TypeScript)
- `yazi/`: IBM Plex yazı yüzleri ve Türkçe alt kümeleri (lisansı yanında)
- `kimlik.json`: uygulamanın 36 kimlik rengi
- `tarz.json`: herkese gösterilebilecek ilke cümleleri, renk ve yazı tablosu
- `docs/`: [tasarım dili](docs/TASARIM-DILI.md) ve [uygulama geçiş planı](docs/UYGULAMA-GECIS.md)
- `ornek/`: canlı örnek sayfalar. `index.html` Derzaman vurgusuyla, `asders.html` ASDers vurgusuyla. Dosyayı tarayıcıda açmak yeter.

Derleme adımı ve çalışma bağımlılığı yoktur (testte yalnız `@astrojs/compiler`).

## Kurulum

Depo GitHub'a çıkana kadar yan klasörden bağlanır:

```json
{ "dependencies": { "@asders/tarz": "file:../asders-tarz" } }
```

GitHub'a çıktıktan sonra etiketle:

```json
{ "dependencies": { "@asders/tarz": "github:Asders-egitim/asders-tarz#v0.2.0" } }
```

## Astro'da kullanım

Ortak layout'ta önce hepsi, sonra ürün dosyası:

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
- Bir adı silmek ya da değiştirmek: büyük (1.0.0). 1.0.0'a kadar küçük sürümde de olabilir; aşağıdaki geçiş bölümüne yazılır.

## Test

```sh
npm test
```

Node 22.18 ya da üstü ve `npm ci` gerekir. Test karşıtlık oranlarını, yazı boyu kuralını, renkleri, Türkçe harf kapsamasını, form yardımcılarını, `exports` yollarını ve Astro bileşenlerinin derlendiğini sınar.

## Türkçe yazı yüzü alt kümeleri

`yazi/ibm-plex-sans-turkce-wght-normal.woff2` (100-700) ve `yazi/ibm-plex-serif-turkce-{400,500,600}-normal.woff2`, latin-ext dosyalarından `pyftsubset` ile kesildi. Kapsadıkları: Ğ ğ (U+011E-011F), İ (U+0130), Ş ş (U+015E-015F), ₺ (U+20BA). ı ve öteki Türkçe harfler latin dosyasındadır. latin-ext dosyaları başka diller için durur ve Türkçe sayfada inmez. Alt kümeleri ön yüklemeyin (ölçümde ilk boyamayı geciktirdi).

## 0.1.0'dan 0.2.0'a: sitede yapılacaklar

**Kaldırılan adlar:** `.as-etiket`, `.as-dugmeler--ortali`, `--as-masa-acik`, `--as-kot-0`, `--as-kose-xs`, `--as-kose-xl`, `--as-sure-yavas`, `./logo/*`. `--as-boy-1` artık 16 px'lik eski bir addır; kullanmayın.

**Davranışı değişenler** (kod değişikliği istemez, görünüşe bakın):
- `.as-kucuk`, menü, alt bilgi, rozet, form sözleri, tablo, görsel altı: 18 px.
- `.as-ad` ürün sitesinde vurgu renginde; `ustMarka` verilmeyen sitede `.as-ad--ust` (Serif, mürekkep).
- `UstBilgi`: şerit ve üst bilgi tek `<header>` içinde; `.as-ustbilgi` artık `header` değil `div`. CSS ya da test seçicisinde `header.as-ustbilgi` varsa düzeltin.
- `.as-yigin > h2:first-child` ve `.as-akis h2`: altında 48 px.
- `.as-bolum--siki` geniş ekranda 48 px (önceden 64).
- Masa bölümündeki bağlantılar mürekkep, araç zeminindekiler `--as-vurgu-koyu`. Sitedeki kopya kuralı silin.

**Astro'da:**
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
  ["gecersiz-ad", "Adınız boş kaldı.", false],
  ["hata", "Yazınız gönderilemedi. Yeniden “Gönder”e basın.", false],
];
---

<FormKabugu uc="/api/iletisim" kimlik="iletisim" gizli={{ dil: "tr" }} durumlar={durumlar}
  siteAnahtari={siteAnahtari} dil="tr"
  metinler={{ dugme: "Gönder", gonderiliyor: "Gönderiliyor", balKovasi: "Bu alanı boş bırakın" }}>
  <Alan ad="ad" kimlik="iletisim-ad" etiket="Adınız" denetim="metin" bos="Adınızı yazın." enUzun={100} />
</FormKabugu>

<Kanallar yollar={iletisimYollari(ayar, "ornek.example.com", { eposta: "E-posta", telefon: "Telefon", whatsapp: "WhatsApp" })} />

<Buyut href={buyuk.src} ad="Program ekranı" alt="Haftalık ders programı">
  <img src={kucuk.src} alt="Haftalık ders programı" width="560" height="400" />
  <Fragment slot="altyazi">Seçili öğretmenin uygun saatleri.</Fragment>
</Buyut>
```

Sunucu sözleşmesi: form gönderimine 303 `…#<durum>`, JSON isteğine `{ durum, alanlar? }`. Sayfadaki kimlikler `gonderildi`, `hata`, `gecersiz-<alan>` gibi durum adlarıdır; `hata` listede bulunmalıdır. `:target` için sitede ayrıca CSS yazılmaz.

Soru başlığı deseni: `<details id="excel"><summary><h3>Soru</h3></summary><p>Yanıt</p></details>`.
