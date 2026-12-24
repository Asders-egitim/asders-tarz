# Tasarım dili: Masa ve Kâğıt

## 1. Neden var

ASDers’in bütün ürünleri ve siteleri, zor gören ve teknolojiden anlamayan birine aynı yerden ve aynı açıklıkta konuşsun diye.

## 2. Yedi ilke

### Üç düzlem

Masa zemin, araç kabuk, kâğıt okunan yerdir. Masa yalnız ilk ekranda ve kapanışta görünür. Okunan her şey kâğıtta ya da araç zemininde durur.

- Böyle yapılır: ilk ekranda masanın üstünde büyük başlık, altında beyaz kâğıtta haftalık ızgara.
- Böyle yapılmaz: masanın üstüne soluk yazıyla uzun bir paragraf.

### Renk kimliktir

Her ürünün tek vurgu rengi vardır. Süs olarak yalnız kimlik renkli ders kutuları kullanılır. Durum renkleri (başarı, uyarı, hata: `--as-olur`, `--as-uyari`, `--as-engel`) yalnız durum bildirmek için kullanılır. Ders kutularının on iki rengi ayrı bir dizidir ve durum anlamı taşımaz; içlerinde yeşile, sarıya ve kırmızıya yakın tonlar da vardır.

- Böyle yapılır: Ayşe Hoca’nın dersi her yerde aynı renkte.
- Böyle yapılmaz: bir bölümü güzel görünsün diye kırmızıya boyamak.

### İki ses

Anlatı sesi IBM Plex Serif’tir: sitelerde h1, h2 ve kurucu notu. Araç sesi IBM Plex Sans’tır: geri kalan her şey ve uygulamanın tamamı. İkisi aynı ailedendir; biri anlatır, öbürü çalışır.

- Böyle yapılır: bölüm başlığı Serif, altındaki adımlar ve düğme Sans.
- Böyle yapılmaz: düğmeyi ya da tabloyu Serif ile yazmak.

Dar kesim (IBM Plex Sans Condensed, `--as-yazi-dar`) üçüncü bir ses değildir: yalnız ürün önizlemesinin içinde, ürünün gerçek ekranı orada onu kullandığı için yazılır. Site başlığında, metninde ya da menüsünde kullanılmaz; `css/yazi-condensed.css` yalnız önizlemesi olan sayfada yüklenir.

### Tek hareket

Kendiliğinden oynayan şey yoktur. Sayfada tek orkestra anı olur ve onu okur bir düğmeye basarak başlatır. Gerisi yalnız dokunulunca cevap verir: renk, zemin ve kenar 150 ms’de döner. Hareketi azalt ayarı hepsini durdurur. Ürün şeridi bu kurala uyar: ziyaretçi kaydırmadan yerinden oynamaz (bölüm 14).

- Böyle yapılır: "Dersleri yerleştir" düğmesine basılınca kutular yerine oturur.
- Böyle yapılmaz: sayfa açılır açılmaz başlayan ve dönüp duran bir animasyon.

### Simetri

İki içerik genişliği vardır: geniş (72rem) ve okuma (46rem). Her bölüm bunlardan birine oturur ve sol kenarlar tek hizadadır. İlk ekran ve kapanış ortalıdır; iç sayfa başlığı okuma sütununda sola yaslıdır. Izgara modülleri eşittir ve sütun sayısı dar ekranda düzgün bölünür.

- Böyle yapılır: üç eşit adım, dar ekranda alt alta.
- Böyle yapılmaz: dört kartı üç artı bir diye dizmek.

### Söz

Okura "siz" denir. Düğme fiille başlar. Teknik söz kullanılmaz. İddia yerine ölçü yazılır ve yalnız gerçekten ölçülmüş sayı yazılır.

- Böyle yapılır: "Dersleri yerleştir".
- Böyle yapılmaz: "Yapay zekâ destekli optimizasyon motorunu çalıştır".

### Az gören için ölçü

Okunan her metin en az 18 px’tir: gövde, menü, alt bilgi, form etiketi, yardım ve hata sözü, görsel altı, rozet ve güven satırı. Tek istisna ızgara içindeki ders kutusu yazısıdır: en az 16 px. Dokunulacak yer en az 44 px’tir (paragraf içi bağlantı hariç). Yazı zemine karşı en az 7:1 okunur; vurgu dolgusu ve bağlantı en az 4.5:1. Kontrol kenarı en az 3:1’dir. Düğme en az 48 px yüksektir. Odak her yerde görünür; masa ve üst şeritte mürekkep halkadır. Windows karşıtlık temasında düğme, girdi, kutu ve kâğıt kenarı görünür kalır. Türkçe başlıkta satır aralığı en az 1.14’tür ve büyük harfli etiket yoktur.

- Böyle yapılır: hata alanın altında, sözle ve kalın yazılır.
- Böyle yapılmaz: hatayı yalnız kırmızı kenarla anlatmak.

## 3. Belirteçler

Kaynak `css/belirtec.css`. Bu tablo ondan üretildi. Kullanan taraf ham değeri kopyalamaz, adı kullanır. Koyu görünüm yalnız `<html data-tema="koyu">` ile açılır (bölüm 11). Koyu sütununda "aynı" yazan değer temayla değişmez. Ürün dosyası vurgu dörtlüsünü ezer; tablodaki vurgu ASDers’in mürekkebidir. ASDers Çizelge: `#373bdb`, `#2a20bc`, `#e1ecff`, `#ffffff` (koyu: `#8eb2ff`, `#b5d5ff`, `#232f5c`, `#0a1230`).

