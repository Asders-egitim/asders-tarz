# Derzaman uygulamasının pakete geçişi

Bu yalnız bir plandır. Uygulamaya dokunulmadı. Adlar uygulamanın `src/styles.css` dosyasından alındı.

## Ad eşlemesi

| Uygulamada | Pakette | Not |
|---|---|---|
| `--bg` | `--as-masa` | |
| `--chrome` | `--as-arac` | |
| `--chrome-2` | `--as-arac-2` | **Koyuda farklı:** uygulama `#070a0e`, paket `#11151b` |
| `--paper` | `--as-kagit` | |
| `--paper-sunk` | `--as-kagit-gomuk` | |
| `--hairline` | `--as-cizgi-ince` | |
| `--line` | `--as-cizgi` | |
| `--line-dark` | `--as-cizgi-koyu` | |
| `--border-strong` | `--as-kenar` | |
| `--text` | `--as-metin` | |
| `--muted` | `--as-soluk` | |
| `--on-color` | `--as-renk-ustu` | |
| `--accent` | `--as-vurgu` | |
| `--accent-hover` | `--as-vurgu-koyu` | |
| `--accent-bg` | `--as-vurgu-zemin` | |
| `--on-accent` | `--as-vurgu-ustu` | |
| `--ok`, `--ok-bg`, `--ok-ink` | `--as-olur`, `--as-olur-zemin`, `--as-olur-murekkep` | |
| `--warn`, `--warn-bg`, `--warn-ink` | `--as-uyari`, `--as-uyari-zemin`, `--as-uyari-murekkep` | |
| `--bad`, `--bad-bg`, `--bad-ink` | `--as-engel`, `--as-engel-zemin`, `--as-engel-murekkep` | |
| `--closed` | `--as-kapali` | **Koyuda farklı:** uygulama `#2f363e`, paket `#2a2f37` |
| `--elev-0` … `--elev-4` | `--as-kot-0` … `--as-kot-4` | Açık temada aynı. Koyu gölgeler pakette yok, uygulamada kalır |
| `--r-xs` … `--r-xl`, `--r-full` | `--as-kose-xs` … `--as-kose-xl`, `--as-kose-tam` | |
| `--dur-fast`, `--dur`, `--dur-slow` | `--as-sure-hizli`, `--as-sure`, `--as-sure-yavas` | `data-motion` kuralları uygulamada kalır |
| `--ease` | `--as-yay` | |
| `--press` | `--as-basma` | |

## Uygulamada kalanlar

Pakette karşılığı yok, taşınmaz:

- Düzlem ve ızgara: `--chrome-lit`, `--band`, `--zebra`, `--day-edge`, `--hatch`
- Bırakma ve hedef satır: `--clash`, `--drop-ok-bg`, `--drop-warn-bg`, `--drop-bad-bg`, `--can-ok-bg`, `--can-warn-bg`, `--can-no-bg`
- Bölüm renkleri: `--sec-*`, `--wash-top`, `--wash-bot`
- Kart ve kâğıt: `--on-color-sub`, `--block-cont`, `--edge`, `--dot-border`, `--print-line`, `--print-head-bg`, `--shadow`, `--shadow-shell`
- Yazı ve ölçek: `--fs-*`, `--ls-*`, `--lh-*`, `--ui-scale`
- Boşluk ve ölçü: `--space-*`, `--edge-x`, `--page-gap`, `--row-ctl-h`, `--w-col-*`, `--cell-*`, `--rowhead-w`, `--break-w`, `--day-rule-w`, `--ribbon-h`
- Hareket: `--ease-out`, `--ease-spring`, `--slide`, `--sweep`, `--pop`

## Üç adım

1. **Eş adlar.** Paket kurulur. Uygulama yalnız `css/belirtec.css` ve `css/urun/derzaman.css` alır (`temel.css` ve `parca.css` alınmaz). `--accent: var(--as-vurgu)` gibi eş adlar tanımlanır. Görsel fark sıfır olmalı. Mevcut renk testleri yeşil kalmalı. Yukarıda "farklı" yazan iki koyu değer önce eşitlenir ya da o iki ad eşlenmez.
2. **Düğme ve kâğıt.** Düğmeler ve paneller `.as-dugme` ve `.as-kagit` sınıflarına geçer. Uygulamanın boyları korunur; paketin 48 px düğmesi uygulamanın satırlarına sığmaz, boylar bir değişkenle yerel ayarlanır.
3. **Anlatı sesi.** Karşılama, Hakkında ve Yenilikler başlıkları Serif olur. Serif yüzü uygulamaya gömülmesi gereken yeni bir dosyadır ve boyutu ölçülür.

Her adım ayrı bir iştir ve kendi başına yayına çıkabilir.

## Riskler

- **Tema adı farklı.** Uygulama `data-theme="dark"`, paket `data-tema="koyu"` kullanır. Eş adlar koyu temada açık değeri gösterir. Uygulama `<html>` üstüne ikisini birlikte yazmalıdır.
- **Kâğıt.** Uygulamada yazdırma her zaman açık renkleri kullanır. Eş adlardan sonra koyu temadan yazdırma ayrıca denenir.
- **Yazı yüzü.** Uygulama `font-display: block` ve gömülü, kırpılmış bir yüz kullanır (sütunlar `ch` ile ölçülür). Paketteki `swap` yüzüyle değiştirilmemeli.
- **Kök yazı boyu.** Uygulamada `13px × --ui-scale`, sitede 16 px. Paketin `--as-boy-*` ve `--as-bosluk-*` değerleri `rem` cinsindendir ve uygulamada küçülür. Bunlar eşlenmez.
- **Ölçüm tuzağı.** Testler `rgb()` ayrıştırır. `oklch()` ve `color-mix()` hesaplanmış stilde farklı yazılır. Renkler hex kalmalı.
