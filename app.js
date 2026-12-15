(() => {
  "use strict";

  const CARD_STORE = "scheddy.cards.v1";
  const BACKUP_STORE = "scheddy.backup.v1";
  const THEME_STORE = "scheddy.theme.v1";
  const DONE_STORE = "scheddy.done.v1";
  const LINK_MARK = "#d=";

  // Colore principale dell'app. L'indice scelto resta in localStorage.
  const THEMES = [
    {
      id: "giallo",
      name: "Giallo",
      primary: "#E5A910",
      strong: "#C98F06",
      tint: "#251E0B",
      on: "#121315",
    },
    {
      id: "corallo",
      name: "Corallo",
      primary: "#FF6B4A",
      strong: "#E2542F",
      tint: "#2A1815",
      on: "#121315",
    },
    {
      id: "verde",
      name: "Verde",
      primary: "#4ADE80",
      strong: "#22C55E",
      tint: "#10241A",
      on: "#0B1A10",
    },
    {
      id: "azzurro",
      name: "Azzurro",
      primary: "#4CC2FF",
      strong: "#1F9FE0",
      tint: "#0F2230",
      on: "#0A1620",
    },
    {
      id: "viola",
      name: "Viola",
      primary: "#A78BFA",
      strong: "#8B5CF6",
      tint: "#1D1A2E",
      on: "#12111A",
    },
  ];

  const view = document.getElementById("view");
  const sheet = document.getElementById("sheet");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const icons = {
    dumbbell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9.5v5M7.5 7.5v9M16.5 7.5v9M20 9.5v5M7.5 12h9"/></svg>`,
    run: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 3.5 6 14h5l-1 6.5L18 10h-5l1-6.5Z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6.5 9.5 17 4 11.5"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>`,
    pencil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.54.84l10-6.5a1 1 0 0 0 0-1.68l-10-6.5A1 1 0 0 0 8 5.5Z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.7-6.4"/><path d="M21 4.5V10h-5.5"/></svg>`,
    share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7.5 11l4.5 4.5 4.5-4.5"/><path d="M5 20h14"/></svg>`,
  };

  let cards = [];
  let themeIndex = 0;
  let doneCounts = {};
  let currentView = { type: "home" };
  let sheetState = null;
  let storageWarned = false;
  let activeTimer = null;
  let installPrompt = null;

  init();

  function init() {
    cards = loadCards();
    themeIndex = loadTheme();
    doneCounts = loadDone();
    applyTheme();

    view.addEventListener("click", handleViewClick);
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      installPrompt = event;
      if (currentView.type === "home") renderHome();
    });
    window.addEventListener("appinstalled", () => {
      installPrompt = null;
      if (currentView.type === "home") renderHome();
    });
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

  /* ---------- Tema ---------- */

  function loadTheme() {
    const raw = Number.parseInt(localStorage.getItem(THEME_STORE) || "0", 10);
    if (!Number.isFinite(raw) || raw < 0) return 0;
    return raw % THEMES.length;
  }

  function applyTheme() {
    const theme = THEMES[themeIndex];
    const root = document.documentElement.style;
    root.setProperty("--primary", theme.primary);
    root.setProperty("--primary-strong", theme.strong);
    root.setProperty("--primary-tint", theme.tint);
    root.setProperty("--on-primary", theme.on);

    const button = view.querySelector(".brand-mark");
    if (button) button.setAttribute("aria-label", `Colore ${theme.name}. Tocca per cambiarlo`);
  }

  function cycleTheme() {
    themeIndex = (themeIndex + 1) % THEMES.length;
    try {
      localStorage.setItem(THEME_STORE, String(themeIndex));
    } catch (error) {
      console.warn("Colore non salvato", error);
    }
    applyTheme();
  }

  /* ---------- Rotte ---------- */

  function route() {
    if (sheet.open) sheet.close();

    if (location.hash.startsWith(LINK_MARK)) {
      importFromLink(location.hash.slice(LINK_MARK.length));
      return;
    }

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

  /* ---------- Home ---------- */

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
        <button type="button" class="brand-mark" data-action="theme">${icons.dumbbell}</button>
        <div class="brand-copy">
          <h1>Schede palestra</h1>
          <p>Allenati con criterio</p>
        </div>
        ${addButton("Nuova")}
      </header>
      ${installMarkup()}
      ${list}
      ${backupMarkup()}
    </div>`;

    applyTheme();
    document.title = "Scheddy — Schede palestra";
  }

  function isStandalone() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    );
  }

  /* Il tasto compare solo quando il browser dice che l'app si può installare.
     Nella app installata l'evento non arriva, quindi il tasto sparisce da solo. */
  function installMarkup() {
    if (!installPrompt || isStandalone()) return "";

    return `<button type="button" class="install-btn" data-action="install">
      <span class="install-icon">${icons.download}</span>
      <span class="install-copy">
        <strong>Installa Scheddy</strong>
        <span>Mettila tra le app del telefono</span>
      </span>
    </button>`;
  }

  async function installApp() {
    if (!installPrompt || isStandalone()) return;

    const prompt = installPrompt;
    installPrompt = null;
    try {
      prompt.prompt();
      await prompt.userChoice;
    } catch {
      /* il browser ha rifiutato il riquadro: nessun problema */
    }
    if (currentView.type === "home") renderHome();
  }

  function cardMarkup(card) {
    const total = card.exercises.length;
    const count =
      total === 0 ? "Nessun esercizio" : total === 1 ? "1 esercizio" : `${total} esercizi`;
    const id = escapeHtml(encodeURIComponent(card.id));

    return `<a class="card" href="#/scheda/${id}">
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

  function backupMarkup() {
    const saved = loadBackup();
    const when = saved ? formatMoment(saved.savedAt) : "ancora nessuno";

    return `<footer class="backup">
      <div class="backup-copy">
        <p class="backup-title">Salvataggio automatico</p>
        <p class="backup-when">Ultimo: ${escapeHtml(when)}</p>
      </div>
      <div class="backup-tools">
        <button type="button" class="backup-refresh" data-action="share"
          aria-label="Condividi le schede con un link" ${cards.length ? "" : "disabled"}>${icons.share}</button>
        <button type="button" class="backup-refresh" data-action="restore"
          aria-label="Ricarica le schede dal salvataggio automatico">${icons.refresh}</button>
      </div>
    </footer>`;
  }

  /* ---------- Dettaglio ---------- */

  function renderDetail(card, markOpened) {
    currentView = { type: "detail", id: card.id };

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

    const totalSets = card.exercises.reduce((sum, exercise) => sum + setsOf(exercise), 0);
    const summary = card.exercises.length
      ? `${card.exercises.length === 1 ? "1 esercizio" : `${card.exercises.length} esercizi`} · ${totalSets} serie`
      : "Scheda vuota";

    const exercises = card.exercises.length
      ? `<div class="exercise-list">${card.exercises
          .map((exercise) => exerciseMarkup(card, exercise))
          .join("")}</div>`
      : `<p class="empty-line">Ancora nessun esercizio.</p>`;

    view.innerHTML = `<div class="shell detail">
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
    const isRun = exercise.type === "run";
    const total = setsOf(exercise);
    const done = doneFor(exercise);
    const parts = isRun ? runParts(exercise) : strengthParts(exercise);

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
      <span class="ex-side">
        ${timerMarkup(card, exercise)}
        <button type="button" class="ex-done" data-action="done"
          data-card="${escapeHtml(card.id)}" data-exercise="${escapeHtml(exercise.id)}"
          data-total="${total}" data-done="${done}"
          data-state="${doneState(done, total)}">${doneMarkup(done, total)}</button>
      </span>
    </div>`;
  }

  function setsOf(exercise) {
    return exercise.type === "run" ? 1 : exercise.sets;
  }

  function strengthParts(exercise) {
    const reps = /^\d+(?:\s*[-–/]\s*\d+)?$/.test(exercise.reps)
      ? `${exercise.reps} rip`
      : exercise.reps;
    const parts = [`${exercise.sets} serie`, reps];
    if (exercise.rest) parts.push(`rec. ${formatRest(exercise.rest)}`);
    return parts;
  }

  function runParts(exercise) {
    const parts = [`${formatDistance(exercise.distance)} km`];
    if (exercise.maxTime) parts.push(`max ${exercise.maxTime} min`);
    return parts;
  }

  function doneFor(exercise) {
    const total = setsOf(exercise);
    const value = Number(doneCounts[exercise.id]) || 0;
    return Math.min(Math.max(0, value), total);
  }

  function doneState(done, total) {
    if (total <= 0 || done <= 0) return "empty";
    return done >= total ? "full" : "partial";
  }

  function doneMarkup(done, total) {
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    return `<span class="ex-done-text">Fatto ${done}/${total}</span>
      <span class="ex-done-bar" aria-hidden="true"><i style="width:${percent}%"></i></span>`;
  }

  function bumpDone(button) {
    const exerciseId = button.dataset.exercise;
    const total = Number(button.dataset.total) || 1;
    const current = Number(button.dataset.done) || 0;
    const next = current >= total ? 0 : current + 1;

    if (next > 0) doneCounts[exerciseId] = next;
    else delete doneCounts[exerciseId];
    saveDone();

    button.dataset.done = String(next);
    button.dataset.state = doneState(next, total);
    button.innerHTML = doneMarkup(next, total);
    button.setAttribute(
      "aria-label",
      `Serie fatte: ${next} di ${total}. Tocca per aggiornare`
    );
  }

  function timerMarkup(card, exercise) {
    const seconds = exercise.type === "run" ? exercise.maxTime * 60 : Number(exercise.rest) || 0;
    if (!seconds || seconds <= 0) return "";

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

  /* ---------- Click ---------- */

  function handleViewClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const card = target.dataset.card
      ? cards.find((item) => item.id === target.dataset.card)
      : null;

    switch (target.dataset.action) {
      case "theme":
        cycleTheme();
        break;
      case "new-card":
        openCardSheet(null);
        break;
      case "edit-card":
        if (card) openCardSheet(card);
        break;
      case "new-exercise":
        if (card) openExerciseSheet(card, null);
        break;
      case "done":
        bumpDone(target);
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
      case "restore":
        restoreBackup(target);
        break;
      case "share":
        shareCards();
        break;
      case "install":
        installApp();
        break;
      case "copy-link": {
        const field = sheet.querySelector("[data-link-text]");
        if (field) copyLink(field);
        break;
      }
    }
  }

  /* ---------- Timer ---------- */

  function handleTimerClick(card, exercise, button) {
    if (activeTimer && activeTimer.exerciseId === exercise.id && !activeTimer.done) {
      stopTimer();
      return;
    }

    startTimer(card, exercise, button);
  }

  function startTimer(card, exercise, button) {
    stopTimer();

    const seconds = Number(button.dataset.seconds) || 60;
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

  /* ---------- Fogli ---------- */

  function openCardSheet(card) {
    sheetState = { mode: card ? "card-edit" : "card-new", cardId: card ? card.id : null };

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
    const kind = exercise && exercise.type === "run" ? "run" : "strength";

    sheetState = {
      mode: exercise ? "exercise-edit" : "exercise-new",
      cardId: card.id,
      exerciseId: exercise ? exercise.id : null,
      kind,
    };

    const distance = exercise && exercise.type === "run" ? String(exercise.distance) : "";
    const maxTime = exercise && exercise.type === "run" && exercise.maxTime ? String(exercise.maxTime) : "";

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
        <div class="type-switch" role="group" aria-label="Tipo di esercizio">
          <button type="button" class="type-opt" data-kind="strength">
            ${icons.dumbbell}<span>Pesi</span><span class="type-check">${icons.check}</span>
          </button>
          <button type="button" class="type-opt" data-kind="run">
            ${icons.run}<span>Corsa</span><span class="type-check">${icons.check}</span>
          </button>
        </div>
        <label class="field">
          <span class="field-label">Nome</span>
          <input type="text" name="name" value="${exercise ? escapeHtml(exercise.name) : ""}"
            placeholder="Es. Panca piana" maxlength="60" required autocomplete="off"
            autocapitalize="sentences">
        </label>
        <div class="fields-strength" data-fields="strength">
          <div class="field-row">
            <label class="field">
              <span class="field-label">Serie</span>
              <input type="number" name="sets" inputmode="numeric" min="1" max="30" step="1"
                value="${exercise && kind === "strength" ? exercise.sets : 3}" required>
            </label>
            <label class="field">
              <span class="field-label">Ripetizioni</span>
              <input type="text" name="reps" value="${
                exercise && kind === "strength" ? escapeHtml(exercise.reps) : ""
              }" placeholder="8 oppure ced." maxlength="12" autocomplete="off">
            </label>
          </div>
          <label class="field">
            <span class="field-label">Recupero</span>
            <span class="unit-input">
              <input type="number" name="rest" inputmode="numeric" min="0" max="900" step="5"
                value="${exercise && kind === "strength" ? exercise.rest : 90}">
              <span class="unit">sec</span>
            </span>
          </label>
        </div>
        <div class="fields-run" data-fields="run">
          <label class="field">
            <span class="field-label">Distanza</span>
            <span class="unit-input">
              <input type="number" name="distance" inputmode="decimal" min="0.1" max="200" step="0.1"
                value="${distance}" placeholder="5">
              <span class="unit">km</span>
            </span>
          </label>
          <label class="field">
            <span class="field-label">Tempo massimo <span class="field-optional">facoltativo</span></span>
            <span class="unit-input">
              <input type="number" name="maxTime" inputmode="numeric" min="1" max="600" step="1"
                value="${maxTime}" placeholder="—">
              <span class="unit">min</span>
            </span>
          </label>
        </div>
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

    syncKindFields(kind);
    openSheet();
  }

  function syncKindFields(kind) {
    if (!sheetState) return;
    sheetState.kind = kind;

    sheet.querySelectorAll("[data-kind]").forEach((button) => {
      const on = button.dataset.kind === kind;
      button.classList.toggle("is-on", on);
      button.setAttribute("aria-pressed", String(on));
    });

    sheet.querySelectorAll("[data-fields]").forEach((group) => {
      group.hidden = group.dataset.fields !== kind;
    });

    const distance = sheet.querySelector('input[name="distance"]');
    if (distance) distance.required = kind === "run";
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

    const kindButton = event.target.closest("[data-kind]");
    if (kindButton && sheetState) {
      if (kindButton.dataset.kind !== sheetState.kind) syncKindFields(kindButton.dataset.kind);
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

    const draft = sheetState.kind === "run"
      ? {
          type: "run",
          name,
          sets: 1,
          reps: "",
          rest: 0,
          distance: clampFloat(data.get("distance"), 0.1, 200, 5),
          maxTime: clampInt(data.get("maxTime"), 1, 600, 0) || 0,
        }
      : {
          type: "strength",
          name,
          sets: clampInt(data.get("sets"), 1, 30, 3),
          reps: String(data.get("reps") || "").trim().slice(0, 12) || "8",
          rest:
            String(data.get("rest") || "").trim() === ""
              ? 0
              : clampInt(data.get("rest"), 0, 900, 90),
        };

    if (sheetState.mode === "exercise-new") {
      const exercise = { id: uid(), ...draft };
      card.exercises.push(exercise);
      saveCards();
      sheet.close();
      renderDetail(card, false);
      requestAnimationFrame(() => {
        const node = [...view.querySelectorAll(".exercise")][card.exercises.length - 1];
        if (node) node.scrollIntoView({ block: "nearest" });
      });
      return;
    }

    if (sheetState.mode === "exercise-edit") {
      const exercise = card.exercises.find((item) => item.id === sheetState.exerciseId);
      if (!exercise) return;
      Object.assign(exercise, draft);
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

  /* ---------- Salvataggio automatico ---------- */

  // Ogni modifica lascia una copia delle schede nella sua parte di storage.
  function saveBackup() {
    try {
      localStorage.setItem(BACKUP_STORE, JSON.stringify({ savedAt: Date.now(), cards }));
    } catch (error) {
      console.warn("Copia automatica non salvata", error);
    }
  }

  function loadBackup() {
    try {
      const raw = JSON.parse(localStorage.getItem(BACKUP_STORE) || "null");
      if (!raw || !Array.isArray(raw.cards)) return null;
      const list = normalizeCards(raw.cards);
      if (!list.length) return null;
      return { savedAt: Number(raw.savedAt) || null, cards: list };
    } catch {
      return null;
    }
  }

  function restoreBackup(button) {
    const saved = loadBackup();
    if (!saved) {
      window.alert("Nessuna copia salvata su questo telefono.");
      return;
    }

    const count = saved.cards.length === 1 ? "1 scheda" : `${saved.cards.length} schede`;
    const when = formatMoment(saved.savedAt);

    if (cards.length && !window.confirm(`Rimetto ${count} salvate ${when}. Le schede attuali vengono sostituite.`)) {
      return;
    }

    cards = saved.cards;
    saveCards();

    if (button) {
      button.classList.remove("is-spinning");
      void button.offsetWidth;
      button.classList.add("is-spinning");
    }

    history.replaceState(null, "", "#/");
    renderHome();
    window.scrollTo(0, 0);
  }

  /* ---------- Link con le schede ---------- */

  function compactCard(card) {
    return [
      card.name,
      card.lastOpenedAt || 0,
      card.exercises.map((exercise) =>
        exercise.type === "run"
          ? [1, exercise.name, exercise.distance, exercise.maxTime || 0]
          : [0, exercise.name, exercise.sets, exercise.reps, exercise.rest]
      ),
    ];
  }

  function expandCard(raw) {
    const list = Array.isArray(raw) ? raw : [];
    const exercises = Array.isArray(list[2]) ? list[2] : [];

    return {
      id: uid(),
      name: String(list[0] || "Scheda").slice(0, 60),
      createdAt: Date.now(),
      lastOpenedAt: Number(list[1]) || null,
      exercises: exercises.map((item) => {
        const row = Array.isArray(item) ? item : [];
        const name = String(row[1] || "Esercizio").slice(0, 80);

        if (Number(row[0]) === 1) {
          return {
            id: uid(),
            type: "run",
            name,
            sets: 1,
            reps: "",
            rest: 0,
            distance: clampFloat(row[2], 0.1, 200, 5),
            maxTime: clampInt(row[3], 1, 600, 0) || 0,
          };
        }

        return {
          id: uid(),
          type: "strength",
          name,
          sets: clampInt(row[2], 1, 30, 3),
          reps: String(row[3] || "8").slice(0, 12),
          rest: clampInt(row[4], 0, 900, 90),
        };
      }),
    };
  }

  async function encodeCards(list) {
    const raw = new TextEncoder().encode(JSON.stringify(list.map(compactCard)));

    if (typeof CompressionStream === "function") {
      try {
        const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"));
        const packed = new Uint8Array(await new Response(stream).arrayBuffer());
        return `z${toBase64Url(packed)}`;
      } catch {
        /* senza compressione il link funziona lo stesso */
      }
    }

    return `p${toBase64Url(raw)}`;
  }

  async function decodeCards(text) {
    const mode = text.slice(0, 1);
    const body = text.slice(1);
    if (mode !== "z" && mode !== "p") throw new Error("formato");

    let bytes = fromBase64Url(body);
    if (mode === "z") {
      if (typeof DecompressionStream !== "function") throw new Error("formato");
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    }

    const list = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(list) || !list.length) throw new Error("vuoto");
    return list.map(expandCard);
  }

  function toBase64Url(bytes) {
    let binary = "";
    const chunk = 0x8000;
    for (let index = 0; index < bytes.length; index += chunk) {
      binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(text) {
    const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  }

  async function shareCards() {
    if (!cards.length) {
      window.alert("Non ci sono schede da condividere.");
      return;
    }

    const url = `${location.origin}${location.pathname}${LINK_MARK}${await encodeCards(cards)}`;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Scheddy — le mie schede", url });
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }

    openLinkSheet(url);
  }

  function openLinkSheet(url) {
    sheetState = { mode: "link" };

    sheet.innerHTML = `<div class="sheet-panel">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <div class="sheet-heading">
          <h2 id="sheet-title">Link delle schede</h2>
          <p class="sheet-context">Aprilo sull'altro telefono per avere le schede.</p>
        </div>
        <button type="button" class="sheet-close" data-close aria-label="Chiudi">${icons.close}</button>
      </div>
      <div class="sheet-form">
        <label class="field">
          <span class="field-label">Copia e incolla dove vuoi</span>
          <textarea class="link-field" data-link-text readonly rows="4">${escapeHtml(url)}</textarea>
        </label>
        <div class="sheet-actions">
          <button type="button" class="btn-primary" data-action="copy-link">Copia link</button>
        </div>
      </div>
    </div>`;

    openSheet();
  }

  async function copyLink(field) {
    field.focus();
    field.select();

    try {
      await navigator.clipboard.writeText(field.value);
    } catch {
      try {
        document.execCommand("copy");
      } catch {
        /* resta il testo selezionato da copiare a mano */
      }
    }

    const button = field.closest(".sheet-panel").querySelector("[data-action='copy-link']");
    if (button) {
      button.textContent = "Copiato";
      setTimeout(() => {
        button.textContent = "Copia link";
      }, 1600);
    }
  }

  async function importFromLink(raw) {
    let incoming;
    try {
      incoming = await decodeCards(raw);
    } catch {
      history.replaceState(null, "", "#/");
      renderHome();
      window.alert("Questo link è rovinato o troppo lungo. Chiedi di rimandarlo.");
      return;
    }

    history.replaceState(null, "", "#/");
    const count = incoming.length === 1 ? "1 scheda" : `${incoming.length} schede`;
    if (!window.confirm(`Aggiungere ${count} alle tue?`)) {
      renderHome();
      return;
    }

    cards = [...incoming, ...cards];
    saveCards();
    renderHome();
    window.scrollTo(0, 0);
  }

  /* ---------- Dati ---------- */

  function normalizeCards(raw) {
    return raw
      .filter((card) => card && typeof card.id === "string" && typeof card.name === "string")
      .map((card) => ({
        id: card.id,
        name: String(card.name).slice(0, 60),
        createdAt: Number(card.createdAt) || Date.now(),
        lastOpenedAt: Number(card.lastOpenedAt) || null,
        exercises: Array.isArray(card.exercises)
          ? card.exercises
              .filter((exercise) => exercise && typeof exercise.name === "string")
              .map((exercise) => normalizeExercise(exercise))
          : [],
      }));
  }

  function normalizeExercise(exercise) {
    const base = {
      id: typeof exercise.id === "string" ? exercise.id : uid(),
      name: String(exercise.name).slice(0, 80),
    };

    if (exercise.type === "run") {
      return {
        ...base,
        type: "run",
        sets: 1,
        reps: "",
        rest: 0,
        distance: clampFloat(exercise.distance, 0.1, 200, 5),
        maxTime: clampInt(exercise.maxTime, 1, 600, 0) || 0,
      };
    }

    return {
      ...base,
      type: "strength",
      sets: clampInt(exercise.sets, 1, 30, 3),
      reps: String(exercise.reps || "8").slice(0, 16),
      rest: clampInt(exercise.rest, 0, 900, 90),
    };
  }

  function loadCards() {
    try {
      const stored = JSON.parse(localStorage.getItem(CARD_STORE) || "[]");
      if (!Array.isArray(stored)) return [];
      return normalizeCards(stored);
    } catch {
      return [];
    }
  }

  function saveCards() {
    try {
      localStorage.setItem(CARD_STORE, JSON.stringify(cards));
      saveBackup();
    } catch (error) {
      console.error("Salvataggio non riuscito", error);
      if (!storageWarned) {
        storageWarned = true;
        window.alert("Non riesco a salvare i dati su questo dispositivo.");
      }
    }
  }

  function loadDone() {
    try {
      const raw = JSON.parse(localStorage.getItem(DONE_STORE) || "{}");
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
      const out = {};
      Object.keys(raw).forEach((key) => {
        const value = Number(raw[key]);
        if (Number.isFinite(value) && value > 0) out[key] = Math.floor(value);
      });
      return out;
    } catch {
      return {};
    }
  }

  function saveDone() {
    try {
      localStorage.setItem(DONE_STORE, JSON.stringify(doneCounts));
    } catch {
      /* il conteggio non è critico */
    }
  }

  /* ---------- Formato ---------- */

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

  function formatMoment(timestamp) {
    if (!timestamp) return "oggi";

    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return "oggi";

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const day = new Date(timestamp);
    day.setHours(0, 0, 0, 0);
    const diff = Math.round((today - day) / 86400000);
    const time = date.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });

    if (diff <= 0) return `oggi alle ${time}`;
    if (diff === 1) return `ieri alle ${time}`;
    if (diff < 7) return `${diff} giorni fa`;
    return `${date.toLocaleDateString("it-IT", { day: "numeric", month: "short" })} alle ${time}`;
  }

  function formatDistance(value) {
    return String(Number(value) || 0).replace(".", ",");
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

  function clampFloat(value, min, max, fallback) {
    const parsed = Number.parseFloat(String(value ?? "").replace(",", "."));
    if (!Number.isFinite(parsed)) return fallback;
    return Math.round(Math.min(max, Math.max(min, parsed)) * 10) / 10;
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

  /* ---------- Service worker ---------- */

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;

    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloading = false;

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloading) return;
      reloading = true;
      location.reload();
    });

    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js", { updateViaCache: "none" })
        .then((registration) => {
          registration.update().catch(() => {});
        })
        .catch((error) => {
          console.warn("Service worker non registrato", error);
        });
    });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      navigator.serviceWorker
        .getRegistration()
        .then((registration) => registration && registration.update())
        .catch(() => {});
    });
  }
})();
