// Form istemcisi (tarayıcı). Hatayı alanın altında gösterir; gönderimi fetch + JSON ile yapar, böylece
// sunucu hatasında yazılan metin kaybolmaz. Betik yoksa form düz POST olur ve sunucu 303 ile döner.
// Sunucunun alan hatası da o alanın altına yazılır ve odak alana gider.
import { type AlanTuru, alanHatasi } from "./denetim.ts";
import { durumKimligi, hataKodu } from "./durumlar.ts";

type Girdi = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

interface Turnstile {
  reset(kutu: Element): void;
}

/** aria-describedby listesine kimlik ekler ya da çıkarır (yardım cümlesi korunur). */
function tarifle(girdi: Girdi, kimlik: string, eklensin: boolean): void {
  const liste = new Set((girdi.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean));
  if (eklensin) liste.add(kimlik);
  else liste.delete(kimlik);
  if (liste.size > 0) girdi.setAttribute("aria-describedby", [...liste].join(" "));
  else girdi.removeAttribute("aria-describedby");
}

/** Alanı hatalı ya da düzgün işaretler; hata sözü kutuya yazılır ve alana bağlanır. */
function isaretle(girdi: Girdi, hatali: boolean, cumle: string): void {
  const kimlik = `${girdi.id}-hata`;
  const kutu = document.getElementById(kimlik);
  if (kutu) {
    kutu.hidden = !hatali;
    kutu.textContent = cumle;
  }
  girdi.setAttribute("aria-invalid", String(hatali));
  tarifle(girdi, kimlik, hatali);
  if (hatali) girdi.setAttribute("aria-errormessage", kimlik);
  else girdi.removeAttribute("aria-errormessage");
}

/** Alanın hatasını altına yazar; hatasızsa temizler. Dönüş: alan uygun mu. */
function denetle(girdi: Girdi): boolean {
  const zorunlu = girdi.dataset.istegeBagli === undefined;
  // Sayı kutusu okuyamadığı yazıda değeri boş verir ("1e", "--"): bu "boş" değil "yanlış"tır.
  const hata = girdi.validity?.badInput
    ? "yanlis"
    : alanHatasi(girdi.value, girdi.dataset.denetim as AlanTuru, zorunlu);
  isaretle(girdi, hata !== "", { "": "", bos: girdi.dataset.bos, yanlis: girdi.dataset.yanlis }[hata] ?? "");
  return hata === "";
}

/** Sunucunun işaretlettiği alanlar ve kutuda önceden duran söz (sitenin kendi cümlesi olabilir). */
const sunucuHatasi = new Map<Girdi, string>();

function sunucuHatasiniSil(girdi: Girdi): void {
  const onceki = sunucuHatasi.get(girdi);
  if (onceki === undefined) return;
  sunucuHatasi.delete(girdi);
  isaretle(girdi, false, onceki);
}

/**
 * Alana dönülür; sarmalı (etiket, kutu, hata sözü) görünümün ortasına gelir. Ekran klavyesi açıkken alt kenar
 * örtülüdür: "nearest" alanı tam oraya, klavyenin kenarına bırakır.
 */
function odakla(girdi: Girdi): void {
  girdi.focus();
  girdi.closest(".as-alan")?.scrollIntoView({ block: "center" });
}

/**
 * Sunucunun geri çevirdiği alan sayfada görünüyorsa cümleyi altına yazar ve odaklar. Alan, adıyla ya da
 * `data-kodlar` listesindeki kodla eşlenir. Eşi yoksa false: ileti formun üstünde gösterilir.
 */
function alandaGoster(form: HTMLFormElement, kod: string, cumle: string): boolean {
  const girdi = [...form.querySelectorAll<Girdi>('input:not([type="hidden"]), select, textarea')].find(
    (g) => g.name === kod || g.dataset.kodlar?.split(" ").includes(kod),
  );
  const kutu = girdi && document.getElementById(`${girdi.id}-hata`);
  if (!girdi || !kutu || girdi.getClientRects().length === 0) return false;
  sunucuHatasi.set(girdi, kutu.textContent ?? "");
  isaretle(girdi, true, cumle);
  odakla(girdi);
  return true;
}

