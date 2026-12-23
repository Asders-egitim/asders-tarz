// Yapılandırmadaki dolu iletişim alanlarından satır listesi (saf). Boş alan satır üretmez.
// `eposta` yalnız yerel parçadır: adres depoda düz yazılmaz, alan adıyla burada birleşir.
// Telefon ve WhatsApp aynı numara olsa da iki ayrı bağlantıdır: biri arar, öbürü yazışma açar.

export interface IletisimAyari {
  telefon: string;
  whatsapp: string;
  eposta: string;
  yanitSuresi: string;
}

export interface IletisimEtiketleri {
  eposta: string;
  telefon: string;
  whatsapp: string;
}

export interface IletisimYolu {
  tur: keyof IletisimEtiketleri;
  etiket: string;
  /** Ekranda görünen değer. */
  deger: string;
  href: string;
}

export function epostaAdresi(ayar: IletisimAyari, alanAdi: string): string {
  const yerel = ayar.eposta.trim();
  return yerel === "" ? "" : `${yerel}@${alanAdi}`;
}

const rakamlar = (v: string): string => v.replace(/\D/g, "");
const telefonBagi = (v: string): string =>
  `tel:${v.trim().startsWith("+") ? "+" : ""}${rakamlar(v)}`;
/** wa.me ülke koduyla rakam ister; tek 0 ile başlayan yerel numara Türkiye kabul edilir. */
const whatsappBagi = (v: string): string =>
  `https://wa.me/${rakamlar(v).replace(/^00/, "").replace(/^0/, "90")}`;

export function iletisimYollari(
  ayar: IletisimAyari,
  alanAdi: string,
  etiket: IletisimEtiketleri,
): IletisimYolu[] {
  const satir = (tur: IletisimYolu["tur"], deger: string, href: string): IletisimYolu[] =>
    deger.trim() === "" ? [] : [{ tur, etiket: etiket[tur], deger, href }];
  const adres = epostaAdresi(ayar, alanAdi);
  return [
    ...satir("eposta", adres, `mailto:${adres}`),
    ...satir("telefon", ayar.telefon, telefonBagi(ayar.telefon)),
    ...satir("whatsapp", ayar.whatsapp, whatsappBagi(ayar.whatsapp)),
  ];
}
