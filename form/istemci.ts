// Form istemcisi (tarayıcı). Hatayı alanın altında gösterir; gönderimi fetch + JSON ile yapar, böylece
// sunucu hatasında yazılan metin kaybolmaz. Betik yoksa form düz POST olur ve sunucu 303 ile döner.
import { type AlanTuru, alanHatasi } from "./denetim.ts";
import { durumKimligi } from "./durumlar.ts";

type Girdi = HTMLInputElement | HTMLTextAreaElement;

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

/** Alanın hatasını altına yazar; hatasızsa temizler. Dönüş: alan uygun mu. */
function denetle(girdi: Girdi): boolean {
  const hata = alanHatasi(girdi.value, girdi.dataset.denetim as AlanTuru);
  const kimlik = `${girdi.id}-hata`;
  const kutu = document.getElementById(kimlik);
  const cumle = { "": "", bos: girdi.dataset.bos, yanlis: girdi.dataset.yanlis }[hata] ?? "";
  if (kutu) {
    kutu.hidden = hata === "";
    kutu.textContent = cumle;
  }
  girdi.setAttribute("aria-invalid", String(hata !== ""));
  tarifle(girdi, kimlik, hata !== "");
  if (hata === "") girdi.removeAttribute("aria-errormessage");
  else girdi.setAttribute("aria-errormessage", kimlik);
  return hata === "";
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
  const bilinen = [...durumlar.querySelectorAll(".as-durum")].map((i) => i.id);
  goster(durumlar, "");
  const kimlik = durumKimligi(await sunucuyaGonder(form), bilinen);
  if (kimlik === "gonderildi") form.reset();
  // Doğrulama belirteci tek kullanımlıktır: her gönderimden sonra yenilenir.
  const kutu = form.querySelector(".cf-turnstile");
  if (kutu) (window as { turnstile?: Turnstile }).turnstile?.reset(kutu);
  goster(durumlar, kimlik);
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
  form.noValidate = true;
  form.addEventListener("submit", async (olay) => {
    olay.preventDefault();
    const hatali = alanlar.filter((a) => !denetle(a));
    if (hatali.length > 0) {
      hatali[0]?.focus();
      return;
    }
    kilitle(true);
    await gonder(form, durumlar);
    kilitle(false);
  });
  for (const alan of alanlar) {
    alan.addEventListener("input", () => {
      if (alan.getAttribute("aria-invalid") === "true") denetle(alan);
    });
  }
  // Geri dönülünce düğme kilitli kalmasın.
  window.addEventListener("pageshow", () => kilitle(false));
  // Betiksiz yoldan ya da bağlantıyla bir sonuca gelindiyse odak iletiye gider.
  const hedef = document.getElementById(location.hash.slice(1));
  if (hedef && durumlar.contains(hedef)) hedef.focus();
}

export function formlariKur(): void {
  for (const kabuk of document.querySelectorAll<HTMLElement>(".as-formkabugu")) kur(kabuk);
}