| Ad | Açık | Koyu | Görev |
|---|---|---|---|
| `--as-masa` | `#cfd8e4` | `#0b0f17` | masa zemini; yalnız ilk ekran ve kapanış |
| `--as-arac` | `#f3f6fb` | `#151b27` | üst bilgi, şerit, alt bilgi |
| `--as-arac-2` | `#ecf0f6` | `#111722` | üst marka şeridi |
| `--as-kagit` | `#ffffff` | `#1c2332` | okunan her şeyin zemini |
| `--as-kagit-gomuk` | `#f1f5fa` | `#141a26` | kâğıtta gömük yüzey, kapalı düğme |
| `--as-cizgi-ince` | `#e0e4eb` | `#2b3447` | kabuğun çizgisi |
| `--as-cizgi` | `#c6cdd7` | `#3d485e` | verinin çizgisi |
| `--as-cizgi-koyu` | `#8a93a0` | `#75829a` | en belirgin çizgi |
| `--as-kenar` | `#6d7784` | `#7b889f` | kontrol kenarı, en az 3:1 |
| `--as-metin` | `#131a25` | `#e3e8f2` | yazı |
| `--as-soluk` | `#464d58` | `#b6bfd0` | ikincil yazı; masada kullanılmaz |
| `--as-renk-ustu` | `#1b1f24` | aynı | kimlik renginin üstündeki yazı |
| `--as-vurgu` | `#131a25` | `#d5ddeb` | ana eylem, bağlantı, odak |
| `--as-vurgu-koyu` | `#34435e` | `#9fb0d0` | vurgunun üstüne gelinen hâli ve gidilmiş bağlantı |
| `--as-vurgu-zemin` | `#e2e8f1` | `#2a3449` | not, rozet, seçili zemin |
| `--as-vurgu-ustu` | `#ffffff` | `#121826` | vurgu dolgusunun üstündeki yazı |
| `--as-olur` | `#177431` | `#74e79f` | olur: kenar ve nokta |
| `--as-olur-zemin` | `#d5f0dc` | `#123521` | olur zemini |
| `--as-olur-murekkep` | `#0e5422` | `#74e79f` | olur zemininde yazı |
| `--as-uyari` | `#8a6100` | `#f3cf6d` | uyarı: kenar ve nokta |
| `--as-uyari-zemin` | `#fdf0cf` | `#3b2d07` | uyarı zemini |
| `--as-uyari-murekkep` | `#654600` | `#f3cf6d` | uyarı zemininde yazı |
| `--as-engel` | `#b0201c` | `#ff9089` | engel: kenar ve nokta |
| `--as-engel-zemin` | `#fbdcda` | `#401614` | engel zemini |
| `--as-engel-murekkep` | `#8d1814` | `#ff9089` | engel zemininde yazı |
| `--as-kapali` | `#d5d8dd` | `#343d4e` | kapalı alan |
| `--as-kutu-cizgi` | `rgba(0, 0, 0, 0.12)` | `rgba(6, 9, 16, 0.16)` | ders kutusunun iç çizgisi |
| `--as-karartma` | `rgba(16, 24, 40, 0.72)` | `rgba(4, 6, 12, 0.78)` | büyütme penceresinin arkası |
| `--as-karartma-zemin` | `#535964` | `#06080e` | karartmada boş kalan kaydırma çubuğu yeri |
| `--as-cerceve` | `var(--as-metin)` | `#39445a` | ekran ve telefon çerçevesi |
| `--as-cerceve-cizgi` | `transparent` | `#6a778f` | çerçevenin dış çizgisi; yalnız koyuda görünür |
| `--as-kimlik-1` | `#c3a2cd` | aynı | kimlik rengi 1 |
| `--as-kimlik-2` | `#9ff292` | aynı | kimlik rengi 2 |
| `--as-kimlik-3` | `#e99c4e` | aynı | kimlik rengi 3 |
| `--as-kimlik-4` | `#2ed9e5` | aynı | kimlik rengi 4 |
| `--as-kimlik-5` | `#f1e7c5` | aynı | kimlik rengi 5 |
| `--as-kimlik-6` | `#f29592` | aynı | kimlik rengi 6 |
| `--as-kimlik-7` | `#ede06e` | aynı | kimlik rengi 7 |
| `--as-kimlik-8` | `#65b6ec` | aynı | kimlik rengi 8 |
| `--as-kimlik-9` | `#81bb91` | aynı | kimlik rengi 9 |
| `--as-kimlik-10` | `#f089df` | aynı | kimlik rengi 10 |
| `--as-kimlik-11` | `#2ae5b3` | aynı | kimlik rengi 11 |
| `--as-kimlik-12` | `#c4e8f8` | aynı | kimlik rengi 12 |
| `--as-kot-1` | `0 1px 2px rgba(16, 24, 40, 0.05), 0 1px 3px rgba(16, 24, 40, 0.05)` | `0 1px 2px rgba(3, 5, 10, 0.4), 0 1px 3px rgba(3, 5, 10, 0.3)` | kâğıt |
| `--as-kot-2` | `0 1px 3px rgba(16, 24, 40, 0.07), 0 4px 10px rgba(16, 24, 40, 0.06)` | `0 1px 3px rgba(3, 5, 10, 0.45), 0 4px 10px rgba(3, 5, 10, 0.4)` | yükseltilmiş |
| `--as-kot-3` | `0 4px 12px rgba(16, 24, 40, 0.1), 0 12px 32px rgba(16, 24, 40, 0.12)` | `0 0 0 1px rgba(170, 186, 220, 0.14), 0 4px 12px rgba(3, 5, 10, 0.45), 0 12px 32px rgba(3, 5, 10, 0.5)` | pencere, ekran görüntüsü |
| `--as-kot-4` | `0 6px 16px rgba(16, 24, 40, 0.16), 0 24px 56px rgba(16, 24, 40, 0.2)` | `0 0 0 1px rgba(170, 186, 220, 0.2), 0 6px 16px rgba(3, 5, 10, 0.55), 0 24px 56px rgba(3, 5, 10, 0.6)` | sürüklenen |
| `--as-kose-sm` | `5px` | aynı | ders kutusu |
| `--as-kose-md` | `8px` | aynı | düğme ve girdi |
| `--as-kose-lg` | `14px` | aynı | kâğıt |
| `--as-kose-tam` | `999px` | aynı | rozet |
| `--as-yazi-arac` | `"IBM Plex Sans", "Segoe UI", system-ui, -apple-system, Arial, sans-serif` | aynı | araç sesi |
| `--as-yazi-anlati` | `"IBM Plex Serif", Georgia, "Times New Roman", serif` | aynı | anlatı sesi |
| `--as-boy-1` | `1rem` | aynı | eski ad; kullanılmaz, 1.0.0’da silinir |
| `--as-boy-2` | `1rem` | aynı | yalnız ızgaradaki ders kutusu |
| `--as-boy-3` | `1.125rem` | aynı | gövde, menü, etiket, alt bilgi: okunan her şey |
| `--as-boy-4` | `1.3125rem` | aynı | giriş cümlesi |
| `--as-boy-5` | `1.625rem` | aynı | kâğıt başlığı |
| `--as-boy-6` | `clamp(1.75rem, 1.2rem + 2.2vw, 2.25rem)` | aynı | bölüm başlığı |
| `--as-boy-7` | `clamp(2.125rem, 1.2rem + 4vw, 3.25rem)` | aynı | sayfa başlığı |
| `--as-boy-8` | `clamp(2.375rem, 1rem + 5.6vw, 4.25rem)` | aynı | ilk ekran |
| `--as-satir-baslik` | `1.14` | aynı | başlık satır aralığı |
| `--as-satir-siki` | `1.3` | aynı | küçük başlık satır aralığı |
| `--as-satir` | `1.6` | aynı | gövde satır aralığı |
| `--as-bosluk-1` | `0.25rem` | aynı | boşluk basamağı 1 |
| `--as-bosluk-2` | `0.5rem` | aynı | boşluk basamağı 2 |
| `--as-bosluk-3` | `0.75rem` | aynı | boşluk basamağı 3 |
| `--as-bosluk-4` | `1rem` | aynı | boşluk basamağı 4 |
| `--as-bosluk-5` | `1.5rem` | aynı | boşluk basamağı 5 |
| `--as-bosluk-6` | `2rem` | aynı | boşluk basamağı 6 |
| `--as-bosluk-7` | `3rem` | aynı | boşluk basamağı 7 |
| `--as-bosluk-8` | `4rem` | aynı | boşluk basamağı 8 |
| `--as-bosluk-9` | `6rem` | aynı | boşluk basamağı 9 |
| `--as-bosluk-kart` | `var(--as-bosluk-5)` | aynı | kartın iç boşluğu |
| `--as-bosluk-kart-genis` | `var(--as-bosluk-6)` | aynı | ürün ve form kartı, 60rem ve üstü |
| `--as-hat-ayirir` | `1px` | aynı | ayıran çizgi (`--as-cizgi` ile) |
| `--as-hat-secili` | `3px` | aynı | seçileni gösteren çizgi (`--as-vurgu` ile) |
| `--as-sayfa` | `72rem` | aynı | geniş içerik genişliği |
| `--as-sayfa-dar` | `46rem` | aynı | okuma genişliği |
| `--as-olcu` | `35rem` | aynı | satır uzunluğu |
| `--as-kenar-boslugu` | `clamp(1rem, 4vw, 2.5rem)` | aynı | sayfanın yan boşluğu |
| `--as-sure-hizli` | `150ms` | aynı | kontrolün cevabı |
| `--as-sure` | `180ms` | aynı | açılıp kapanan düzlem |
| `--as-yay` | `cubic-bezier(0.2, 0, 0, 1)` | aynı | hareket eğrisi |
| `--as-basma` | `1px` | aynı | basılan düğmenin inişi |
| `--as-odak` | `3px solid var(--as-vurgu)` | aynı | odak halkası |
| `--as-odak-boslugu` | `2px` | aynı | halkanın boşluğu |

