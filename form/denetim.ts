// Formların istemci tarafı kuralları (saf). Asıl doğrulama sunucudadır; burası yalnız hatayı yazılan şeyi
// silmeden, alanın altında göstermek içindir. Sunucu aynı kuralları uygulamalıdır.

export const EN_UZUN_MESAJ = 5000;
/** "-------" gibi dönülemeyen yazılar telefon sayılmasın. */
export const EN_AZ_RAKAM = 7;

/** "metin" seçim kutusunda da kullanılır: boş değerli ilk seçenek "seçilmedi" sayılır. */
export type AlanTuru = "metin" | "eposta" | "eposta-telefon" | "telefon" | "sayi";
export type AlanHatasi = "" | "bos" | "yanlis";

/** Sitelerin sunucularındaki desenle aynı: virgül, noktalı virgül, tırnak ve ayraç adreste olmaz. */
const EPOSTA = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/;
/** 1-9999 arası tam sayı. */
const SAYI = /^[1-9]\d{0,3}$/;
const TELEFON = /^\+?[\d\s()./-]+$/;

const telefonMu = (d: string): boolean => TELEFON.test(d) && d.replace(/\D/g, "").length >= EN_AZ_RAKAM;

/**
 * `zorunlu` false ise boş alan hatasızdır; yazılan şey yine biçimce denetlenir. Uzunluk burada
 * sınanmaz: onu `maxlength` ve sunucu tutar.
 */
export function alanHatasi(deger: string, tur: AlanTuru, zorunlu = true): AlanHatasi {
  const d = deger.trim();
  if (d === "") return zorunlu ? "bos" : "";
  if (tur === "metin") return "";
  if (tur === "sayi") return SAYI.test(d) ? "" : "yanlis";
  if (tur !== "telefon" && EPOSTA.test(d)) return "";
  return tur !== "eposta" && telefonMu(d) ? "" : "yanlis";
}
