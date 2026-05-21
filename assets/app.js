/* ==========================================================================
   La materia · 2.º ESO — Navegación e interacciones de index.html
   ========================================================================== */
(function () {
  "use strict";

  // ---------- Nav activa según scroll ----------
  const navLinks = document.querySelectorAll(".main-nav a[data-section]");
  const sections = Array.from(navLinks)
    .map(function (a) {
      const id = a.getAttribute("data-section");
      return { link: a, id: id, el: document.getElementById(id) };
    })
    .filter(function (s) { return s.el; });

  function onScroll() {
    const scrollY = window.scrollY + 120;
    let active = sections[0];
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].el.offsetTop <= scrollY) active = sections[i];
    }
    navLinks.forEach(function (a) { a.classList.remove("active"); });
    if (active) active.link.classList.add("active");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Tabla periódica: filtro ----------
  const buscador = document.getElementById("buscador-tp");
  if (buscador) {
    buscador.addEventListener("input", function () {
      const q = buscador.value.trim().toLowerCase();
      document.querySelectorAll(".tabla-periodica .elemento").forEach(function (el) {
        const sim = (el.dataset.sim || "").toLowerCase();
        const nombre = (el.dataset.nombre || "").toLowerCase();
        const z = (el.dataset.z || "");
        const match = !q || sim.indexOf(q) !== -1 || nombre.indexOf(q) !== -1 || z === q;
        el.classList.toggle("hide", !match);
      });
    });
  }

  // ---------- Suavizado de saltos de ancla en nav (móvil) ----------
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      const target = document.getElementById(a.getAttribute("href").slice(1));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", a.getAttribute("href"));
      }
    });
  });
})();