## 4. Parçalar

| Sınıf | Ne zaman | Ne zaman değil |
|---|---|---|
| `.as-sayfa`, `--dar`, `--sola` | İçeriği ortalamak; dar olanı uzun metinde | Zemin boyamak için (o `.as-bolum` işi) |
| `.as-bolum`, `--arac`, `--masa`, `--siki` | Sayfanın yatay dilimleri | `--masa` sayfanın ortasında kullanılmaz |
| `.as-yigin`, `--genis`, `--dar` | Alt alta eşit boşluk | Yan yana dizmek için |
| `.as-sayfa-basi` | İç sayfanın başlığı: sola yaslı, okuma sütununda | Ana sayfanın ilk ekranı |
| `.as-akis` | Bantsız tek kâğıt akışı (İndir, Lisans, Künye): `.as-akis` > `.as-sayfa--dar` > `section`; bölümleri ince çizgi ayırır | Farklı zemin isteyen dilimler |
| `.as-baglanti--tek` | Tek başına duran metin bağlantısı (44 px) | Paragraf içindeki bağlantı |
| `.as-ortali` | İlk ekran ve kapanış sözü | Uzun paragraf ve form |
| `.as-izgara`, `--2`, `--3`, `--4` | Eşit ağırlıkta modüller | Söz ile görselin yan yana durması |
| `.as-ikili`, `--ters` | Bir söz ve bir görsel | Eşit iki seçenek |
| `.as-ilk-baslik` | Sayfanın ilk ekranında, bir kez | İç bölüm başlığı |
| `.as-giris` | Başlığın altındaki tek giriş cümlesi | Bütün paragraflar |
| `.as-soluk`, `.as-kucuk` | İkincil bilgi | Masa zemininde; okunması şart olan bilgi |
| `.as-serit-baslik` | Kâğıdın başlığı | Sayfa başlığı |
| `.as-kagit`, `--genis-ic`, `--yuksek`, `--duz` | Okunan bir öbek; görünüşünü zemin belirler (bölüm 12). `--genis-ic` ürün ve form kartı; `--yuksek` ilk ekrandaki imza nesnesi; `--duz` elle gömük kutu | Kâğıt içinde kâğıt yığmak |
| `.as-simge` (`Simge.astro`), `.as-simgeli` | Sözün solunda yön gösteren simge (bölüm 13) | Sözsüz, süs olarak, başlık ve menüde |
| `.as-hat`, `.as-hat--secili` | Üst çizgi: 1 px ayırır, 3 px vurgu seçileni gösterir | Süs çizgisi, üçüncü bir kalınlık |
| `.as-liste-sik` | Kısa maddeli uzun liste | Cümle taşıyan maddeler |
| `.as-kap` | Büyük düğmesi dar sütunda duran sarmal (kart kendisi kaptır) | İçeriği kadar genişleyen kutu |
| `.as-dugme`, `--birincil`, `--buyuk` | Eylem; birincil bir ekranda bir tane | Cümle içindeki gezinti (bağlantı kullanın) |
| `.as-dugmeler` | Yan yana düğmeler | Menü |
| `.as-kutu` (`data-renk` 1-12) | Ders: ad, altında öğretmen | Durum göstermek, düğme yapmak |
| `.as-mozaik` | ASDers imzası, alt bilginin üstünde; `aria-hidden` | İlerleme çubuğu ya da veri grafiği |
| `.as-rozet`, `--olur`, `--uyari`, `--engel` | Kısa durum sözü | Tıklanacak şey |
| `.as-not`, `--uyari`, `--olur` | Atlanmaması gereken tek cümle | Her paragrafı çerçevelemek |
| `.as-ustbilgi`, `.as-ustbilgi__ic`, `__eylem`, `.as-ad`, `--ust`, `.as-menu` | Sitenin başı; satırda en çok dört öğe (tek satırlı eski çağrıda beşincisi `menuSigdir` ile). Dokunmatik tablette düğmenin yerine `eylem-dokunmatik` yuvası | Uygulamanın içi |
| `.as-ustbilgi--genel`, `--urun` | Tek sitede iki satır: her sayfada aynı genel satır, ürün sayfasında altında ürün satırı (ölçüler aşağıda) | İkiden çok satır |
| `.as-gonder` (`BaglantiGonder.astro`) | Telefonda ve tablette sayfanın adresini bilgisayara göndermek | Bilgisayarda; paylaşma süsü olarak |
| `.as-ustserit`, `__ic` | Ayrı ürün sitesinde "Bir ASDers ürünü" | asders.net sayfaları |
| `.as-altbilgi`, `__ic`, `.as-imza` | Sitenin sonu | Uygulamanın içi |
| `.as-adimlar` | Gerçek bir sıra | Sırasız özellik listesi |
| `.as-ekran` | Gerçek uygulama görüntüsü ve sözü | Stok çizim, küçültülmüş tam ekran |
| `.as-gorsel--yumusat` | Koyu görünümde göz alan, açık zeminli ekran görüntüsü (bölüm 11) | Her görsele; fotoğrafa, simgeye |
| `.as-tema` (`TemaDugmesi.astro`) | "Açık renk" / "Koyu renk" seçimi: alt bilgide hep bu biçim; dil bağlantısı olmayan sitede üst bilgide de | Dil bağlantılarıyla aynı üst bilgide (yer kalmaz) |
| `.as-tema-simge` (`TemaDugmesi.astro` `bicim="simge"`) | Yalnız üst bilgide: tek güneş / ay düğmesi | Alt bilgide ve sayfa içinde (orada yazılı ikili) |
| `.as-diller` (`Diller.astro`; `UstBilgi` ve `AltBilgi` `diller`) | Dil bağlantıları: üstte "TR EN DE", altta tam adlar (bölüm 14) | Bayrak, açılır liste; çevirisi olmayan sayfaya bağlantı |
| `.as-serit` (`Serit.astro`) | Ziyaretçinin kaydırdığı şerit: en çok dört slayt, her birine adlı düğme (bölüm 14) | Afiş; okunması şart olan bilgiyi ikinci slayta saklamak |
| `.as-acilir` (`Acilir.astro`), `details.as-acilir` | Tek açılır bölüm biçimi (oklu satır): dar ekranda uzayan yardımcı bilgi; açıkken adı "gizle" biçimine döner | Herkesin okuması gereken bilgiyi saklamak; düğme kılığında "+" |
| `.as-bolunmez` | Cümle ve başlık içinde marka ve ürün adı satır ortasında bölünmesin | Uzun sözler (dar ekranda taşar) |
| `.as-aygit` (`--ekran`, `--telefon`, `--kagit`; `Aygit.astro`) | Ürünü aygıtın içinde göstermek (bölüm 10) | Süs olarak, metnin ya da formun çevresinde |
| `.as-sahne` | Bir ekran ile bir telefon: 1320 px ve üstünde yan yana, altında alt alta | İkiden çok nesne, sekme |
| `.as-icindekiler` (`Icindekiler.astro`), `.as-yanli` | Uzun sayfanın bölüm listesi: "Bu sayfada" başlığı, çizgisiz bağlantılar, bulunulan bölümde vurgu; 80rem’den geniş ekranda yanda yapışır | Kısa sayfa |
| `.as-pencere`, `.as-buyut` (`Buyut.astro`) | Görseli aynı sayfada büyütmek: gerçek boy, "Sığdır", "Kapat"; telefonda "Tamamını gör" ile sığdırılmış açılır | Form ya da uyarı kutusu |
| `.as-sss` | Sık sorulanlar (`details`; soru `summary` içinde `h3`, her soruya `id`) | Herkesin okuması gereken bilgiyi saklamak |
| `.as-alan`, `.as-girdi`, `.as-hata` | Form; etiket hep görünür | Yer tutucuyu etiket yerine kullanmak |
| `.as-formkabugu`, `.as-durum` (`FormKabugu.astro`) | Gönderim sonucu iletileri | Sayfadaki sabit not (`.as-not`) |
| `.as-kanallar` (`Kanallar.astro`) | E-posta, telefon, WhatsApp bağlantıları | Menü |
| `.as-tablo`, `.as-tablo-kap` | Satır ve sütunlu veri: tek biçim; sığmayan tablo sarmalında yana kayar | Sayfa düzeni |
| `.as-gorunmez` | Yalnız ekran okuyucuya söz | Gizli menü |
| `.as-atla` | Sayfanın ilk bağlantısı: içeriğe atla | Başka yerde |

