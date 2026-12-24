// "Bu sayfada" listesinde (.as-icindekiler) bulunulan bölümü işaretler: aria-current="location" (stil css/parca.css).
// Betik yoksa düz, işaretsiz bir listedir. CSP: dış dosya; satır içi kod yok.
// Bir bölüm, başlığı pencerenin üstten %30'undaki çizgiyi geçtiğinde "bulunulan" olur. Gözlemcinin kökü yukarı doğru
// çok uzatılır: böylece "kesişiyor" demek "çizginin üstünde" demektir ve büyük sıçramalarda da her geçiş bildirilir.
(() => {
  // Sunucu tarafında (derlemede) içe aktarılırsa ya da gözlemci yoksa hiçbir şey yapmaz.
  if (typeof document === "undefined" || !("IntersectionObserver" in globalThis)) return;

  for (const liste of document.querySelectorAll(".as-icindekiler")) {
    const ogeler = [...liste.querySelectorAll('a[href^="#"]')]
      .map((bag) => [bag, document.getElementById(decodeURIComponent(bag.getAttribute("href").slice(1)))])
      .filter(([, hedef]) => hedef)
      // Sayfadaki sıra (listedeki sıra farklı olabilir).
      .sort(([, a], [, b]) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
    if (ogeler.length === 0) continue;

    const ustte = new Set();
    let dipte = false;
    const isaretle = () => {
      let secili = ogeler.findLastIndex(([, hedef]) => ustte.has(hedef));
      // Sayfanın sonunda kısa bölümler çizgiye varamaz: adresteki bölüm, yoksa sonuncusu bulunulandır.
      if (dipte && scrollY > 0) {
        const adres = ogeler.findIndex(([bag]) => bag.getAttribute("href") === location.hash);
        secili = adres > secili ? adres : ogeler.length - 1;
      }
      ogeler.forEach(([bag], i) => (i === secili ? bag.setAttribute("aria-current", "location") : bag.removeAttribute("aria-current")));
    };

    const cizgi = new IntersectionObserver(
      (kayitlar) => {
        for (const k of kayitlar) k.isIntersecting ? ustte.add(k.target) : ustte.delete(k.target);
        isaretle();
      },
      { rootMargin: "1000000px 0px -70% 0px" },
    );
    for (const [, hedef] of ogeler) cizgi.observe(hedef);

    const dip = document.createElement("div");
    dip.setAttribute("aria-hidden", "true");
    document.body.append(dip);
    new IntersectionObserver((kayitlar) => {
      dipte = kayitlar[kayitlar.length - 1].isIntersecting;
      isaretle();
    }).observe(dip);
    addEventListener("hashchange", isaretle);
  }
})();
