/* ==========================================================================
   La materia · 2.º ESO — Navegación por pestañas de index.html
   Proyecto CITE-STEAM "IA, FP y robótica inclusiva" · IES San José de Badajoz
   ========================================================================== */
(function () {
  "use strict";

  // IDs de todos los paneles (portada + 5 secciones)
  var PANEL_IDS = ['inicio', 'seccion-1', 'seccion-2', 'seccion-3', 'seccion-4', 'seccion-5'];

  // Recolectar los elementos del DOM
  var panels = {};
  PANEL_IDS.forEach(function (id) {
    panels[id] = document.getElementById(id);
  });

  var navLinks = document.querySelectorAll('.main-nav a');

  // ---------- showTab: muestra un panel y oculta el resto ----------
  function showTab(id) {
    if (!panels[id]) return;

    // Ocultar todos los paneles
    PANEL_IDS.forEach(function (pid) {
      if (panels[pid]) panels[pid].classList.add('hidden');
    });

    // Mostrar el panel elegido
    panels[id].classList.remove('hidden');

    // Actualizar estado activo en la navegación
    navLinks.forEach(function (a) {
      var href = a.getAttribute('href');
      a.classList.toggle('active', href === '#' + id);
    });

    // Ir al principio de la página (el header es sticky, queda visible)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Interceptar todos los clicks a anclas internas ----------
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var hash = link.getAttribute('href').slice(1); // "inicio", "seccion-1", etc.
    if (PANEL_IDS.indexOf(hash) !== -1) {
      e.preventDefault();
      showTab(hash);
    }
  });

  // ---------- Estado inicial: portada visible, secciones ocultas ----------
  PANEL_IDS.forEach(function (id) {
    if (panels[id]) panels[id].classList.add('hidden');
  });
  showTab('inicio');

  // ---------- Tabla periódica: buscador ----------
  var buscador = document.getElementById('buscador-tp');
  if (buscador) {
    buscador.addEventListener('input', function () {
      var q = buscador.value.trim().toLowerCase();
      document.querySelectorAll('.tabla-periodica .elemento').forEach(function (el) {
        var sim    = (el.dataset.sim    || '').toLowerCase();
        var nombre = (el.dataset.nombre || '').toLowerCase();
        var z      = (el.dataset.z      || '');
        var match  = !q || sim.indexOf(q) !== -1 || nombre.indexOf(q) !== -1 || z === q;
        el.classList.toggle('hide', !match);
      });
    });
  }

})();