### Üst bilgi: iki satır

Ürün satırı sayfanın asıl adıdır; genel satır geri durur. `urun` yokken genel satır sitenin adıdır ve eski hâlindedir.

| | Genel satır (ürün sayfasında) | Ürün satırı |
|---|---|---|
| Ad | Serif 600, **21 px**, mürekkep; tek satırlı üst bilgideki "ASDers" ile aynı boy, aynı yer | Sans 700, 24 px (dar ekranda 21), vurgu |
| Bağlantı | 18 px, 400; geçerli olan 600 ve alttan 3 px çizili | 18 px, 500; geçerli olan 600 ve vurgu çizgisi |
| Satır | **44 px**; geniş ekranda üstünde 8 px (tek satırlı üst bilgiyle aynı taban çizgisi) | 60 px (dar ekranda ad 36 + menü 44) ve 3 px vurgu çizgisi |
| Sağ uç | Dil bağlantıları (verildiyse) ve tema düğmesi, her genişlikte | Tek eylem düğmesi; dokunmatik tablette gönderme düğmesi; 356-575 px’te ürün adının sağında dil bağlantıları ve tema düğmesi |

- Ölçülen toplam boy: 1366 ve 820’de 116 px, 390 ve 360’ta 128, 320’de 164. Sınırlar: 120, 128 (390), 132 (360), 176 (320). Tek satırlı üst bilgi: 61 px; 576 px’ten dar ekranda 89 (ad ve tema düğmesi üstte, menü altında).
- **Tema düğmesi kaybolmaz.** Yazılı biçimde 64rem ve üstünde "Açık renk / Koyu renk"; altında (büyütme dahil) güneş / ay ve "Açık" / "Koyu". Simge biçimi her genişlikte aynıdır. Genel satırın sağındadır; 356-575 px’te ürün sayfasında genel satırda yer olmadığı için ürün adının sağına iner.
- **Dil bağlantıları** tema düğmesinin solundadır ve onunla birlikte taşınır. Simge düğmesiyle üst bilginin boyu ölçülen genişliklerde değişmez; tek ayrık durum ürün sayfasında 356 px dolayıdır: ürün adının yanında yer kalmaz, öbek ikinci satıra iner (128 yerine 164 px).
- 360 px’te ad ile "Ürünler", "Biz kimiz", "İletişim" tek satırdır. Sığmayan menü adın altına iner ve sarar: kesilmez, kaymaz, yana taşmaz.
- 32rem’den dar ekranda ürün adının 44 px’lik bağlantı kutusu 4 px üstteki satıra, 12 px menünün iç boşluğuna biner (yazılar binmez). Adın tek başına kalan basma payı 32 px’tir.
- Fareli ekranda 448 px ve üstünde (büyük yakınlaştırma) eylem düğmesi görünür, sığmazsa alt satıra iner.

