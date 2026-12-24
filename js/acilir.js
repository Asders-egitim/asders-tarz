/* Dar ekranda kapanan bölümler (astro/Acilir.astro, stil css/parca.css `.as-acilir`). Dışa bir şey vermez; yüklenince
   sayfadaki bütün [data-acilir] kutularını bağlar. Modül olarak da, düz `defer` betiği olarak da çalışır.
     <div class="as-acilir" data-acilir="(max-width: 39.99rem)">
       <button type="button" class="as-acilir__dugme" aria-expanded="false" aria-controls="x"
               data-ac="Kısaltmaları göster" data-kapa="Kısaltmaları gizle" hidden><span class="as-acilir__soz">…</span></button>
       <div class="as-acilir__govde" id="x">…</div>
     </div>
   `data-acilir` bölümün hangi ekranda kapandığını söyler (medya sorgusu; boşsa 40rem altı; her genişlikte: "all").
   Kapalı bölüm `hidden="until-found"` taşır: tarayıcının sayfa içi araması ve çapa bağlantısı onu açar.
   `hidden="until-found"` tanımayan tarayıcıda bölüm gizli kalır, düğme yine açar. Betik yoksa her şey açıktır.
   CSP: dış dosya. */
(() => {
  if (typeof document === "undefined") return; // sunucu tarafında (derlemede) içe aktarılırsa hiçbir şey yapmaz
  for (const kap of document.querySelectorAll("[data-acilir]")) {
    const dugme = kap.querySelector("[aria-controls]");
    const govde = dugme && document.getElementById(dugme.getAttribute("aria-controls"));
    if (!govde) continue;
    const soz = dugme.querySelector(".as-acilir__soz") ?? dugme;
    const dar = matchMedia(kap.dataset.acilir || "(max-width: 39.99rem)");
    let acik = false;

    const ciz = () => {
      dugme.hidden = !dar.matches;
      if (dar.matches && !acik) govde.setAttribute("hidden", "until-found");
      else govde.removeAttribute("hidden");
      dugme.setAttribute("aria-expanded", String(acik));
      // Açıkken ad "gizle" biçimine döner: "göster" yazan açık bir bölüm olmaz.
      soz.textContent = (acik ? dugme.dataset.kapa : dugme.dataset.ac) ?? soz.textContent;
    };

    /** Adresteki çapa bölümün kendisi ya da içindeyse bölüm açılır. */
    const capa = () => {
      let kimlik = location.hash.slice(1);
      try {
        kimlik = decodeURIComponent(kimlik);
      } catch (e) {} // bozuk kaçış: olduğu gibi aranır
      const hedef = kimlik && document.getElementById(kimlik);
      if (!hedef || (hedef !== kap && !govde.contains(hedef))) return;
      acik = true;
      ciz();
      hedef.scrollIntoView();
    };

    dugme.addEventListener("click", () => {
      acik = !acik;
      ciz();
    });
    govde.addEventListener("beforematch", () => {
      acik = true;
      ciz();
    });
    dar.addEventListener("change", ciz);
    addEventListener("hashchange", capa);
    ciz();
    capa();
  }
})();
