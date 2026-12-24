// Dil bağlantılarının tek kaydı (UstBilgi ve AltBilgi `diller`; çizen astro/Diller.astro).

export interface Dil {
  /** Üst bilgide görünen kısa ad: "TR", "EN", "DE". */
  kisa: string;
  /** Dilin kendi dilindeki tam adı: "Türkçe", "English", "Deutsch". Alt bilgide görünür, üst bilgide okunur. */
  ad: string;
  /** Bu sayfanın o dildeki adresi. Çevirisi olmayan dil listeye konmaz. */
  href: string;
  /** `hreflang` ve `lang` değeri: "tr", "en", "de". */
  hreflang: string;
  /** Sayfanın şu anki dili: `aria-current="true"`. */
  acik?: boolean;
}