## 5. Ürün başına ne değişir, ne sabit kalır

| Değişen | Sabit |
|---|---|
| Ad | Nötr renkler ve üç düzlem |
| Simge | Yazı yüzleri ve merdiveni |
| Tek vurgu dörtlüsü (`css/urun/<ad>.css`) | İş gören renkler ve kimlik renkleri |
| İmza nesnesi (Çizelge’de haftalık ızgara) | Köşe, boşluk, gölge, hareket |
| Gerçek ekran görüntüsü | Parçalar, üst ve alt bilginin sırası |
| Metin | Söz kuralları ve az gören ölçüleri |

## 6. Ayrılmış vurgu adayları

İleride gelecek ürünler için. Henüz `css/urun/` altında dosyaları yoktur. Ürün çıkınca satırları o ürünün dosyasına yazılır. `test/ayrilmis.test.mjs` bu tabloyu okur ve ölçer: beyazla (koyu temada vurgu-ustu ile) en az 7:1, iş gören renklerden, çivitten ve birbirinden CIE76 ΔE en az 25.

| Aday | Tema | vurgu | vurgu-koyu | vurgu-zemin | vurgu-ustu |
|---|---|---|---|---|---|
| Mürdüm | açık | `#7a2e65` | `#62164f` | `#f9e6f2` | `#ffffff` |
| Mürdüm | koyu | `#eda6d5` | `#fec3e9` | `#421d37` | `#1e0e19` |
| Petrol | açık | `#00556a` | `#003f4f` | `#d8eff8` | `#ffffff` |
| Petrol | koyu | `#52c9ef` | `#8fdffe` | `#032e3b` | `#00161d` |
| Kiremit | açık | `#73301a` | `#5a1b04` | `#fde6df` | `#ffffff` |
| Kiremit | koyu | `#e0b1a1` | `#facab9` | `#451f12` | `#200f05` |
| Zeytin | açık | `#475300` | `#343d01` | `#ececdb` | `#ffffff` |
| Zeytin | koyu | `#bbc084` | `#d4d99b` | `#282d05` | `#141400` |

