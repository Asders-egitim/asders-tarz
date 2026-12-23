/* "Açık renk" / "Koyu renk" düğmesi (astro/TemaDugmesi.astro). Dışa bir şey vermez; yüklenince sayfadaki bütün
   [data-tema-dugmesi] gruplarını bağlar. Modül olarak da, düz `defer` betiği olarak da çalışır.
   Seçim `localStorage` anahtarı "asders-tema" ("acik" | "koyu"); ilk boyamadan önce okuyan js/tema-erken.js'tir.
   Makinenin `prefers-color-scheme` tercihi bilerek okunmaz: site açık renkle başlar. */
(() => {
  if (typeof document === "undefined") return; // sunucu tarafında (derlemede) içe aktarılırsa hiçbir şey yapmaz
  const ANAHTAR = "asders-tema";
  const kok = document.documentElement;
  const kutular = [...document.querySelectorAll("[data-tema-dugmesi]")];
  const dugmeler = kutular.flatMap((kutu) => [...kutu.querySelectorAll("[data-tema-sec]")]);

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
    // Tarayıcının üst çubuğu (telefonda) sayfayla aynı olsun; meta yoksa dokunulmaz.
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && typeof getComputedStyle === "function") {
      const renk = getComputedStyle(kok).getPropertyValue("--as-arac").trim();
      if (renk) meta.setAttribute("content", renk);
    }
  };

  const oku = () => kayitli() ?? (kok.getAttribute("data-tema") === "koyu" ? "koyu" : "acik");

  for (const dugme of dugmeler) {
    dugme.addEventListener("click", () => {
      uygula(dugme.dataset.temaSec);
      try {
        localStorage.setItem(ANAHTAR, dugme.dataset.temaSec);
      } catch (e) {} // saklanamazsa seçim bu sayfada geçerli kalır
    });
  }
  uygula(oku());
  for (const kutu of kutular) kutu.hidden = false;

  // Başka sekmede değişen seçim ve geri tuşuyla dönülen eski sayfa da güncel görünür.
  addEventListener("storage", (olay) => {
    if (olay.key === ANAHTAR) uygula(olay.newValue === "koyu" ? "koyu" : "acik");
  });
  addEventListener("pageshow", () => uygula(oku()));
})();
