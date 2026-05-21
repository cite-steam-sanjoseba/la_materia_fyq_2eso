/* ==========================================================================
   La materia · 2.º ESO — Motor común de interactivos
   Proyecto CITE-STEAM "IA, FP y robótica inclusiva" · IES San José de Badajoz
   ========================================================================== */
(function (global) {
  "use strict";

  // ---------- Helpers genéricos ----------
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function normalizeNumeric(str) {
    if (str == null) return NaN;
    const s = String(str).trim().replace(",", ".").replace(/\s+/g, "");
    if (s === "") return NaN;
    return Number(s);
  }

  function numericEqual(user, expected, tolerance) {
    const u = normalizeNumeric(user);
    if (isNaN(u)) return false;
    const tol = tolerance != null ? tolerance : 1e-6;
    return Math.abs(u - expected) <= tol;
  }

  function formatScore(score, max, scaleTo) {
    if (scaleTo) {
      const scaled = (score / max) * scaleTo;
      const rounded = Math.round(scaled * 10) / 10;
      return rounded + " / " + scaleTo;
    }
    return score + " / " + max;
  }

  function messageForPercent(p) {
    if (p >= 80) {
      return { className: "exito", text: "¡Muy bien! Has demostrado que dominas el tema." };
    }
    if (p >= 50) {
      return { className: "medio", text: "Casi lo tienes. Repasa los ítems que te ha mostrado abajo." };
    }
    return { className: "bajo", text: "Aún hay que trabajarlo. Revisa el tema en la web e inténtalo de nuevo." };
  }

  // ---------- Pantalla final ----------
  function renderResult(opts) {
    const container = typeof opts.container === "string"
      ? document.getElementById(opts.container) : opts.container;

    const score = opts.score;
    const max = opts.max;
    const scaleTo = opts.scaleTo || null;
    const percent = Math.round((score / max) * 100);
    const msg = messageForPercent(percent);
    const failures = opts.failures || [];
    const bloques = opts.bloques || null;

    let html = '<div class="result-screen" id="result-screen">';
    html += '<h2>Resultado</h2>';
    html += '<div class="result-score">' + formatScore(score, max, scaleTo) + '</div>';
    html += '<div class="result-percent">' + percent + ' %</div>';
    html += '<div class="result-message ' + msg.className + '">' + msg.text + '</div>';

    if (bloques && bloques.length) {
      html += '<div class="result-bloques"><h4>Desglose por bloque</h4><ul>';
      bloques.forEach(function (b) {
        html += '<li><strong>' + b.titulo + ':</strong> ' + b.aciertos + ' / ' + b.total + '</li>';
      });
      html += '</ul></div>';
    }

    if (failures.length) {
      html += '<h3 class="mt-2">Repasa estos ítems</h3><div class="feedback-list">';
      failures.forEach(function (f) {
        html += '<div class="feedback-item">';
        html += '<div class="q">' + (f.label ? f.label + ' · ' : '') + escapeHtml(f.question) + '</div>';
        if (f.correct != null) {
          html += '<div class="correct">Respuesta correcta: ' + escapeHtml(f.correct) + '</div>';
        }
        if (f.feedback) {
          html += '<div class="why">' + escapeHtml(f.feedback) + '</div>';
        }
        html += '</div>';
      });
      html += '</div>';
    } else {
      html += '<p class="mt-2"><strong>¡Sin errores!</strong> No tienes ningún ítem que repasar.</p>';
    }

    html += '<div class="result-capture">📸 Haz una captura de esta pantalla y entrégala en Classroom.</div>';
    html += '<div class="section-nav">';
    html += '<button class="btn btn-ghost" onclick="window.location.reload()">↻ Volver a intentarlo</button>';
    html += '<a class="btn btn-primary" href="index.html">← Volver a la web</a>';
    html += '</div>';
    html += '</div>';

    container.innerHTML = html;
    container.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function escapeHtml(str) {
    if (str == null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // ---------- Quiz de opción múltiple ----------
  // items: [{ q, options:[..], correctIndex, feedback, bloque (opcional) }]
  // opts: { containerId, shuffleItems, shuffleOptions, scaleTo, bloquesDef:[{id,titulo}] }
  function buildMultiple(opts) {
    const container = document.getElementById(opts.containerId);
    let items = opts.items.slice();
    if (opts.shuffleItems) items = shuffle(items);

    // Cada pregunta puede tener sus opciones barajadas
    items.forEach(function (it, idx) {
      it._displayIndex = idx + 1;
      if (opts.shuffleOptions) {
        const opts2 = it.options.map(function (txt, i) { return { txt: txt, originalIndex: i }; });
        const sh = shuffle(opts2);
        it._options = sh.map(function (o) { return o.txt; });
        it._correctDisplay = sh.findIndex(function (o) { return o.originalIndex === it.correctIndex; });
      } else {
        it._options = it.options.slice();
        it._correctDisplay = it.correctIndex;
      }
    });

    let html = "";
    items.forEach(function (it, i) {
      html += '<div class="question" data-idx="' + i + '">';
      html += '<span class="q-num">Pregunta ' + (i + 1) + ' / ' + items.length + '</span>';
      html += '<div class="q-text">' + escapeHtml(it.q) + '</div>';
      html += '<div class="options">';
      it._options.forEach(function (op, j) {
        const id = "q" + i + "_o" + j;
        html += '<label class="option" for="' + id + '">';
        html += '<input type="radio" id="' + id + '" name="q' + i + '" value="' + j + '">';
        html += '<span>' + escapeHtml(op) + '</span>';
        html += '</label>';
      });
      html += '</div></div>';
    });

    html += '<div class="section-nav">';
    html += '<button class="btn btn-primary" id="check-btn" type="button">Ver resultado</button>';
    html += '</div>';
    html += '<div id="result-area"></div>';

    container.innerHTML = html;

    // Marcar la opción seleccionada
    container.querySelectorAll(".option input").forEach(function (input) {
      input.addEventListener("change", function () {
        const parent = input.closest(".question");
        parent.querySelectorAll(".option").forEach(function (op) { op.classList.remove("checked"); });
        input.closest(".option").classList.add("checked");
      });
    });

    document.getElementById("check-btn").addEventListener("click", function () {
      let score = 0;
      const failures = [];
      const bloquesAcc = {};
      items.forEach(function (it, i) {
        const sel = container.querySelector('input[name="q' + i + '"]:checked');
        const chosen = sel ? Number(sel.value) : -1;
        const ok = chosen === it._correctDisplay;
        if (ok) score++;
        else {
          failures.push({
            label: "Pregunta " + (i + 1),
            question: it.q,
            correct: it._options[it._correctDisplay],
            feedback: it.feedback
          });
        }
        if (it.bloque) {
          if (!bloquesAcc[it.bloque]) bloquesAcc[it.bloque] = { aciertos: 0, total: 0 };
          bloquesAcc[it.bloque].aciertos += ok ? 1 : 0;
          bloquesAcc[it.bloque].total += 1;
        }
      });

      let bloques = null;
      if (opts.bloquesDef && opts.bloquesDef.length) {
        bloques = opts.bloquesDef.map(function (b) {
          const acc = bloquesAcc[b.id] || { aciertos: 0, total: 0 };
          return { titulo: b.titulo, aciertos: acc.aciertos, total: acc.total };
        });
      }

      // Deshabilitar inputs
      container.querySelectorAll(".option input").forEach(function (i) { i.disabled = true; });
      document.getElementById("check-btn").disabled = true;
      document.getElementById("check-btn").textContent = "Comprobado";

      renderResult({
        container: "result-area",
        score: score,
        max: items.length,
        scaleTo: opts.scaleTo,
        failures: failures,
        bloques: bloques
      });
    });
  }

  // ---------- Quiz numérico ----------
  // items: [{ enunciado, escaleraHtml (opcional), respuesta, feedback, unidadDestino }]
  function buildNumeric(opts) {
    const container = document.getElementById(opts.containerId);
    const items = opts.items;

    let html = "";
    items.forEach(function (it, i) {
      html += '<div class="question" data-idx="' + i + '">';
      html += '<span class="q-num">Ejercicio ' + (i + 1) + ' / ' + items.length + '</span>';
      html += '<div class="q-text">' + escapeHtml(it.enunciado) + '</div>';
      if (it.escaleraHtml) {
        html += '<div class="task-mini-escalera">' + it.escaleraHtml + '</div>';
      }
      html += '<div class="numeric-input">';
      html += '<label for="num' + i + '" class="text-muted">Resultado:</label>';
      html += '<input type="text" inputmode="decimal" autocomplete="off" id="num' + i + '" data-idx="' + i + '" placeholder="Escribe el número">';
      if (it.unidadDestino) html += '<span class="unit">' + escapeHtml(it.unidadDestino) + '</span>';
      html += '</div>';
      html += '</div>';
    });

    html += '<div class="section-nav">';
    html += '<button class="btn btn-primary" id="check-btn" type="button">Ver resultado</button>';
    html += '</div>';
    html += '<div id="result-area"></div>';

    container.innerHTML = html;

    document.getElementById("check-btn").addEventListener("click", function () {
      let score = 0;
      const failures = [];
      items.forEach(function (it, i) {
        const input = container.querySelector('#num' + i);
        const val = input.value;
        const ok = numericEqual(val, it.respuesta, it.tolerancia);
        if (ok) score++;
        else {
          failures.push({
            label: "Ejercicio " + (i + 1),
            question: it.enunciado,
            correct: (it.respuesta + (it.unidadDestino ? " " + it.unidadDestino : "")),
            feedback: it.feedback
          });
        }
        input.disabled = true;
        if (ok) {
          input.style.borderColor = "var(--success)";
          input.style.background = "var(--success-bg)";
        } else {
          input.style.borderColor = "var(--error)";
          input.style.background = "var(--error-bg)";
        }
      });
      document.getElementById("check-btn").disabled = true;
      document.getElementById("check-btn").textContent = "Comprobado";

      renderResult({
        container: "result-area",
        score: score,
        max: items.length,
        scaleTo: opts.scaleTo,
        failures: failures
      });
    });
  }

  // ---------- Modal táctil para clasificación ----------
  let modalEl = null;
  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.className = "modal-backdrop";
    modalEl.innerHTML =
      '<div class="modal-box" role="dialog" aria-modal="true">' +
      '<h3 id="modal-title">Elige una categoría</h3>' +
      '<div class="modal-options" id="modal-options"></div>' +
      '<button class="modal-cancel" id="modal-cancel" type="button">Cancelar</button>' +
      '</div>';
    document.body.appendChild(modalEl);
    modalEl.addEventListener("click", function (e) {
      if (e.target === modalEl) closeModal();
    });
    modalEl.querySelector("#modal-cancel").addEventListener("click", closeModal);
    return modalEl;
  }
  function openModal(itemText, categories, onChoose) {
    const m = ensureModal();
    m.querySelector("#modal-title").textContent = 'Categoría para: "' + itemText + '"';
    const optsBox = m.querySelector("#modal-options");
    optsBox.innerHTML = "";
    categories.forEach(function (cat) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = cat;
      btn.addEventListener("click", function () { onChoose(cat); closeModal(); });
      optsBox.appendChild(btn);
    });
    m.classList.add("open");
  }
  function closeModal() {
    if (modalEl) modalEl.classList.remove("open");
  }

  // ---------- Quiz de clasificación (T3-A, T4) ----------
  // items: [{ id, text, correctCat, feedback }]
  // categories: ['Cat A', 'Cat B', ...]
  function buildClassify(opts) {
    const container = document.getElementById(opts.containerId);
    const categories = opts.categories;
    const items = opts.items.slice();

    let html = '<div class="classify-board">';
    html += '<div class="classify-pool" data-cat="__pool__"><h4>Sin clasificar</h4>';
    items.forEach(function (it) {
      html += chipHtml(it);
    });
    html += '</div>';
    categories.forEach(function (cat) {
      html += '<div class="classify-col" data-cat="' + escapeHtml(cat) + '"><h4>' + escapeHtml(cat) + '</h4></div>';
    });
    html += '</div>';

    html += '<p class="text-muted" style="font-size:.92rem"><strong>En ordenador:</strong> arrastra las tarjetas a la columna correcta. <strong>En móvil/tablet:</strong> pulsa el botón azul de cada tarjeta y elige categoría.</p>';

    html += '<div class="section-nav">';
    html += '<button class="btn btn-primary" id="check-btn" type="button">Ver resultado</button>';
    html += '</div>';
    html += '<div id="result-area"></div>';

    container.innerHTML = html;

    function chipHtml(it) {
      return '<div class="chip" draggable="true" data-id="' + escapeHtml(it.id) + '" data-correct="' + escapeHtml(it.correctCat) + '">' +
        '<span>' + escapeHtml(it.text) + '</span>' +
        '<button type="button" class="chip-menu" aria-label="Elegir categoría">Elegir ▾</button>' +
        '</div>';
    }

    // Drag & drop
    let dragged = null;
    container.querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("dragstart", function (e) {
        dragged = chip;
        chip.classList.add("dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", chip.dataset.id);
        }
      });
      chip.addEventListener("dragend", function () {
        if (dragged) dragged.classList.remove("dragging");
        dragged = null;
      });
      // Botón táctil
      chip.querySelector(".chip-menu").addEventListener("click", function (e) {
        e.stopPropagation();
        const txt = chip.querySelector("span").textContent;
        const choices = ["Sin clasificar"].concat(categories);
        openModal(txt, choices, function (cat) {
          const target = container.querySelector('[data-cat="' + (cat === "Sin clasificar" ? "__pool__" : cssEscape(cat)) + '"]');
          if (target) target.appendChild(chip);
        });
      });
    });

    container.querySelectorAll(".classify-pool, .classify-col").forEach(function (col) {
      col.addEventListener("dragover", function (e) {
        e.preventDefault();
        col.classList.add("drop-hover");
      });
      col.addEventListener("dragleave", function () {
        col.classList.remove("drop-hover");
      });
      col.addEventListener("drop", function (e) {
        e.preventDefault();
        col.classList.remove("drop-hover");
        if (dragged) col.appendChild(dragged);
      });
    });

    document.getElementById("check-btn").addEventListener("click", function () {
      let aciertos = 0;
      const failures = [];
      items.forEach(function (it) {
        const chip = container.querySelector('.chip[data-id="' + cssEscape(it.id) + '"]');
        const cat = chip ? (chip.parentElement.dataset.cat || "__pool__") : "__pool__";
        const ok = cat === it.correctCat;
        if (ok) {
          aciertos++;
          chip.style.background = "var(--success-bg)";
          chip.style.borderColor = "var(--success)";
        } else {
          chip.style.background = "var(--error-bg)";
          chip.style.borderColor = "var(--error)";
          failures.push({
            label: it.text,
            question: 'Categoría correcta',
            correct: it.correctCat,
            feedback: it.feedback
          });
        }
        chip.setAttribute("draggable", "false");
        const btn = chip.querySelector(".chip-menu");
        if (btn) btn.style.display = "none";
      });

      document.getElementById("check-btn").disabled = true;
      document.getElementById("check-btn").textContent = "Comprobado";

      renderResult({
        container: "result-area",
        score: aciertos,
        max: items.length,
        scaleTo: opts.scaleTo,
        failures: failures
      });
    });
  }

  function cssEscape(s) {
    if (window.CSS && window.CSS.escape) return CSS.escape(s);
    return String(s).replace(/["\\]/g, "\\$&");
  }

  // Exponer API
  global.MateriaQuiz = {
    shuffle: shuffle,
    normalizeNumeric: normalizeNumeric,
    numericEqual: numericEqual,
    renderResult: renderResult,
    buildMultiple: buildMultiple,
    buildNumeric: buildNumeric,
    buildClassify: buildClassify,
    openModal: openModal,
    closeModal: closeModal,
    escapeHtml: escapeHtml,
    cssEscape: cssEscape
  };
})(window);