Bordo elendi: kırmızıya yakın durur ve hata gibi okunabilir.

## 7. Üst marka

- Tek site asders.net’tir. Üst bilginin ilk satırı her sayfada aynıdır: "ASDers" ve en çok dört bağlantı. Ürün sayfalarında altında ürün satırı durur: ürün adı, en çok dört bağlantı ve sitenin ana işi olan düğme. Böylece ziyaretçi İletişim’e gidince menü değişmez.
- Ürün satırı ürünün vurgusunu taşır: üst çizgi, ad, seçili çizgisi ve düğme. Genel satır her sayfada mürekkeptir.
- Ayrı bir ürün sitesi olursa en üstte ince şerit durur: "Bir ASDers ürünü".
- Ad yazısı yalnız yazıdır (simge henüz seçilmedi). Yazımı tektir: "ASDers" ve "ASDers Çizelge" (cümle içinde, karışmayacağı yerde "Çizelge"); büyük harfe çevrilmez, "AS" ayrı renklenmez. Üst marka IBM Plex Serif 600 ve mürekkep, ürün adı IBM Plex Sans 700, ürünün vurgusunda ve -0.015em harf aralığıyla yazılır.
- Ürün adı "Çizelge" olduğu için sitenin kendi metninde "çizelge" sözü başka anlamda kullanılmaz ("nöbet listesi").
- Alt bilgide imza cümlesi yazar: "<Ürün adı ve eki> ASDers tasarlıyor, geliştiriyor ve destekliyor." Ek, ürün adının sesine göre yazılır (ASDers Çizelge’yi).
- Uygulamanın içinde ASDers yalnız Hakkında’da anılır.
- ASDers’in kendi rengi yoktur, mürekkep kullanır. Mozaik şeridi onun imzasıdır.

## 8. Kaçınılacaklar

- Kendiliğinden dönen afiş (ziyaretçinin kaydırdığı ürün şeridi afiş değildir: bölüm 14)
- Geçişli zemin
- Stok çizim
- Logo duvarı
- Uydurma sayı
- Kendiliğinden açılan kutu
- Sohbet balonu
- Gizli menü
- Büyük harfli etiket
- Sözsüz simge (tek istisna üst bilgideki güneş / ay tema düğmesi), sözsüz ok düğmesi
- Kaydırınca beliren bölüm, yükselen kart

## 9. Ekran görüntüsü kırpım kuralı

- Bir görüntü tek bir işi gösterir.
- Kırpım yaklaşık 560×400 CSS px’tir ve 1:1 basılır; arayüz yazısı küçültülmez.
- Telefon için ayrı, dar bir kırpım alınır.
- Görsele basınca aynı sayfada büyük hâli gerçek boyda açılır, iki yöne kaydırılır, "Sığdır" ile pencereye sığar (`Buyut.astro`); altında 18 px sözü olur. Pencere açıkken arkadaki sayfa kaymaz.

## 10. Aygıt çerçeveleri

Çerçeve, görülen şeyin nerede görüldüğünü anlatır: program bilgisayarda hazırlanır, PDF telefonda okunur, kâğıt panoya asılır. Üç tür vardır: **ekran** (ince koyu kasa; istenirse ince üst çubukta pencere adı), **telefon** (aynı kasa, üstte hoparlör şeridi), **kâğıt** (A4, hafif gölge; istenirse iki bant; iğne yoktur: gri yuvarlaklar vida deliği gibi okunuyordu). Akıllı tahta için `tahta` ileride eklenecek.

**Ne zaman:** ürünün kendisini gösterirken (canlı örnek, gerçek ekran görüntüsü, gerçek çıktı).

**Ne zaman değil:** süs için, metnin, formun, fiyatın ya da sık sorulanların çevresinde; ürünün çalışmadığı bir aygıtı çalışıyor gibi göstermek için (Çizelge telefonda kullanılmaz: telefonda yalnız gönderilen PDF durur ve yanında bu yazar).

- **Tek çerçeve dili:** kasa 6 px koyu, köşe 14, tek yumuşak gölge (`--as-kot-3`); ayak, boyun, üçüncü bir kenar biçimi yok. Canlı örnek, ekran görüntüsü ve ana sayfa aynı bileşeni aynı görünüşle kullanır; site kalınlığı ve köşeyi ezmez.
- Kare köşeli içerik kasanın köşesinden taşmaz (`overflow: clip`).
- İçerik küçültülmez (`transform: scale` yok). Sığmayan şey küçültülmez, kırpılır ya da dar ekran için ayrıca hazırlanır.
- Gerçekçi aygıt çizimi, marka izi, çentik, kamera adası, üç renkli pencere noktası ve sahte adres çubuğu yoktur.
- Anlam biçime değil söze dayanır: çerçevenin adı ya da yanındaki başlık neyin gösterildiğini söyler.
- Bir sahnede en çok iki nesne: ekran ve telefon. Sekme yok, kendiliğinden hareket yok.
- Telefon görünümü eşitleme izlenimi vermez: gönderildiğini düşündüren bildirim ve saat çubuğu konmaz.
- Dar ekranda çerçeve incelir, 320 px’te kalkar; zorlanmış renkte kenar çizgisiyle görünür; baskıda süsler basılmaz.
- Koyu görünümde ekran ve telefon çerçevesi zeminden bir ton açıktır ve ince açık çizgi alır; içleri içerikten gelir. Kâğıt çerçevesi kâğıt kalır (bölüm 11).

