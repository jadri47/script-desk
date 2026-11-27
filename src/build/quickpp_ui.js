/* ===== «Solo prompter»: paste a text and read it in the prompter (Adrian, 2026-11-27: A) =====
   The pasted text is never saved and never touches the open episode: while the prompter is open G holds figures computed from
   the pasted text (gCompute stands still on G.quickPP), and ppClose puts the episode's own figures back (qpRestore).
   The text stays in memory for this session only, so reopening the sheet shows it again. */
Object.assign(T.es, {
  qpBtn: "Solo prompter",
  qpBody: "Pega el texto que vas a leer. No se guarda ni cambia tu episodio.",
  qpPh: "Pega aquí el texto…",
  qpCancel: "Cancelar",
});
Object.assign(T.en, {
  qpBtn: "Just the prompter",
  qpBody: "Paste the text you'll read. It isn't saved and doesn't change your episode.",
  qpPh: "Paste the text here…",
  qpCancel: "Cancel",
});

const QP = { text: "", saved: null, timer: 0 };
const QP_KEYS = ["text", "R", "U", "layout", "secs", "flags", "cands", "cold", "manual", "target", "chTitles"];

// The figures the prompter reads, from the pasted text alone: no episode title, keyword or cold open goes into them.
function qpCompute(text) {
  const R = analyze(text, { lang: "auto", k: state.k, kCalibrated: state.kCalibrated, uiLang: UI, coldOpen: null });
  const U = buildUnits(R, text);
  const layout = detectLayout(U, R);
  return { R, U, layout, secs: sectionsFrom(layout, U, R.runtimeSec) };
}
function qpCountLine(text) {
  if (!text.trim()) return "";
  const R = analyze(text, { lang: "auto", k: state.k, kCalibrated: state.kCalibrated, uiLang: UI, coldOpen: null });
  return `${R.wc} ${R.wc === 1 ? t("word") : t("words")} · ≈ ${fmtTime(R.runtimeSec)}`; // the same runtime the prompter paces by
}

function qpOpen() {
  let d = $("qpDlg");
  if (!d) {
    d = document.createElement("dialog"); d.id = "qpDlg"; d.className = "ep-sheet qp-dlg"; d.setAttribute("aria-labelledby", "qpH");
    document.body.appendChild(d);
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  }
  d.innerHTML = `<div class="ep-sheet-in"><h2 id="qpH">${h(t("qpBtn"))}</h2><p>${h(t("qpBody"))}</p>
    <textarea id="qpText" class="qp-text" placeholder="${h(t("qpPh"))}" aria-label="${h(t("qpPh"))}" spellcheck="false"></textarea>
    <p class="hint" id="qpCount" aria-live="polite"></p>
    <div class="clr-act"><button type="button" class="small" id="qpCancel">${h(t("qpCancel"))}</button><button type="button" class="primary" id="qpGo">${h(t("ppBtn"))}</button></div></div>`;
  const ta = $("qpText"), go = $("qpGo");
  ta.value = QP.text;
  const paint = () => { $("qpCount").textContent = qpCountLine(ta.value); go.disabled = !ta.value.trim(); };
  ta.addEventListener("input", () => { QP.text = ta.value; go.disabled = !ta.value.trim(); clearTimeout(QP.timer); QP.timer = setTimeout(paint, 250); }); // the count waits for a pause: typing never lags
  $("qpCancel").addEventListener("click", () => d.close());
  go.addEventListener("click", () => { if (!ta.value.trim()) return; d.close(); qpStart(ta.value); });
  paint();
  try { d.showModal(); } catch (e) { d.setAttribute("open", ""); }
  ta.focus();
}

function qpStart(text) {
  if (G.quickPP || PP.on) return;
  QP.saved = {};
  for (const k of QP_KEYS) QP.saved[k] = G[k];
  Object.assign(G, qpCompute(text), { text, flags: null, cands: null, cold: { hook: null, promise: null }, manual: false, target: "", chTitles: [] });
  G.quickPP = true;
  if (!G.R || !G.U.length || !G.secs.length) { qpRestore(); return; }
  openPrompter("prompter");
  if (!PP.on) qpRestore(); // it refused to open: never leave the pasted text in G
}
function qpRestore() {
  if (QP.saved) for (const k of QP_KEYS) G[k] = QP.saved[k];
  QP.saved = null;
  G.quickPP = false;
}

// The button beside «Borrar guion» (always there on Escribir) and one in the first-visit welcome card.
(function qpWire() {
  const clr = $("clearBtn");
  if (clr && !$("qpBtn")) {
    const b = document.createElement("button");
    b.type = "button"; b.id = "qpBtn"; b.className = "linkish qp-link"; b.dataset.i18n = "qpBtn"; // relabelled with the rest on ES/EN
    b.textContent = t("qpBtn");
    b.addEventListener("click", qpOpen);
    clr.parentNode.insertBefore(b, clr);
  }
})();
const _renderGuideQp = renderGuide;
renderGuide = function () {
  _renderGuideQp();
  const acts = document.querySelector("#introCard .actions");
  if (!acts || $("introQp")) return;
  const b = document.createElement("button");
  b.type = "button"; b.id = "introQp"; b.textContent = t("qpBtn");
  b.addEventListener("click", qpOpen); // the welcome card stays: this is a side trip, not «empezar»
  acts.appendChild(b);
};
