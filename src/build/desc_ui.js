/* ===== Three AI descriptions under «Descripción» (Adrian, 2026-11-03: A "AI should be able to propose three descriptions to choose
   from in descripcion y capitulos"; on request, one paid call per press) ===== */
// The candidates are vetted by vetDescs (desc_logic.js) before they are shown; they live for the session only (nothing new is
// saved with the episode: the chosen one is just the description text). «Usar esta» writes it above the chapter block.
Object.assign(T.es, {
  dsAi: "Proponer 3 con IA", dsAgain: "Otras 3 con IA", dsUse: "Usar esta", dsLbl: "Elige una descripción", dsOpt: (n) => `Opción ${n}`,
  dsUsed: "Descripción puesta, con los capítulos debajo. Puedes editarla.", dsNone: "Ninguna propuesta pasó las comprobaciones (palabra clave al inicio, referencias del guion, términos de riesgo). Prueba otra vez.",
  dsSome: (n) => `Solo ${n} de 3 pasaron las comprobaciones.`, dsAiLbl: "Descripciones", dsStale: "El guion cambió después de estas propuestas: pide otras.",
});
Object.assign(T.en, {
  dsAi: "Suggest 3 with AI", dsAgain: "3 more with AI", dsUse: "Use this one", dsLbl: "Pick a description", dsOpt: (n) => `Option ${n}`,
  dsUsed: "Description set, with the chapters below. You can edit it.", dsNone: "No suggestion passed the checks (keyword first, the script's references, risk terms). Try again.",
  dsSome: (n) => `Only ${n} of 3 passed the checks.`, dsAiLbl: "Descriptions", dsStale: "The script changed after these suggestions: ask for new ones.",
});
const DS = { list: [], sel: 0, key: "", busy: false, msg: "", err: false, ch: [] };
Object.assign(T.es, { dsChLbl: "Títulos de capítulo (van con la descripción que elijas)" });
Object.assign(T.en, { dsChLbl: "Chapter titles (they go in with the description you pick)" });

// AI chapter titles (Adrian, 2026-11-04: A): asked in the same call as the descriptions, one per chapter after 0:00 that has no heading
// written by the author; DS.ch = [{a, t0, label, title|null}] for the chapters as they were when asked. «Usar esta» stores the passed
// titles as G.chTitles (saved with the episode), so the description, the editor's sheet and the marks keep using one list.
G.chTitles = [];
function dsChapters() {
  if (!G.secs || !G.U) return [];
  const byStart = new Map(G.secs.filter((s) => G.U[s.first]).map((s) => [G.U[s.first].start, s]));
  return chaptersText().filter((c) => c.t > 0 && byStart.has(c.at)).map((c) => ({ c, s: byStart.get(c.at) })).filter((x) => !x.s.title)
    .map((x) => ({ a: chAnchor(x.s), t0: x.c.t, label: x.c.label, at: x.c.at }));
}
function dsChExcerpt(text, R, at) {
  const sp = verseSpans(text, R), end = Math.min(text.length, at + 220);
  let mk = maskVerses(text, sp, at, end);
  if (mk.error && mk.span) mk = maskVerses(text, sp, at, Math.max(at, mk.span.start)); // a verse crossing the cut: stop before it
  const s = (mk.masked || "").replace(/\s+/g, " ").trim();
  return s.length > 200 ? s.slice(0, 200) + "…" : s;
}
const _prodBodyDs = prodBody;
prodBody = function (now) { const b = _prodBodyDs(now); if (G.chTitles.length) b.chTitles = G.chTitles.map((x) => ({ ...x })); return b; };
const _applyProdDs = applyProd;
applyProd = function (id, d) { _applyProdDs(id, d); G.chTitles = chTitlesClean(d && d.chTitles); DS.list = []; DS.ch = []; DS.msg = ""; };
const _startNewProdDs = startNewProd;
startNewProd = function () { _startNewProdDs(); G.chTitles = []; DS.list = []; DS.ch = []; DS.msg = ""; };

