/* Kayıtlı "Koyu renk" seçimini sayfa boyanmadan uygular. <head> içinde, defer, async ve type="module" OLMADAN,
   dış dosya olarak yüklenir (CSP script-src 'self'). Depo kapalıysa (gizli pencere, engel) sayfa açık renkte kalır. */
try {
  if (localStorage.getItem("asders-tema") === "koyu") document.documentElement.setAttribute("data-tema", "koyu");
} catch (e) {}
