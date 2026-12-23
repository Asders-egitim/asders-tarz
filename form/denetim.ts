// Formların istemci tarafı kuralları (saf). Asıl doğrulama sunucudadır; burası yalnız hatayı yazılan şeyi
// silmeden, alanın altında göstermek içindir. Sunucu aynı kuralları uygulamalıdır.

export const EN_UZUN_MESAJ = 5000;
/** "-------" gibi dönülemeyen yazılar telefon sayılmasın. */
export const EN_AZ_RAKAM = 7;

export type AlanTuru = "metin" | "eposta" | "eposta-telefon";
export type AlanHatasi = "" | "bos" | "yanlis";

const EPOSTA = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const TELEFON = /^\+?[\d\s()./-]+$/;

export function alanHatasi(deger: string, tur: AlanTuru): AlanHatasi {
  const d = deger.trim();
  if (d === "") return "bos";
  if (tur === "metin" || EPOSTA.test(d)) return "";
  const telefon = TELEFON.test(d) && d.replace(/\D/g, "").length >= EN_AZ_RAKAM;
  return tur === "eposta-telefon" && telefon ? "" : "yanlis";
}
