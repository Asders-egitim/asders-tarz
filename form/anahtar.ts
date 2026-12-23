// Turnstile site anahtarı kuralı (saf), iki sitenin ortak derleme denetimi. Ortam değişkenini site okur.
// Deneme anahtarıyla yayımlanan formda her gönderim canlıda reddedilir: derleme burada kırılır.

/** Cloudflare'in herkese açık deneme site anahtarı (her zaman geçer). */
export const DENEME_SITE_ANAHTARI = "1x00000000000000000000AA";
/** Herkese açık deneme anahtarları 1x, 2x ya da 3x ile başlar; gerçek anahtarlar "0x" ile. */
const DENEME = /^[123]x0{5}/;

export const denemeAnahtariMi = (anahtar: string): boolean => DENEME.test(anahtar);

interface AnahtarGirdisi {
  /** `PUBLIC_TURNSTILE_SITEKEY`. */
  anahtar: string | undefined;
  formAcik: boolean;
  /** Üretim derlemesi mi (`import.meta.env.PROD`). */
  uretim: boolean;
}

/** Forma basılacak anahtar. Geliştirmede anahtar yoksa deneme anahtarı; üretimde açık formda hata. */
export function siteAnahtariSec({ anahtar = "", formAcik, uretim }: AnahtarGirdisi): string {
  if (formAcik && uretim && (anahtar === "" || denemeAnahtariMi(anahtar))) {
    throw new Error("Form açık ama PUBLIC_TURNSTILE_SITEKEY yok ya da deneme anahtarı.");
  }
  return anahtar || DENEME_SITE_ANAHTARI;
}
