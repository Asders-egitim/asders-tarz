/* Şerit (astro/Serit.astro). Dışa bir şey vermez; yüklenince sayfadaki bütün [data-serit] bölümlerini bağlar.
   Modül olarak da, düz `defer` betiği olarak da çalışır. Kaydırmayı tarayıcı yapar (CSS scroll-snap); betik yalnız
   adlı düğmeleri, "görünen slayt" işaretini, şeridin ok tuşlarını ve isteğe bağlı kendiliğinden kaymayı ekler.
   Slaytın içinden gelen ok tuşu ve fare sürüklemesi şeridi oynatmaz; parmak css/parca.css `data-serit-tutma`dadır.
   Dikey tekerleğe ve sayfanın kaydırmasına dokunulmaz. */
(() => {
  if (typeof document === "undefined") return; // sunucu tarafında (derlemede) içe aktarılırsa hiçbir şey yapmaz
  const SURE = 8000;
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)");

  /** Ok tuşunu kendisi kullanan alan: yazı kutusu, seçim, sürgü, radyo. Onların tuşuna dokunulmaz. */
  const okKullanir = (oge) => {
    const alan = oge.closest("input, textarea, select, audio, video, [contenteditable]:not([contenteditable=false])");
    return alan !== null && !(alan.localName === "input" && /^(button|checkbox|color|file|image|reset|submit)$/.test(alan.type));
  };

  /** Slaytın içinde `yon`e doğru hâlâ kayabilen bir kutu varsa tuş onundur. */
  const icteKayar = (oge, yol, yon) => {
    for (let e = oge; e && e !== yol; e = e.parentElement) {
      if (e.scrollWidth <= e.clientWidth || !/auto|scroll/.test(getComputedStyle(e).overflowX)) continue;
      if (yon > 0 ? e.scrollLeft + e.clientWidth < e.scrollWidth - 1 : e.scrollLeft > 0) return true;
    }
    return false;
  };

  for (const serit of document.querySelectorAll("[data-serit]")) {
    const yol = serit.querySelector(".as-serit__yol");
    const slaytlar = [...yol.children];
    const secici = serit.querySelector("[data-serit-secici]");
    const dugmeler = secici ? [...secici.querySelectorAll("[data-serit-git]")] : [];
    let hedef; // kayma sürerken gidilen slayt: art arda basışlar birikir
    let kilit; // fare basılıyken tutulan yer
    let yerliSurukleme = false;
    let bekleme;

    const konum = (i) =>
      Math.round(Math.max(0, Math.min(yol.scrollWidth - yol.clientWidth, slaytlar[i].offsetLeft - slaytlar[0].offsetLeft)));
    /** En çok görünen slaytın sırası. */
    const gorunen = () => {
      const kutu = yol.getBoundingClientRect();
      const paylar = slaytlar.map((s) => {
        const r = s.getBoundingClientRect();
        return Math.min(r.right, kutu.right) - Math.max(r.left, kutu.left);
      });
      return paylar.indexOf(Math.max(...paylar));
    };
    const isaretle = () => {
      const g = gorunen();
      dugmeler.forEach((d, i) => d.setAttribute("aria-current", String(i === g)));
    };
    const git = (i) => {
      hedef = i;
      kilit = undefined;
      yol.scrollTo({ left: konum(i), behavior: azHareket.matches ? "auto" : "smooth" });
    };

    dugmeler.forEach((d, i) => d.addEventListener("click", () => git(i)));

    yol.addEventListener(
      "scroll",
      () => {
        if (kilit !== undefined && Math.abs(yol.scrollLeft - kilit) > 0.5) yol.scrollLeft = kilit;
        isaretle();
        clearTimeout(bekleme);
        bekleme = setTimeout(() => (hedef = undefined), 150);
      },
      { passive: true },
    );

    yol.addEventListener("keydown", (olay) => {
      kilit = undefined;
      if (olay.defaultPrevented || olay.altKey || olay.ctrlKey || olay.metaKey) return;
      const yon = olay.key === "ArrowLeft" ? -1 : olay.key === "ArrowRight" ? 1 : 0;
      if (olay.target === yol) {
        const su = hedef ?? gorunen();
        const son = slaytlar.length - 1;
        const yeni = yon ? Math.max(0, Math.min(son, su + yon)) : olay.key === "Home" ? 0 : olay.key === "End" ? son : undefined;
        if (yeni === undefined) return;
        olay.preventDefault();
        git(yeni);
      } else if (yon && !okKullanir(olay.target) && !icteKayar(olay.target, yol, yon)) {
        olay.preventDefault();
      }
    });

    // Fareyle slaytın içinde başlayan sürükleme (yazı seçme, ders taşıma) kenara gelince şeridi kaydırmasın.
    // Boşluktan ya da kaydırma çubuğundan (hedef şeridin kendisi) başlayan basışa dokunulmaz.
    yol.addEventListener(
      "pointerdown",
      (olay) => {
        hedef = undefined;
        kilit = olay.pointerType === "mouse" && olay.target !== yol ? yol.scrollLeft : undefined;
      },
      true,
    );
    const birak = () => {
      kilit = undefined;
      yerliSurukleme = false;
    };
    yol.addEventListener("dragstart", () => (yerliSurukleme = true), true);
    yol.addEventListener("wheel", birak, { passive: true }); // yatay tekerlek isteyerek kaydırır
    addEventListener("pointerup", birak, true);
    addEventListener("dragend", birak, true);
    // Tarayıcının kendi sürüklemesi başlayınca "pointercancel" gelir: kilit "dragend"e dek kalır.
    addEventListener("pointercancel", () => yerliSurukleme || birak(), true);

    new ResizeObserver(isaretle).observe(yol);
    if (secici) secici.hidden = false;
    serit.setAttribute("data-hazir", "");
    isaretle();

    // Kendiliğinden kayma: yalnız istenirse, hareket azaltılmamışsa ve okur henüz şeridin üstünde değilse.
    const durdur = secici?.querySelector("[data-serit-durdur]");
    if (!durdur || !serit.hasAttribute("data-serit-kendiliginden")) continue;
    if (azHareket.matches || serit.matches(":hover") || serit.contains(document.activeElement)) continue;
    let sayac = setInterval(() => {
      if (!document.hidden) git((gorunen() + 1) % slaytlar.length);
    }, SURE);
    const dur = () => {
      if (!sayac) return;
      clearInterval(sayac);
      sayac = 0;
      // Düğme yerinde kalır (odak kaybolmaz), durduğunu söyler.
      durdur.textContent = durdur.dataset.durdu;
      durdur.setAttribute("aria-disabled", "true");
    };
    for (const tur of ["pointerenter", "pointerdown", "touchstart", "focusin", "keydown", "wheel"]) {
      serit.addEventListener(tur, dur, { passive: true });
    }
    durdur.addEventListener("click", dur);
    azHareket.addEventListener("change", () => azHareket.matches && dur());
    durdur.hidden = false;
  }
})();
