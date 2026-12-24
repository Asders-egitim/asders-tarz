// Yazdırmadan hemen önce tembel yüklenen görseller istenir: kâğıtta boş kutu kalmasın (astro/AltBilgi.astro yükler;
// stil css/parca.css `@media print`). CSP: dış dosya.
(() => {
  if (typeof document === "undefined") return; // sunucu tarafında (derlemede) içe aktarılırsa hiçbir şey yapmaz
  addEventListener("beforeprint", () => {
    for (const gorsel of document.querySelectorAll('img[loading="lazy"]')) gorsel.loading = "eager";
  });
})();