/** İletiyi gösterir ve odağı ona taşır. Boş kimlik hepsini gizler. */
function goster(durumlar: HTMLElement, kimlik: string): void {
  durumlar.dataset.betik = "";
  for (const ileti of durumlar.querySelectorAll<HTMLElement>(".as-durum")) {
    const secili = ileti.id === kimlik;
    ileti.classList.toggle("as-durum--acik", secili);
    if (secili) ileti.focus();
  }
}

async function sunucuyaGonder(form: HTMLFormElement): Promise<unknown> {
  try {
    const yanit = await fetch(form.getAttribute("action") ?? "", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    return await yanit.json();
  } catch {
    return undefined;
  }
}

async function gonder(form: HTMLFormElement, durumlar: HTMLElement): Promise<void> {
  const iletiler = [...durumlar.querySelectorAll<HTMLElement>(".as-durum")];
  const yanit = await sunucuyaGonder(form);
  const kimlik = durumKimligi(
    yanit,
    iletiler.map((i) => i.id),
  );
  if (kimlik === "gonderildi") {
    form.reset();
    // "reset" girdi olayı vermez: sınır sözleri burada gizlenir.
    for (const alan of form.querySelectorAll<Girdi>("input, textarea")) sinirBak(alan);
  }
  // Doğrulama belirteci tek kullanımlıktır: her gönderimden sonra yenilenir.
  const kutu = form.querySelector(".cf-turnstile");
  if (kutu) (window as { turnstile?: Turnstile }).turnstile?.reset(kutu);
  const kod = hataKodu(yanit);
  const cumle = iletiler.find((i) => i.id === `gecersiz-${kod}`)?.textContent?.trim();
  if (kod !== undefined && cumle && alandaGoster(form, kod, cumle)) return;
  goster(durumlar, kimlik);
}

/**
 * Sınıra yaklaşınca (yüzde 90) alanın `sinirSozu` yazılır ve alana bağlanır. Yalnız değişince yazılır: her
 * tuşta yeniden okunmasın.
 */
function sinirBak(girdi: Girdi): void {
  const soz = document.getElementById(`${girdi.id}-sinir`);
  if (!soz) return;
  const sinir = Number(girdi.getAttribute("maxlength"));
  const yakin = sinir > 0 && girdi.value.length >= sinir * 0.9;
  const cumle = yakin ? (soz.dataset.soz ?? "") : "";
  if (soz.textContent === cumle) return;
  soz.textContent = cumle;
  tarifle(girdi, soz.id, yakin);
}

/** Hatalı gönderimin tek duyurusu ("3 alan eksik ya da yanlış."); 0 ile temizlenir. */
function ozetle(kabuk: HTMLElement, sayi: number): void {
  const ozet = kabuk.querySelector<HTMLElement>("[data-ozet]");
  if (ozet) ozet.textContent = sayi ? (ozet.dataset.ozet ?? "").replace("{sayi}", String(sayi)) : "";
}

/** mailto adresi uzun olunca bazı posta programları açmaz: gövde bu uzunlukta kesilir. */
const EN_UZUN_GOVDE = 1500;

/** Yazılanlarla dolu e-posta bağlantısı: her dolu alan "Etiket: değer" satırı olur. */
function epostaBagi(form: HTMLFormElement, adres: string, konu: string): string {
  const satirlar = [...form.querySelectorAll<Girdi>('input:not([type="hidden"]), select, textarea')]
    .filter((g) => g.name !== "website" && g.name !== "cf-turnstile-response" && g.value.trim() !== "")
    .map((g) => {
      const secili = "selectedOptions" in g ? g.selectedOptions[0]?.textContent?.trim() : undefined;
      return `${g.labels?.[0]?.textContent?.trim() ?? g.name}: ${secili ?? g.value.trim()}`;
    });
  let govde = satirlar.join("\n");
  if (govde.length > EN_UZUN_GOVDE) govde = `${govde.slice(0, EN_UZUN_GOVDE).replace(/[\uD800-\uDBFF]$/, "")}…`;
  const sorgu = [konu && `subject=${encodeURIComponent(konu)}`, govde && `body=${encodeURIComponent(govde)}`];
  const ek = sorgu.filter(Boolean).join("&");
  return ek ? `mailto:${adres}?${ek}` : `mailto:${adres}`;
}

/**
 * Yedek yol (FormKabugu `yedek`): robot denetimi betiği açılmadıysa uyarı formun başında görünür, "Gönder"
 * gizlenir ve e-posta bağlantısı yazılanları taşır. Dönüş: "denetim açılamadı mı" sorusu.
 */
function yedekYol(kabuk: HTMLElement, form: HTMLFormElement, dugme: HTMLButtonElement | null): () => boolean {
  const uyari = kabuk.querySelector<HTMLElement>("[data-yedek-uyari]");
  const bag = uyari?.querySelector("a");
  let kapali = false;
  if (!uyari) return () => kapali;
  const yaz = (): void => {
    if (kapali && bag) bag.href = epostaBagi(form, uyari.dataset.eposta ?? "", uyari.dataset.konu ?? "");
  };
  const bak = (): void => {
    if ("turnstile" in window) return;
    kapali = true;
    uyari.hidden = false;
    // Düğmenin kendisi `display` kuralı taşır; sarmalı gizlenir.
    if (dugme?.parentElement) dugme.parentElement.hidden = true;
    yaz();
  };
  if (document.readyState === "complete") bak();
  else window.addEventListener("load", bak, { once: true });
  form.addEventListener("input", yaz);
  form.addEventListener("change", yaz);
  return () => kapali;
}

function kur(kabuk: HTMLElement): void {
  const form = kabuk.querySelector("form");
  const durumlar = kabuk.querySelector<HTMLElement>("[data-durumlar]");
  if (!form || !durumlar) return;
  const alanlar = [...form.querySelectorAll<Girdi>("[data-denetim]")];
  const dugme = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const yazi = dugme?.textContent ?? "";
  const kilitle = (kilit: boolean): void => {
    if (!dugme) return;
    dugme.disabled = kilit;
    dugme.textContent = kilit ? (form.dataset.gonderiliyor ?? yazi) : yazi;
  };
  const denetimKapali = yedekYol(kabuk, form, dugme);
  form.noValidate = true;
  form.addEventListener("submit", async (olay) => {
    olay.preventDefault();
    // Enter tuşu gizli düğmeyi de basar: gönderilemeyecek form gönderilmez.
    if (denetimKapali()) {
      kabuk.querySelector<HTMLElement>("[data-yedek-uyari]")?.focus();
      return;
    }
    goster(durumlar, ""); // önceki sonuç iletisi yeni denemede kalmaz
    for (const alan of sunucuHatasi.keys()) if (alan.form === form) sunucuHatasiniSil(alan);
    const hatali = alanlar.filter((a) => !denetle(a));
    ozetle(kabuk, hatali.length);
    if (hatali[0]) {
      odakla(hatali[0]);
      return;
    }
    kilitle(true);
    await gonder(form, durumlar);
    kilitle(false);
  });
  // Seçim kutusu her tarayıcıda "input" vermez: "change" de dinlenir.
  const duzeltildi = (olay: Event): void => {
    const alan = olay.target as Girdi;
    sinirBak(alan);
    if (alan.getAttribute("aria-invalid") !== "true") return;
    sunucuHatasiniSil(alan);
    if (alan.dataset.denetim) denetle(alan);
  };
  form.addEventListener("input", duzeltildi);
  form.addEventListener("change", duzeltildi);
  // Geri dönülünce düğme kilitli kalmasın.
  window.addEventListener("pageshow", () => kilitle(false));
  // Betiksiz yoldan ya da bağlantıyla bir sonuca gelindiyse odak iletiye gider.
  const hedef = document.getElementById(location.hash.slice(1));
  if (hedef && durumlar.contains(hedef)) hedef.focus();
}

export function formlariKur(): void {
  for (const kabuk of document.querySelectorAll<HTMLElement>(".as-formkabugu")) kur(kabuk);
}
