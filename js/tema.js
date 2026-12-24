/* Tema düğmesi (astro/TemaDugmesi.astro). Dışa bir şey vermez; yüklenince sayfadaki bütün [data-tema-dugmesi]
   gruplarını ("Açık renk" / "Koyu renk") ve [data-tema-cevir] simge düğmelerini bağlar; hepsi eşzamanlı kalır.
   Modül olarak da, düz `defer` betiği olarak da çalışır.
   Seçim `localStorage` anahtarı "asders-tema" ("acik" | "koyu"); ilk boyamadan önce okuyan js/tema-erken.js'tir.
   Makinenin `prefers-color-scheme` tercihi bilerek okunmaz: site açık renkle başlar. */
(() => {
  if (typeof document === "undefined") return; // sunucu tarafında (derlemede) içe aktarılırsa hiçbir şey yapmaz
  const ANAHTAR = "asders-tema";
  const kok = document.documentElement;
  const kutular = [...document.querySelectorAll("[data-tema-dugmesi]")];
  const dugmeler = kutular.flatMap((kutu) => [...kutu.querySelectorAll("[data-tema-sec]")]);
  const cevirenler = [...document.querySelectorAll("[data-tema-cevir]")];

  /** Kayıtlı seçim; yoksa ya da depo kapalıysa `undefined`. */
  const kayitli = () => {
    try {
      const deger = localStorage.getItem(ANAHTAR);
      return deger === "koyu" || deger === "acik" ? deger : undefined;
    } catch (e) {
      return undefined;
    }
  };

  const uygula = (tema) => {
    if (tema === "koyu") kok.setAttribute("data-tema", "koyu");
    else kok.removeAttribute("data-tema");
    for (const dugme of dugmeler) dugme.setAttribute("aria-pressed", String(dugme.dataset.temaSec === tema));
    // Simge düğmesinin adı sabittir ("Koyu renk"): basılı olması koyunun seçili olduğunu söyler.
    for (const dugme of cevirenler) dugme.setAttribute("aria-pressed", String(tema === "koyu"));
    // Tarayıcının üst çubuğu (telefonda) sayfayla aynı olsun; meta yoksa dokunulmaz.
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && typeof getComputedStyle === "function") {
      const renk = getComputedStyle(kok).getPropertyValue("--as-arac").trim();
      if (renk) meta.setAttribute("content", renk);
    }
  };

  const oku = () => kayitli() ?? (kok.getAttribute("data-tema") === "koyu" ? "koyu" : "acik");

  const sec = (tema) => {
    uygula(tema);
    try {
      localStorage.setItem(ANAHTAR, tema);
    } catch (e) {} // saklanamazsa seçim bu sayfada geçerli kalır
  };
  for (const dugme of dugmeler) dugme.addEventListener("click", () => sec(dugme.dataset.temaSec));
  for (const dugme of cevirenler) {
    dugme.addEventListener("click", () => sec(kok.getAttribute("data-tema") === "koyu" ? "acik" : "koyu"));
  }
  uygula(oku());
  for (const kutu of [...kutular, ...cevirenler]) kutu.hidden = false;

  // Başka sekmede değişen seçim ve geri tuşuyla dönülen eski sayfa da güncel görünür.
  addEventListener("storage", (olay) => {
    if (olay.key === ANAHTAR) uygula(olay.newValue === "koyu" ? "koyu" : "acik");
  });
  addEventListener("pageshow", () => uygula(oku()));
})();
