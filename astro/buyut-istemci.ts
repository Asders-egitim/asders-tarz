// Büyütme penceresinin tarayıcı tarafı (Buyut.astro): aç, kapat, "Sığdır" / "Gerçek boy". Betik yoksa bağlantı görsele gider.
// Arka sayfanın kaymasını CSS kilitler (`html:has(.as-pencere[open])`); burası yine de açıldığı yeri saklar
// ve kapanınca geri döner. Esc ve odak tuzağı <dialog>.showModal()'ın kendisidir.

/** Bir `[data-buyut]` kökünü bağlar: bağlantı pencereyi açar; "Kapat", Esc ve karartı kapatır. */
function kur(kok: HTMLElement): void {
  const bag = kok.querySelector("a");
  const pencere = kok.querySelector("dialog");
  if (!bag || !pencere || typeof pencere.showModal !== "function") return;
  const konum = { left: 0, top: 0 };
  bag.setAttribute("aria-haspopup", "dialog");
  bag.addEventListener("click", (olay) => {
    // Yeni sekmede açma isteği bağlantıya bırakılır.
    if (olay.ctrlKey || olay.metaKey || olay.shiftKey) return;
    olay.preventDefault();
    konum.left = window.scrollX;
    konum.top = window.scrollY;
    pencere.showModal();
  });
  pencere.querySelector(".as-pencere__kapat")?.addEventListener("click", () => pencere.close());
  const boy = pencere.querySelector<HTMLButtonElement>(".as-pencere__boy");
  /** `data-sigdir` CSS'te görseli pencereye sığdırır; düğme her zaman yapacağı işin adını taşır. */
  const sigdir = (acik: boolean): void => {
    if (!boy) return;
    pencere.toggleAttribute("data-sigdir", acik);
    boy.textContent = (acik ? boy.dataset.gercek : boy.dataset.sigdir) ?? "";
  };
  boy?.addEventListener("click", () => sigdir(!pencere.hasAttribute("data-sigdir")));
  // Pencerenin dışındaki karartıya basmak da kapatır.
  pencere.addEventListener("click", (olay) => {
    if (olay.target === pencere) pencere.close();
  });
  // Esc, "Kapat" ve karartı: hepsi buraya düşer.
  pencere.addEventListener("close", () => {
    sigdir(false); // her açılış gerçek boydan başlar
    bag.focus({ preventScroll: true });
    // "instant": sayfada `scroll-behavior: smooth` olsa da geri dönüş görünmez.
    window.scrollTo({ ...konum, behavior: "instant" });
  });
}

export function buyutleriKur(): void {
  for (const kok of document.querySelectorAll<HTMLElement>("[data-buyut]")) kur(kok);
}
