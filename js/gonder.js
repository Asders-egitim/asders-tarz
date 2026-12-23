/* "Bağlantıyı kendinize gönderin" (astro/BaglantiGonder.astro). Dışa bir şey vermez; yüklenince sayfadaki bütün
   [data-gonder] kutularını bağlar. Modül olarak da, düz `defer` betiği olarak da çalışır.
   Paylaşım penceresi (`navigator.share`) varsa düğme onu açar. Yoksa, ya da pencere kapatılırsa (hata sözü
   yazılmaz), aynı yerde üç yol görünür ve odak ilkine gider. Kopyalanamazsa adres seçili bir kutuda durur. */
(() => {
  if (typeof document === "undefined") return; // sunucu tarafında (derlemede) içe aktarılırsa hiçbir şey yapmaz
  for (const kap of document.querySelectorAll("[data-gonder]")) {
    const dugme = kap.querySelector("[data-gonder-dugme]");
    const yedek = kap.querySelector("[data-gonder-yedek]");
    const secenekler = kap.querySelector("[data-gonder-secenekler]");
    const durum = kap.querySelector("[role=status]");
    const kutu = kap.querySelector("[data-gonder-kutu]");

    const ac = () => {
      secenekler.hidden = false;
      dugme.setAttribute("aria-expanded", "true");
      kap.setAttribute("data-acik", "");
      secenekler.querySelector("a").focus();
    };
    const kapat = () => {
      secenekler.hidden = true;
      kutu.hidden = true;
      durum.textContent = "";
      dugme.setAttribute("aria-expanded", "false");
      kap.removeAttribute("data-acik");
    };

    dugme.addEventListener("click", async () => {
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({ text: kap.dataset.metin });
        } catch (e) {
          ac(); // vazgeçmek hata değildir: öbür yollar gösterilir
        }
      } else if (secenekler.hidden) ac();
      else kapat();
    });

    kap.addEventListener("keydown", (olay) => {
      if (olay.key !== "Escape" || secenekler.hidden) return;
      kapat();
      dugme.focus();
    });

    kap.querySelector("[data-gonder-kopyala]").addEventListener("click", async () => {
      durum.textContent = ""; // ikinci basışta da duyurulsun
      try {
        await navigator.clipboard.writeText(kap.dataset.adres);
        kutu.hidden = true;
        durum.textContent = durum.dataset.kopyalandi;
      } catch (e) {
        // Pano yok ya da izin verilmedi: adres elle kopyalanır.
        kutu.hidden = false;
        kutu.focus();
        kutu.select();
        durum.textContent = durum.dataset.elle;
      }
    });

    if (typeof navigator.share !== "function") dugme.setAttribute("aria-expanded", "false");
    dugme.hidden = false;
    yedek.hidden = true;
    kap.setAttribute("data-hazir", "");
  }
})();