## 11. Koyu görünüm

**İlke: site açık renkle başlar ve makinenin tercihini (`prefers-color-scheme`) izlemez.** Ziyaretçi "Koyu renk"e basarak geçer, seçim hatırlanır. Uygulamadaki karar da budur. Neden: makinesi kendiliğinden koyu kurulu olan okur bunu istememiş olabilir ve sebebini bulamaz; kâğıt, çıktı ve ekran görüntüleri açık zeminlidir; iş gören renkler açıkta seçildi. Makinede "hareketi azalt" bir ihtiyaç bildirir ve izlenir; koyu renk bir tercihtir ve sorulur.

- **Aile:** açık temanın soğuk gri-mavisinin lacivert-kömür karşılığı. Saf siyah ve saf beyaz yoktur (parlama). Uygulamanın koyu temasıyla vurgu ve iş gören renkler aynıdır; nötr yüzeyler bir ton mavidir.
- **Düzlemler:** yüzey öne geldikçe açılır: masa en koyu, sonra araç, en açık kâğıt. Koyu zeminde gölge görünmediği için yükselen yüzeyler ince açık çizgi de alır.
- **Ölçüler açıkla aynıdır:** yazı ve soluk yazı 7:1, vurgu dolgusu ve bağlantı 4,5:1, kontrol kenarı, veri başlığı çizgisi ve odak halkası 3:1. `test/karsitlik.test.mjs` iki temayı aynı tabloyla ölçer.
- **Kâğıt kâğıt kalır:** `.as-aygit--kagit` içinde bütün belirteçler açık değerindedir (ürün vurgusu dahil); yalnız beyaz yumuşatılır; üstündeki görselin beyazı da kâğıdın tonunu alır. Çünkü o çerçeve gerçek çıktıyı gösterir.
- **Kimlik renkleri** değişmez: bir öğretmenin rengi her yerde aynıdır ve üstündeki yazı her iki görünümde koyudur.
- **Görseller:** varsayılan olarak dokunulmaz. Göz alan açık bir ekran görüntüsüne `as-gorsel--yumusat` verilir: süzgeçsiz, ince kenar ve hafif karışma.
- **Yazdırma** her zaman açık renktir. **Zorlanmış renklerde** (Windows karşıtlık temaları) sistem renkleri geçerlidir; seçili seçenek dolu kalır.
- **Düğme, yazılı biçim:** iki seçenek de yazıyla yan yana duran tek bölmeli parça; geçerli olan mürekkep dolu ve ✓ ile işaretli. Alt bilgide hep budur. Üst bilgide yer daralınca ✓ yerine güneş / ay gelir, sözler "Açık" / "Koyu" olur (ekran okuyucuda tam ad). Rengi hep mürekkeptir. Üstünde söz yazan tek bir aç-kapa düğmesi seçilmedi: "Koyu renk" yazan düğmenin şimdiki hâli mi yapılacak işi mi söylediği anlaşılmaz. Basma hedefi 44 px (görünen kutu 36); betik yoksa hiç görünmez.
- **Düğme, simge biçimi (yalnız üst bilgi):** tek düğme, güneş ya da ay. Sözsüz simge kuralının tek istisnasıdır: sitenin sahibi istedi, güneş / ay herkesin tanıdığı bir işarettir ve aynı sayfanın altında yazılı ikili durur. Çizim şimdiki hâli gösterir (açıkta güneş, koyuda ay); adı sabittir ("Koyu renk"), durumu `aria-pressed` söyler, `title` aynı sözü gösterir. 44 px hedef, görünen kutu 36; güneşten aya geçiş yalnız hareket azaltılmamış makinede. Aynı sayfadaki iki biçim eşzamanlıdır.
- Böyle yapılır: kendi stilinizde `var(--as-kagit)` ve `var(--as-metin)`.
- Böyle yapılmaz: `background: #fff` (koyuda beyaz ada kalır); `@media (prefers-color-scheme: dark)`.

## 12. Tek tarz: aynı işe tek ölçü

- **Zemin kartı belirler.** Beyaz (kâğıt) bantta kart araç zeminli ve gölgesiz; masa ve araç bandında beyaz ve gölgeli. Kenar 1 px `--as-cizgi` (koyuda zemine en az 1,6:1), köşe 14, iç boşluk 24 px; ürün ve form kartında geniş ekranda 32 px. Sitenin sınıf yazması gerekmez; ezmek için `--duz` ve `--yuksek`.
  - Böyle yapılır: aynı sırada duran üç kart aynı görünür.
  - Böyle yapılmaz: karta sayfaya özel zemin, gölge ya da 48 px boşluk vermek.