function dsHTML() {
  const stale = DS.list.length && DS.key !== state.text;
  const opts = DS.list.length && !stale ? `<fieldset class="ds-list"><legend class="vh">${h(t("dsLbl"))}</legend>${DS.list.map((d, k) => `<label class="ds-opt${k === DS.sel ? " on" : ""}"><input type="radio" name="dsPick" value="${k}"${k === DS.sel ? " checked" : ""}><span class="ds-n">${h(t("dsOpt")(k + 1))}</span><span class="ds-t">${h(d)}</span></label>`).join("")}</fieldset>
    ${DS.ch.some((c) => c.title) ? `<div class="ds-ch"><p class="ds-ch-h">${h(t("dsChLbl"))}</p><ul>${DS.ch.map((c) => `<li><span class="ds-ch-t">${h(fmtTime(c.t0))}</span> ${h(c.title || c.label)}</li>`).join("")}</ul></div>` : ""}
    <div class="actions"><button type="button" class="small primary" data-ds="use">${h(t("dsUse"))}</button></div>` : "";
  const msg = stale ? t("dsStale") : DS.msg;
  return `<div class="actions"><button type="button" class="small" data-ds="ai"${DS.busy ? " disabled" : ""}>${h(DS.list.length ? t("dsAgain") : t("dsAi"))}</button></div>
    <p class="status${DS.err ? " err" : ""}" id="dsSt" role="status">${h(msg)}</p>${opts}`;
}
function renderDs() {
  const box = $("dsBox");
  if (box) box.innerHTML = dsHTML();
}
async function dsAsk() {
  const sample = await caps.sample;
  if (!sample) { DS.msg = t("aiPickNeed"); DS.err = true; renderDs(); return; }
  const text = state.text || $("script").value, R = state.result && state.text === text ? state.result : analyze(text, readOpts());
  const kw = $("keyword").value.trim() || (typeof R.keyword === "string" ? R.keyword : "");
  DS.busy = true; DS.msg = t("thinking"); DS.err = false; renderDs();
  const chs = state.result && state.text === text ? dsChapters() : [];
  try {
    const res = await sample.json(descPrompt(text, R, { keyword: kw, title: $("title").value.trim(), nextEp: (G.nextEp || "").trim(), chapters: chs.map((c) => dsChExcerpt(text, R, c.at)) }), { modelTier: "default", aiLabel: t("dsAiLbl"), aiRetry: dsAsk });
    if (!res || !Array.isArray(res.descs)) throw { code: "invalid_json" };
    const v = vetDescs(res.descs, text, kw, descRisk);
    const ct = vetChapterTitles(res.chapters, chs.length, descRisk);
    DS.ch = chs.map((c, i) => ({ ...c, title: ct[i] }));
    DS.list = v.list; DS.sel = 0; DS.key = text;
    DS.msg = !v.list.length ? t("dsNone") : v.list.length < DESC_N ? t("dsSome")(v.list.length) : ""; DS.err = !v.list.length;
  } catch (e) { DS.msg = errText(e); DS.err = true; }
  DS.busy = false; renderDs();
}
function dsUse() {
  const d = DS.list[DS.sel];
  if (!d || DS.key !== state.text) { renderDs(); return; }
  const got = DS.ch.filter((c) => c.title && c.a).map((c) => ({ a: c.a, t: c.title }));
  if (got.length) G.chTitles = chTitlesClean(got); // the new set replaces the old one: titles for chapters that no longer exist go
  const list = chaptersText(), ch = list.map((c) => `${fmtTime(c.t)} ${c.label}`).join("\n");
  $("description").value = descWithChapters($("description").value, d, list.length >= 3 ? ch : "", got.length > 0);
  const pd = $("pkDescIn"); if (pd) pd.value = $("description").value;
  DS.msg = t("dsUsed"); DS.err = false;
  markDirty(); gCompute(); renderPackChecks();
  renderDs();
}
const _renderPackDs = renderPack;
renderPack = function () {
  const r = _renderPackDs.apply(this, arguments);
  const f = $("pkDescIn") && $("pkDescIn").closest(".field");
  if (f && !$("dsBox")) {
    f.insertAdjacentHTML("afterend", '<div class="ds-box" id="dsBox"></div>');
    const box = $("dsBox");
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-ds]"); if (!b) return; if (b.dataset.ds === "ai") dsAsk(); else dsUse(); });
    // no re-render on change: arrow keys through the radios keep their focus
    box.addEventListener("change", (e) => { if (e.target.name !== "dsPick") return; DS.sel = +e.target.value; box.querySelectorAll(".ds-opt").forEach((l, k) => l.classList.toggle("on", k === DS.sel)); });
    renderDs();
  }
  return r;
};
