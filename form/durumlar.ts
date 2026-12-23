// Sunucu yanıtından sayfadaki durum iletisinin kimliği (saf). Betiksiz yolda sunucu aynı kimliği
// adrese yazar (303, `#<kimlik>`).

/** [durum kimliği, cümle, başarılı mı] */
export type Durum = [kimlik: string, cumle: string, iyi: boolean];

/** Ağ hatasında, tanınmayan yanıtta ya da sunucu arızasında gösterilen ileti. Listede bulunmalıdır. */
export const HATA = "hata";

/** `{ durum: "gecersiz", alanlar }` yanıtındaki ilk hata kodu; başka yanıtta undefined. */
export function hataKodu(yanit: unknown): string | undefined {
  const { durum, alanlar } = (yanit ?? {}) as { durum?: unknown; alanlar?: unknown };
  const ilk: unknown = Array.isArray(alanlar) ? alanlar[0] : undefined;
  return durum === "gecersiz" && typeof ilk === "string" ? ilk : undefined;
}

/**
 * Sunucunun JSON yanıtı: `{ durum, alanlar? }`. Geçersiz alanda kimliğe ilk hatanın kodu eklenir
 * (`gecersiz-ad`). `bilinen` sayfadaki kimliklerdir; karşılığı olmayan her yanıt `hata` sayılır.
 */
export function durumKimligi(yanit: unknown, bilinen: readonly string[]): string {
  const { durum } = (yanit ?? {}) as { durum?: unknown };
  if (typeof durum !== "string") return HATA;
  const kod = hataKodu(yanit);
  const kimlik = kod === undefined ? durum : `${durum}-${kod}`;
  return bilinen.includes(kimlik) ? kimlik : HATA;
}
