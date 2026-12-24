// Yazdırmadan hemen önce kâğıtta eksik kalacak ne varsa açılır (astro/AltBilgi.astro yükler; stil css/parca.css
// `@media print`), yazdırma bitince eski hâline döner:
//  - tembel yüklenen görseller istenir (boş kutu kalmasın);
//  - kapalı bütün <details> açılır (ör. Yardım'ın yanıtları). Aynı `name` taşıyanlar birbirini kapattığı için ad
//    yazdırma süresince kaldırılır;
//  - dar ekranda kapalı bölümler (js/acilir.js, `hidden="until-found"`) görünür olur.
// CSP: dış dosya.
(() => {
  if (typeof document === "undefined") return; // sunucu tarafında (derlemede) içe aktarılırsa hiçbir şey yapmaz
  let geri = [];
  addEventListener("beforeprint", () => {
    for (const gorsel of document.querySelectorAll('img[loading="lazy"]')) gorsel.loading = "eager";
    // Açılma geçişi (180 ms) kâğıtta yarım kalmasın.
    document.documentElement?.setAttribute("data-yazdiriliyor", "");
    for (const kutu of document.querySelectorAll("details:not([open])")) {
      const ad = kutu.getAttribute("name");
      if (ad !== null) kutu.removeAttribute("name");
      kutu.open = true;
      geri.push(() => {
        kutu.open = false;
        if (ad !== null) kutu.setAttribute("name", ad);
      });
    }
    for (const bolum of document.querySelectorAll('[hidden="until-found"]')) {
      bolum.removeAttribute("hidden");
      geri.push(() => bolum.setAttribute("hidden", "until-found"));
    }
  });
  addEventListener("afterprint", () => {
    for (const kapat of geri) kapat();
    geri = [];
    document.documentElement?.removeAttribute("data-yazdiriliyor");
  });
})();
