# @asders/tarz

ASDers'in ortak tarz paketi. Tasarım dilinin adı "Masa ve Kâğıt". Sitelerde ve ürünlerde aynı renk, yazı ve parçalar kullanılsın diye var.

İçinde:

- `css/`: belirteçler, temel, parçalar ve ürün vurguları
- `astro/`: sitelerin üst ve alt bilgisi
- `yazi/`: IBM Plex yazı yüzleri (lisansı yanında)
- `kimlik.json`: uygulamanın 36 kimlik rengi
- `docs/`: [tasarım dili](docs/TASARIM-DILI.md) ve [uygulama geçiş planı](docs/UYGULAMA-GECIS.md)
- `ornek/`: canlı örnek sayfalar. `index.html` Derzaman vurgusuyla, `asders.html` ASDers vurgusuyla. Dosyayı tarayıcıda açmak yeter.

Derleme adımı ve bağımlılık yoktur.

## Kurulum

Depo GitHub'a çıkana kadar yan klasörden bağlanır:

```json
{ "dependencies": { "@asders/tarz": "file:../asders-tarz" } }
```

GitHub'a çıktıktan sonra etiketle:

```json
{ "dependencies": { "@asders/tarz": "github:Asders-egitim/asders-tarz#v0.1.0" } }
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
- Bir adı silmek ya da değiştirmek: büyük (1.0.0)

## Test

```sh
npm test
```

Node 22 ya da üstü gerekir. Test karşıtlık oranlarını, ayrılmış vurgu adaylarını ve kimlik renklerini ölçer. Bir değeri değiştirirseniz test yeniden ölçer.
