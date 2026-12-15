/* Scheddy — landing page. Nessun server: il contatore usa un servizio pubblico. */
(() => {
  "use strict";

  const APP_URL = "https://lexy0825.github.io/workout-manager/";
  const REPO = "Lexy0825/workout-manager";
  const COUNTER_API = "https://abacus.jasoncameron.dev";
  const COUNTER_NS = "scheddy";
  const COUNTER_KEY = "installs";

  const $ = (id) => document.getElementById(id);

  /* ---------- Contatore aperture ---------- */

  async function readCounter() {
    try {
      const response = await fetch(`${COUNTER_API}/get/${COUNTER_NS}/${COUNTER_KEY}`);
      if (!response.ok) return;
      const data = await response.json();
      const value = Number(data && data.value);
      if (!Number.isFinite(value) || value < 1) return;
      $("counter-text").textContent = value === 1 ? "Scaricata 1 volta" : `Scaricata ${value} volte`;
      $("counter").hidden = false;
    } catch {
      /* il conteggio non è essenziale: la pagina resta uguale */
    }
  }

  function countOpen() {
    try {
      fetch(`${COUNTER_API}/hit/${COUNTER_NS}/${COUNTER_KEY}`, { keepalive: true }).catch(() => {});
    } catch {
      /* niente */
    }
  }

  /* ---------- Changelog dalle release di GitHub ---------- */

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[char]));
  }

  function inline(text) {
    return text
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`(.+?)`/g, "<code>$1</code>")
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" rel="noopener">$1</a>');
  }

  function markdown(text) {
    const blocks = String(text || "").replace(/\r\n/g, "\n").split(/\n{2,}/);
    return blocks.map((block) => {
      const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
      if (!lines.length) return "";
      if (lines.every((line) => /^[-*]\s+/.test(line))) {
        return `<ul>${lines.map((line) => `<li>${inline(escapeHtml(line.replace(/^[-*]\s+/, "")))}</li>`).join("")}</ul>`;
      }
      return lines.map((line) => `<p>${inline(escapeHtml(line))}</p>`).join("");
    }).join("");
  }

  function formatDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
  }

  function releaseHtml(release) {
    const version = escapeHtml(release.tag_name || "");
    const name = escapeHtml(release.name || release.tag_name || "");
    const when = formatDate(release.published_at);
    return `<article class="release">
      <h3 class="release-head">
        <span class="release-ver">${version}</span>
        <span class="release-name">${name}</span>
        <span class="release-date">${escapeHtml(when)}</span>
      </h3>
      <div class="release-body">${release.body && release.body.trim() ? markdown(release.body) : "<p>Nessuna nota per questa versione.</p>"}</div>
      <p class="release-link"><a href="${escapeHtml(release.html_url || "")}" rel="noopener">Vedi su GitHub</a></p>
    </article>`;
  }

  async function loadChangelog() {
    const target = $("changelog");
    try {
      const response = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=5`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!response.ok) throw new Error("api");
      const releases = await response.json();
      if (!Array.isArray(releases) || !releases.length) {
        target.innerHTML = `<p class="note">Ancora nessuna versione pubblicata.</p>`;
        return;
      }

      const [latest, ...older] = releases;
      target.innerHTML = releaseHtml(latest) + (older.length
        ? `<details class="older"><summary>Versioni precedenti</summary>${older.map(releaseHtml).join("")}</details>`
        : "");
    } catch {
      target.innerHTML = `<p class="note">Non riesco a leggere le novità adesso. <a href="https://github.com/${REPO}/releases" rel="noopener">Guardale su GitHub</a>.</p>`;
    }
  }

  /* ---------- Avvio ---------- */

  readCounter();
  $("open-app").addEventListener("click", countOpen);
  loadChangelog();
})();
