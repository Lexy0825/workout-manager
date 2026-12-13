(() => {
  "use strict";

  const STORE = "scheddy.cards.v1";

  // Varianti tonali neutre: l'accento atletico resta sempre giallo.
  const PALETTES = [
    {
      id: "cremisi",
      tone: "dark",
      c1: "#1F2022",
      c2: "#121315",
      fg: "#E3E2E4",
      soft: "#A1A1AA",
      accent: "#E5A910",
      wash: "rgba(0, 0, 0, 0.24)",
      washHover: "rgba(0, 0, 0, 0.34)",
    },
    {
      id: "corallo",
      tone: "dark",
      c1: "#292A2C",
      c2: "#1B1C1E",
      fg: "#E3E2E4",
      soft: "#A1A1AA",
      accent: "#E5A910",
      wash: "rgba(0, 0, 0, 0.18)",
      washHover: "rgba(0, 0, 0, 0.28)",
    },
    {
      id: "rubino",
      tone: "dark",
      c1: "#1B1C1E",
      c2: "#0D0E10",
      fg: "#E3E2E4",
      soft: "#A1A1AA",
      accent: "#E5A910",
      wash: "rgba(0, 0, 0, 0.24)",
      washHover: "rgba(0, 0, 0, 0.34)",
    },
    {
      id: "rosa",
      tone: "dark",
      c1: "#292A2C",
      c2: "#1F2022",
      fg: "#E3E2E4",
      soft: "#A1A1AA",
      accent: "#E5A910",
      wash: "rgba(0, 0, 0, 0.18)",
      washHover: "rgba(0, 0, 0, 0.28)",
    },
    {
      id: "vino",
      tone: "dark",
      c1: "#1F2022",
      c2: "#0D0E10",
      fg: "#E3E2E4",
      soft: "#A1A1AA",
      accent: "#E5A910",
      wash: "rgba(0, 0, 0, 0.24)",
      washHover: "rgba(0, 0, 0, 0.34)",
    },
    {
      id: "pesca",
      tone: "dark",
      c1: "#292A2C",
      c2: "#1B1C1E",
      fg: "#E3E2E4",
      soft: "#A1A1AA",
      accent: "#E5A910",
      wash: "rgba(0, 0, 0, 0.18)",
      washHover: "rgba(0, 0, 0, 0.28)",
    },
    {
      id: "scarlatto",
      tone: "dark",
      c1: "#1B1C1E",
      c2: "#121315",
      fg: "#E3E2E4",
      soft: "#A1A1AA",
      accent: "#E5A910",
      wash: "rgba(0, 0, 0, 0.24)",
      washHover: "rgba(0, 0, 0, 0.34)",
    },
    {
      id: "blush",
      tone: "dark",
      c1: "#292A2C",
      c2: "#1F2022",
      fg: "#E3E2E4",
      soft: "#A1A1AA",
      accent: "#E5A910",
      wash: "rgba(0, 0, 0, 0.18)",
      washHover: "rgba(0, 0, 0, 0.28)",
    },
  ];

  const DEFAULT_PALETTE = PALETTES[0];

  const view = document.getElementById("view");
  const sheet = document.getElementById("sheet");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const icons = {
    dumbbell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9.5v5M7.5 7.5v9M16.5 7.5v9M20 9.5v5M7.5 12h9"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>`,
    pencil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.54.84l10-6.5a1 1 0 0 0 0-1.68l-10-6.5A1 1 0 0 0 8 5.5Z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  };

  let cards = loadCards();
  let currentView = { type: "home" };
  let sheetState = null;
  let storageWarned = false;
  let activeTimer = null;

  init();

  function init() {
    view.addEventListener("click", handleViewClick);
    sheet.addEventListener("click", handleSheetClick);
    sheet.addEventListener("submit", handleSheetSubmit);
    sheet.addEventListener("close", () => {
      document.body.classList.remove("sheet-open");
      sheet.innerHTML = "";
      sheetState = null;
    });

    window.addEventListener("hashchange", route);
    route();
    registerServiceWorker();
  }

  function route() {
    if (sheet.open) sheet.close();

    const match = location.hash.match(/^#\/scheda\/(.+)$/);
    if (!match) {
      renderHome();
      return;
    }

    let id;
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      history.replaceState(null, "", "#/");
      renderHome();
      return;
    }

    const card = cards.find((item) => item.id === id);
    if (!card) {
      history.replaceState(null, "", "#/");
      renderHome();
      return;
    }

    renderDetail(card, true);
    window.scrollTo(0, 0);
  }

  function renderHome() {
    stopTimer();
    currentView = { type: "home" };

    const list = cards.length
      ? `<section class="cards" aria-label="Le tue schede">${cards
          .map(cardMarkup)
          .join("")}</section>`
      : `<section class="empty">
          <div class="empty-icon">${icons.dumbbell}</div>
          <h2>Nessuna scheda, per ora</h2>
          <p>Crea la tua prima scheda e aggiungi gli esercizi del tuo allenamento.</p>
        </section>`;

    view.innerHTML = `<div class="shell">
      <header class="brand">
        <div class="brand-mark">${icons.dumbbell}</div>
        <div class="brand-copy">
          <h1>Schede palestra</h1>
          <p>Allenati con criterio</p>
        </div>
        ${addButton("Nuova")}
      </header>
      ${list}
    </div>`;

    document.title = "Scheddy — Schede palestra";
  }

  function cardMarkup(card) {
    const total = card.exercises.length;
    const count =
      total === 0 ? "Nessun esercizio" : total === 1 ? "1 esercizio" : `${total} esercizi`;
    const id = escapeHtml(encodeURIComponent(card.id));
    const palette = paletteFor(card.color);

    return `<a class="card" href="#/scheda/${id}" style="${paletteStyle(palette)}">
      <div class="card-main">
        <h2>${escapeHtml(card.name)}</h2>
        <p>${count}</p>
      </div>
      <div class="card-when">
        <span>Ultima volta</span>
        <strong>${lastSeen(card.lastOpenedAt)}</strong>
      </div>
    </a>`;
  }

  function addButton(label) {
    return `<button type="button" class="add-btn" data-action="new-card">
      <span class="add-icon">${icons.plus}</span>
      ${label}
    </button>`;
  }

  function renderDetail(card, markOpened) {
    currentView = { type: "detail", id: card.id };
    const palette = paletteFor(card.color);

    if (
      activeTimer &&
      (activeTimer.cardId !== card.id ||
        !card.exercises.some((exercise) => exercise.id === activeTimer.exerciseId))
    ) {
      stopTimer();
    }

    if (markOpened) {
      card.lastOpenedAt = Date.now();
      saveCards();
    }

    const totalSets = card.exercises.reduce((sum, exercise) => sum + exercise.sets, 0);
    const summary = card.exercises.length
      ? `${card.exercises.length === 1 ? "1 esercizio" : `${card.exercises.length} esercizi`} · ${totalSets} serie`
      : "Scheda vuota";

    const exercises = card.exercises.length
      ? `<div class="exercise-list">${card.exercises
          .map((exercise) => exerciseMarkup(card, exercise))
          .join("")}</div>`
      : `<p class="empty-line">Ancora nessun esercizio.</p>`;

    view.innerHTML = `<div class="shell detail" style="${paletteStyle(palette)}">
      <a class="back" href="#/">${icons.arrowLeft}<span>Schede</span></a>
      <header class="card-head">
        <button type="button" class="head-edit" data-action="edit-card" data-card="${escapeHtml(
          card.id
        )}" aria-label="Modifica scheda">${icons.pencil}</button>
        <h1>${escapeHtml(card.name)}</h1>
        <p>${escapeHtml(summary)}</p>
      </header>
      ${exercises}
      <button type="button" class="add-ex" data-action="new-exercise" data-card="${escapeHtml(
        card.id
      )}">
        <span class="add-icon">${icons.plus}</span>
        Aggiungi esercizio
      </button>
    </div>`;

    if (activeTimer) syncTimerView();

    document.title = `${card.name} — Scheddy`;
  }

  function exerciseMarkup(card, exercise) {
    const reps = /^\d+(?:\s*[-–/]\s*\d+)?$/.test(exercise.reps)
      ? `${exercise.reps} rip`
      : exercise.reps;
    const parts = [`${exercise.sets} serie`, reps];
    if (exercise.rest) parts.push(`rec. ${formatRest(exercise.rest)}`);

    return `<div class="exercise">
      <button type="button" class="ex-open" data-action="edit-exercise"
        data-card="${escapeHtml(card.id)}" data-exercise="${escapeHtml(exercise.id)}">
        <span class="ex-text">
          <span class="ex-name">${escapeHtml(exercise.name)}</span>
          <span class="ex-meta">${escapeHtml(parts.join(" · "))}</span>
        </span>
        <span class="ex-pencil" aria-hidden="true">${icons.pencil}</span>
        <span class="sr-only">Modifica esercizio</span>
      </button>
      ${timerMarkup(card, exercise)}
    </div>`;
  }

  function timerMarkup(card, exercise) {
    const seconds = Number(exercise.rest) || 0;
    if (seconds <= 0) return "";

    return `<button type="button" class="timer" data-action="timer"
      data-card="${escapeHtml(card.id)}" data-exercise="${escapeHtml(exercise.id)}"
      data-seconds="${seconds}" aria-label="Avvia recupero di ${formatClock(seconds)}">
      <svg class="timer-ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle class="timer-track" cx="24" cy="24" r="21" pathLength="100"></circle>
        <circle class="timer-progress" cx="24" cy="24" r="21" pathLength="100"
          stroke-dasharray="100" stroke-dashoffset="100"></circle>
      </svg>
      <span class="timer-center">
        <span class="timer-play" aria-hidden="true">${icons.play}</span>
        <span class="timer-label"></span>
      </span>
    </button>`;
  }

  function handleViewClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const card = target.dataset.card
      ? cards.find((item) => item.id === target.dataset.card)
      : null;

    switch (target.dataset.action) {
      case "new-card":
        openCardSheet(null);
        break;
      case "edit-card":
        if (card) openCardSheet(card);
        break;
      case "new-exercise":
        if (card) openExerciseSheet(card, null);
        break;
      case "timer": {
        if (!card) break;
        const exercise = card.exercises.find((item) => item.id === target.dataset.exercise);
        if (exercise) handleTimerClick(card, exercise, target);
        break;
      }
      case "edit-exercise": {
        if (!card) break;
        const exercise = card.exercises.find((item) => item.id === target.dataset.exercise);
        if (exercise) openExerciseSheet(card, exercise);
        break;
      }
    }
  }

  function handleTimerClick(card, exercise, button) {
    if (activeTimer && activeTimer.exerciseId === exercise.id && !activeTimer.done) {
      stopTimer();
      return;
    }

    startTimer(card, exercise, button);
  }

  function startTimer(card, exercise, button) {
    stopTimer();

    const seconds = clampInt(exercise.rest, 1, 900, 60);
    activeTimer = {
      cardId: card.id,
      exerciseId: exercise.id,
      duration: seconds * 1000,
      endsAt: Date.now() + seconds * 1000,
      done: false,
      interval: null,
    };

    paintRunningTimer(button, activeTimer.duration);
    activeTimer.interval = setInterval(tickTimer, 200);
  }

  function tickTimer() {
    if (!activeTimer || activeTimer.done) return;

    const remaining = activeTimer.endsAt - Date.now();
    if (remaining <= 0) {
      finishTimer();
      return;
    }

    const button = findTimerButton(activeTimer.exerciseId);
    if (button) paintRunningTimer(button, remaining);
  }

  function finishTimer() {
    if (!activeTimer) return;

    if (activeTimer.interval) clearInterval(activeTimer.interval);
    activeTimer.interval = null;
    activeTimer.done = true;

    const button = findTimerButton(activeTimer.exerciseId);
    if (button) paintFinishedTimer(button);

    if (typeof navigator.vibrate === "function") navigator.vibrate(140);
  }

  function stopTimer() {
    if (activeTimer && activeTimer.interval) clearInterval(activeTimer.interval);
    activeTimer = null;
    view.querySelectorAll(".timer").forEach(resetTimerButton);
  }

  function syncTimerView() {
    if (!activeTimer) return;

    const button = findTimerButton(activeTimer.exerciseId);
    if (!button) {
      stopTimer();
      return;
    }

    if (activeTimer.done) {
      paintFinishedTimer(button);
      return;
    }

    const remaining = activeTimer.endsAt - Date.now();
    if (remaining <= 0) {
      finishTimer();
      return;
    }

    paintRunningTimer(button, remaining);
  }

  function paintRunningTimer(button, remaining) {
    if (!activeTimer) return;

    const left = Math.max(0, Math.min(activeTimer.duration, remaining));
    const progress = button.querySelector(".timer-progress");
    const label = button.querySelector(".timer-label");

    button.classList.remove("is-done");
    button.classList.add("is-running");
    label.textContent = formatClock(Math.ceil(left / 1000));
    progress.style.strokeDashoffset = String(100 * (1 - left / activeTimer.duration));
    button.setAttribute("aria-label", "Interrompi recupero");
  }

  function paintFinishedTimer(button) {
    button.classList.remove("is-running");
    button.classList.add("is-done");
    button.querySelector(".timer-label").textContent = "0:00";
    button.querySelector(".timer-progress").style.strokeDashoffset = "100";
    button.setAttribute("aria-label", "Recupero terminato. Tocca per riavviare");
  }

  function resetTimerButton(button) {
    button.classList.remove("is-running", "is-done");
    button.querySelector(".timer-label").textContent = "";
    button.querySelector(".timer-progress").style.strokeDashoffset = "100";
    button.setAttribute(
      "aria-label",
      `Avvia recupero di ${formatClock(Number(button.dataset.seconds) || 0)}`
    );
  }

  function findTimerButton(exerciseId) {
    return (
      [...view.querySelectorAll(".timer")].find(
        (button) => button.dataset.exercise === exerciseId
      ) || null
    );
  }

  function openCardSheet(card) {
    sheetState = { mode: card ? "card-edit" : "card-new", cardId: card ? card.id : null };
    sheet.style.setProperty("--c", card ? paletteFor(card.color).accent : DEFAULT_PALETTE.accent);

    sheet.innerHTML = `<div class="sheet-panel">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <h2 id="sheet-title">${card ? "Modifica scheda" : "Nuova scheda"}</h2>
        <button type="button" class="sheet-close" data-close aria-label="Chiudi">${icons.close}</button>
      </div>
      <form class="sheet-form">
        <label class="field">
          <span class="field-label">Nome</span>
          <input type="text" name="name" value="${card ? escapeHtml(card.name) : ""}"
            placeholder="Es. Spinta A" maxlength="40" required autocomplete="off"
            autocapitalize="sentences">
        </label>
        <div class="sheet-actions">
          ${
            card
              ? `<button type="button" class="btn-danger" data-delete>Elimina scheda</button>`
              : ""
          }
          <button type="submit" class="btn-primary">${card ? "Salva" : "Crea scheda"}</button>
        </div>
      </form>
    </div>`;

    openSheet();
  }

  function openExerciseSheet(card, exercise) {
    sheetState = {
      mode: exercise ? "exercise-edit" : "exercise-new",
      cardId: card.id,
      exerciseId: exercise ? exercise.id : null,
    };
    sheet.style.setProperty("--c", paletteFor(card.color).accent);

    sheet.innerHTML = `<div class="sheet-panel">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <div class="sheet-heading">
          <h2 id="sheet-title">${exercise ? "Modifica esercizio" : "Nuovo esercizio"}</h2>
          <p class="sheet-context"><span class="context-dot"></span>${escapeHtml(card.name)}</p>
        </div>
        <button type="button" class="sheet-close" data-close aria-label="Chiudi">${icons.close}</button>
      </div>
      <form class="sheet-form">
        <label class="field">
          <span class="field-label">Esercizio</span>
          <input type="text" name="name" value="${exercise ? escapeHtml(exercise.name) : ""}"
            placeholder="Es. Panca piana" maxlength="60" required autocomplete="off"
            autocapitalize="sentences">
        </label>
        <div class="field-row">
          <label class="field">
            <span class="field-label">Serie</span>
            <input type="number" name="sets" inputmode="numeric" min="1" max="30" step="1"
              value="${exercise ? exercise.sets : 3}" required>
          </label>
          <label class="field">
            <span class="field-label">Ripetizioni</span>
            <input type="text" name="reps" value="${exercise ? escapeHtml(exercise.reps) : ""}"
              placeholder="8 oppure ced." maxlength="12" required autocomplete="off">
          </label>
        </div>
        <label class="field">
          <span class="field-label">Recupero</span>
          <span class="unit-input">
            <input type="number" name="rest" inputmode="numeric" min="0" max="900" step="5"
              value="${exercise ? exercise.rest : 90}">
            <span class="unit">sec</span>
          </span>
        </label>
        <div class="sheet-actions">
          ${
            exercise
              ? `<button type="button" class="btn-danger" data-delete>Elimina esercizio</button>`
              : ""
          }
          <button type="submit" class="btn-primary">${exercise ? "Salva" : "Aggiungi"}</button>
        </div>
      </form>
    </div>`;

    openSheet();
  }

  function openSheet() {
    document.body.classList.add("sheet-open");
    sheet.showModal();

    requestAnimationFrame(() => {
      const input = sheet.querySelector('input[name="name"]');
      if (!input) return;
      input.focus({ preventScroll: true });
      const end = input.value.length;
      if (typeof input.setSelectionRange === "function") input.setSelectionRange(end, end);
    });
  }

  function handleSheetClick(event) {
    if (event.target === sheet) {
      sheet.close();
      return;
    }

    if (event.target.closest("[data-close]")) {
      sheet.close();
      return;
    }

    if (!event.target.closest("[data-delete]") || !sheetState) return;

    if (sheetState.mode === "card-edit") {
      deleteCurrentCard();
    } else if (sheetState.mode === "exercise-edit") {
      deleteCurrentExercise();
    }
  }

  function handleSheetSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !sheetState) return;
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const name = String(data.get("name") || "")
      .trim()
      .replace(/\s+/g, " ");

    if (!name) {
      const input = form.querySelector('input[name="name"]');
      if (input) {
        input.value = "";
        input.focus();
      }
      return;
    }

    if (sheetState.mode === "card-new") {
      cards.unshift({
        id: uid(),
        name,
        color: pickPalette().id,
        createdAt: Date.now(),
        lastOpenedAt: null,
        exercises: [],
      });
      saveCards();
      sheet.close();
      renderHome();
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
      return;
    }

    if (sheetState.mode === "card-edit") {
      const card = cards.find((item) => item.id === sheetState.cardId);
      if (!card) return;
      card.name = name;
      saveCards();
      sheet.close();
      if (currentView.type === "detail" && currentView.id === card.id) {
        renderDetail(card, false);
      } else {
        renderHome();
      }
      return;
    }

    const card = cards.find((item) => item.id === sheetState.cardId);
    if (!card) return;

    const sets = clampInt(data.get("sets"), 1, 30, 3);
    const restValue = String(data.get("rest") || "").trim();
    const rest = restValue === "" ? 0 : clampInt(restValue, 0, 900, 90);
    const reps = String(data.get("reps") || "").trim().slice(0, 12) || "8";

    if (sheetState.mode === "exercise-new") {
      const exercise = { id: uid(), name, sets, reps, rest };
      card.exercises.push(exercise);
      saveCards();
      sheet.close();
      renderDetail(card, false);
      requestAnimationFrame(() => {
        const node = [...view.querySelectorAll(".exercise")].find(
          (item) => item.dataset.exercise === exercise.id
        );
        if (node) node.scrollIntoView({ block: "nearest" });
      });
      return;
    }

    if (sheetState.mode === "exercise-edit") {
      const exercise = card.exercises.find((item) => item.id === sheetState.exerciseId);
      if (!exercise) return;
      exercise.name = name;
      exercise.sets = sets;
      exercise.reps = reps;
      exercise.rest = rest;
      saveCards();
      sheet.close();
      renderDetail(card, false);
    }
  }

  function deleteCurrentCard() {
    const card = cards.find((item) => item.id === sheetState.cardId);
    if (!card) return;
    if (!window.confirm(`Eliminare la scheda “${card.name}” e tutti i suoi esercizi?`)) return;

    cards = cards.filter((item) => item.id !== card.id);
    saveCards();
    sheet.close();
    history.replaceState(null, "", "#/");
    renderHome();
    window.scrollTo(0, 0);
  }

  function deleteCurrentExercise() {
    const card = cards.find((item) => item.id === sheetState.cardId);
    if (!card) return;
    const exercise = card.exercises.find((item) => item.id === sheetState.exerciseId);
    if (!exercise) return;
    if (!window.confirm(`Eliminare “${exercise.name}”?`)) return;

    card.exercises = card.exercises.filter((item) => item.id !== exercise.id);
    saveCards();
    sheet.close();
    renderDetail(card, false);
  }

  function loadCards() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORE) || "[]");
      if (!Array.isArray(stored)) return [];

      return stored
        .filter((card) => card && typeof card.id === "string" && typeof card.name === "string")
        .map((card) => ({
          id: card.id,
          name: String(card.name).slice(0, 60),
          color:
            typeof card.color === "string" && card.color.trim()
              ? card.color.trim().slice(0, 40)
              : DEFAULT_PALETTE.id,
          createdAt: Number(card.createdAt) || Date.now(),
          lastOpenedAt: Number(card.lastOpenedAt) || null,
          exercises: Array.isArray(card.exercises)
            ? card.exercises
                .filter((exercise) => exercise && typeof exercise.name === "string")
                .map((exercise) => ({
                  id: typeof exercise.id === "string" ? exercise.id : uid(),
                  name: String(exercise.name).slice(0, 80),
                  sets: clampInt(exercise.sets, 1, 30, 3),
                  reps: String(exercise.reps || "8").slice(0, 16),
                  rest: clampInt(exercise.rest, 0, 900, 90),
                }))
            : [],
        }));
    } catch {
      return [];
    }
  }

  function saveCards() {
    try {
      localStorage.setItem(STORE, JSON.stringify(cards));
    } catch (error) {
      console.error("Salvataggio non riuscito", error);
      if (!storageWarned) {
        storageWarned = true;
        window.alert("Non riesco a salvare i dati su questo dispositivo.");
      }
    }
  }

  function paletteFor(value) {
    const key = String(value || "");
    const direct = PALETTES.find(
      (palette) => palette.id === key || palette.c1 === key || palette.c2 === key
    );
    if (direct) return direct;

    const index = key
      ? [...key].reduce((total, character) => total + character.charCodeAt(0), 0) %
        PALETTES.length
      : 0;
    return PALETTES[index];
  }

  function paletteStyle(palette) {
    return [
      `--c1:${palette.c1}`,
      `--c2:${palette.c2}`,
      `--fg:${palette.fg}`,
      `--soft:${palette.soft}`,
      `--accent:${palette.accent}`,
      `--wash:${palette.wash}`,
      `--wash-hover:${palette.washHover}`,
    ].join(";");
  }

  function pickPalette() {
    const used = new Set(cards.map((card) => paletteFor(card.color).id));
    let pool = PALETTES.filter((palette) => !used.has(palette.id));
    if (!pool.length) pool = PALETTES.slice();

    const last = cards.length ? paletteFor(cards[0].color) : null;
    if (last) {
      const differentTone = pool.filter((palette) => palette.tone !== last.tone);
      if (differentTone.length) pool = differentTone;
    }

    return pool[Math.floor(Math.random() * pool.length)];
  }

  function lastSeen(timestamp) {
    if (!timestamp) return "Mai";

    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return "Mai";

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const day = new Date(timestamp);
    day.setHours(0, 0, 0, 0);
    const diff = Math.round((today - day) / 86400000);

    if (diff <= 0) return "oggi";
    if (diff === 1) return "ieri";
    if (diff < 7) return `${diff} giorni fa`;
    return date.toLocaleDateString("it-IT", { day: "numeric", month: "short" });
  }

  function formatRest(seconds) {
    if (seconds < 60) return `${seconds}″`;
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return `${minutes}:${String(rest).padStart(2, "0")}`;
  }

  function formatClock(seconds) {
    const safe = Math.max(0, Math.ceil(seconds));
    return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
  }

  function clampInt(value, min, max, fallback) {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  }

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function escapeHtml(value) {
    return String(value).replace(
      /[&<>"']/g,
      (character) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]
    );
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((error) => {
        console.warn("Service worker non registrato", error);
      });
    });
  }
})();
