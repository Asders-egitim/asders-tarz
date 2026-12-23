// Türkçe yazım düzeni (saf), isteğe bağlı: metnini buradan geçirmek isteyen site için; denetim testi de aynı
// işlevdir: `yazimDuzelt(metin) === metin`. Yalnız okunan düz yazıya uygulanır: adrese, koda, dosya adına değil.

const BOSLUK = "\u00a0"; // bölünmez boşluk
const BAGLAYICI = "\u2060"; // görünmez; iki yanında satır kırılmaz

export function yazimDuzelt(metin: string): string {
  return (
    metin
      // Kesme işareti tek biçim: ’
      .replace(/(?<=[\p{L}\p{N}])'(?=\p{L})/gu, "’")
      // "1024 x 640" → "1024 × 640"
      .replace(/(?<=\d) x (?=\d)/g, `${BOSLUK}×${BOSLUK}`)
      // Sayı biriminden kopmaz: "5 adım", "48 saatlik".
      .replace(/(?<=\d) (?=\p{L})/gu, BOSLUK)
      // "ders programı" tamlaması satır sonunda bölünmez.
      .replace(/(?<!\p{L})([Dd]ers) (?=program)/gu, `$1${BOSLUK}`)
      // "e-posta" tireden bölünmez.
      .replace(/(?<!\p{L})([Ee])-(?=posta)/gu, `$1-${BAGLAYICI}`)
  );
}