- **Başlık kendi metnine yakın durur.** `h2` altı 24 px (okuma akışında 16), `h3` altı 8 px, her kapta.
- **İki çizgi.** 1 px `--as-cizgi` ayırır; 3 px `--as-vurgu` seçileni gösterir (menü, bölüm listesi, soru satırı, ürün satırı).
- **Madde imi** doludur, satır 1,6, maddeler arası 8 px; sık liste `.as-liste-sik`.
- **Her kontrolün üstünde, basılı ve odak hâli vardır.** Geçiş 150 ms (`--as-sure-hizli`), hareketi azaltta 0. Aşağı inen yalnız düğmedir; basılı satır ve seçenek `--as-cizgi-ince` zemin alır. Odak 3 px, 2 px boşluk.
- **Dolu düğmenin rengi bağlamdır.** ASDers sayfalarında mürekkep; ürün sayfalarında ve ASDers sayfasındaki ürüne götüren düğmede ürün vurgusu (düğmenin kabına ürün sınıfı verilir). **Bir ekranda tek dolu düğme**; öbürleri çerçeveli. Bağlantı rengi de aynı bağlamdan gelir: bir bölümde iki bağlantı rengi olmaz.
  - Böyle yapılır: ürün sayfasında "Programı diz" dolu, "Tarayıcıda aç" tek.
  - Böyle yapılmaz: aynı ekranda hem siyah hem mavi dolu düğme.
- **Tek açılır bölüm biçimi:** oklu satır (`.as-sss`, `.as-acilir`). Açık bölümün adı "göster" demez. Dar ekranda kapanan bölüm sayfa içi aramayla ve çapa bağlantısıyla açılır (`hidden="until-found"`).
- **Dar kapta büyük düğme küçülür** (18rem’den dar: 18 px yazı, 48 px boy). Düğme sözü en çok üç sözcüktür.
- **Tek tablo:** 12/16 px dolgu, satırlar arasında 1 px, başlık altında 2 px, zebra yok; dar ekranda sarmal kayar ve klavyeyle odaklanır.
- **Form:** alanlar arası 24 px; açılır listenin oku soru satırındaki oktur; boş görünen robot denetimi yerinde ne açılacağı yazar; hata alanın altında, sözle.
- **Kâğıda basılan sayfa** düğmesiz, açık renkli ve bölünmemiş çıkar: görsel, kart ve tablo satırı iki sayfaya ayrılmaz, başlık metninden kopmaz, tembel yüklenen görseller baskıdan önce istenir. Kapalı yanıtlar ve bölümler açık basılır; sayfanın sonunda site adresi ve e-posta kalır (`AltBilgi` `baski`).

## 13. Simge

Tek takım: Lucide (ISC; lisans `astro/LUCIDE-LISANS.txt`), yalnız on dört çizim pakete gömülüdür (`astro/simgeler.ts`); çalışma zamanı bağımlılığı yoktur. Uygulama da Lucide kullanır. Takımın dışında tek çizim vardır: simge tema düğmesinin güneş-ayı (web.dev "theme switch", Apache-2.0; `THIRD-PARTY.md`).

- 24 px, çizgi 2 px, `currentColor`, `aria-hidden="true"`; **hep sözün solunda**, 8 px boşluk.
- **Sözsüz simge yoktur.** Anlamı söz taşır; simge yalnız yerini buldurur. **Tek istisna** üst bilgideki tema düğmesidir (bölüm 11); başka hiçbir simge sözsüz bırakılmaz, şeridin düğmeleri de ürün adıyla yazılır.
- Yeri azdır: özet kutuları, "Büyüt", iletişim yolları, not başı, eylem düğmesi. Başlık dizisine ve menüye süs diye konmaz.
- Takım: yazıcı, telefon, bilgisayar, kilit, takvim, posta, indir, büyüt, onay, bilgi, dış bağlantı, ok, güneş, ay. Yeni çizim ancak söz yetmiyorsa eklenir.

## 14. Şerit ve dil bağlantıları

### Şerit (`Serit.astro`)

Ürünler yana kayar ve kaydıran ziyaretçidir. Yapı W3C APG karusel kalıbıdır; kaydırmayı tarayıcı yapar (`scroll-snap`), kütüphane yoktur.

- **Denetim adlı düğmelerdir:** slayt başına bir düğme, görünen işaretli (seçili zemin ve 3 px vurgu). Sözsüz ok, nokta ve sayaç yoktur.
- Sıradaki slaytın yalnız kenarı görünür (16 px; 40rem ve üstünde 24). Slaytın iç boşluğu kenardan dar olamaz: kesik harf görünmez.
- Slaytın içindeki iş şeridi oynatmaz: ok tuşu, fare sürüklemesi ve `data-serit-tutma` taşıyan bölümden (canlı ders ızgarası) başlayan parmak. Odak şeridin kendisindeyken ← → Home End slayt değiştirir. Dikey kaydırma hep sayfanındır.
- **Kendiliğinden kayma öntanım kapalıdır** ve açmak sitenin sahibinin kararıdır. Açılırsa (`kendiliginden`) 8 saniyede bir kayar; fare, odak ya da dokunuşta kalıcı durur, görünür "Durdur" düğmesi vardır, hareketi azaltta hiç başlamaz. O sitede "Siz dokunmadan sayfada hiçbir şey oynamaz" sözü (`tarz.json`) kullanılmaz.
- Betik yoksa düğmeler görünmez, slaytlar yana kaydırılır ve hepsi okunur. Kâğıda bütün slaytlar alt alta basılır.
- Şerit başlık yazmaz: sayfanın başlık sırasını site kurar (slaytın başlığı ya da şeridin üstündeki `h2`).
- Böyle yapılır: iki slayt, iki ürün adı yazan iki düğme.
- Böyle yapılmaz: yarım harfleri görünen sıradaki kart; kendiliğinden dönen afiş.

### Dil bağlantıları (`Diller.astro`)

- Üst bilgide üç düz bağlantı, "TR EN DE"; alt bilgide tam adlar, kendi dillerinde. Bayrak, küre simgesi ve açılır liste yoktur.
- Her bağlantı `lang` ve `hreflang` taşır; açık olan `aria-current="true"`, kalın ve altı çizili. Hedef 44 px.
- Çevirisi olmayan sayfaya bağlantı verilmez: o dil listeye konmaz. Diller açılmadan liste verilmez.

