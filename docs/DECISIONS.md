# Decisions (newest first)

## 2026-11-27: the prompter slides at one steady speed (Adrian)
- Adrian's screen recording: the text stood still, then jumped, mostly at a new paragraph ("make sure the text never moves once
  generated, and the prompter just slides down smoothly at the set speed"; "I would rather have the flow set at the average speed").
- Cause: the scroll followed each sentence's estimated time (`ppYAt` piecewise over sentences): a one-line sentence held the text
  still for its whole duration, and a paragraph gap was crossed in a blink. Measured in the recording: 0 px for 0.8 s, then 32 px in
  one frame; in the test, 0 for 1.25 s then about 600 px.
- Now: `ppYAt` is linear from the first line to past the last over the whole runtime, so the speed is the average and the speed
  control scales it. Which section is on the reading line, the section jumps and the rehearsal laps go through the sentence map
  (`ppTextAtY`, `ppTauOfText`). The HUD is rewritten only when a figure changes. The text is laid out once; nothing re-flows.
- Pinned by `pwpp` «smooth» (red on the old code; the layout check red when the column width was changed mid-scroll on purpose).

## 2026-11-27: «Solo prompter», paste a text and read it (Adrian: A)
- Adrian: "adding an option at the start to just paste a text and run the teleprompter". Options: A a separate paste box, text
  never saved, the open episode untouched; B a button running the prompter on the script box (the pasted text becomes the episode);
  C both. Picked A.
- How: «Solo prompter» beside «Borrar guion» (always on Escribir) and in the first-visit welcome card (the card stays). The sheet:
  «Pega el texto que vas a leer. No se guarda ni cambia tu episodio.», count line «n palabras · ≈ m:ss» (the runtime the prompter
  paces by), «Cancelar» / «Abrir prompter». The text is analysed alone (no title, keyword or cold open) and kept in memory for the
  session. Prompter mode only: rehearsal laps are stored with the episode, so they stay out.
- Pinned by `pwqp` (both guards seen red: without the `gCompute` stop the episode showed in the prompter; without `qpRestore`
  the episode's figures stayed replaced after closing).

## 2026-11-04: AI chapter titles in «Proponer 3 con IA»; «Partir» keeps splits outside fixed sections; voice rule checked (Adrian: A)
- Seen on Goliat: chapter titles were each section's first words, cut («13:43 Es que nombrar al gigante con honestidad…»,
  «20:30 El primero es el detalle de las…»). Options: A the descriptions call also titles each chapter (3–6 words), applied with
  «Usar esta», about +$0.005; B a separate button (≈ $0.01–0.02 per press); C a better rule, no AI; D Juan types each title.
  Picked A.
- How: one title per chapter after 0:00 without a heading of the author's, each vetted (`vetChapterTitles`: ≤ 50 characters, no
  time, no Bible reference, no quotation marks, no ad-risk word, no repeat); a refused one keeps the app's label. The titles show
  under the options; «Usar esta» stores them as optional `chTitles` [{a: first 80 chars of the chapter's first sentence, t}] and
  rewrites the description's chapter block with them (what was typed after the block stays). One list stays one list: the editor's
  sheet, the marks and «Añadir a la descripción» read the same `chaptersText()`. A heading written by the author still wins.
  Editing a chapter's first sentence drops its title. New `pwpersist` fixture from 5e7b37e (the first with main-section fields).
- «Partir en el conector» (open since B-064): a proposal of independent patches keeps the ones outside the fixed sections, is
  verified again, and «Arregla n de m» counts the instances outside.
- Paid check of the voice rule (Goliat, Sonnet 5.5, $0.053, not saved): voice 4 again, 4 proposals; none touches the
  «desde un punto de vista humano» passage. Two slips: one alternative drops «solo» («no se quede en una narración
  inspiradora»), and «Aprende a ignorar esa oposición» became «David no se dejó detener», a change of meaning. The rule helps but
  doesn't guarantee; the card is optional anyway («Tu guion ya suena hablado»).

## 2026-11-03: «Voz hablada» optional when the voice is already good; AI waits say two minutes (Adrian: A, wording A)
- Adrian: "where it says that the AI can take up to a minute, you better say two minutes, because sometimes it goes over a full
  minute". The thinking line, the bubble's wait line and the translation line now say «hasta dos minutos» (es + en).
- Adrian: "I want to challenge the usefulness of the voz hablada section". Evidence from his two episodes: voice rated 4/5 on
  both (9 of the area's 10 points already), 5 and 6 proposals; on Goliat applying all of them moves readiness 80 → 80; two of
  the five removed the «punto de vista humano» contrast the passage rests on, the rest were sideways rewordings. Cost per call
  ≈ $0.04 and up to two minutes.
- Options: A voice rated 4–5 → step 3 shows the ad risks, then «Tu guion ya suena hablado» with «Ir a Publicar →» (main) and
  «Ver las n sugerencias»; rated 3 or less unchanged; plus a prompt rule: never remove a contrast or qualifier. B drop the voice
  proposals (the call stays, it rates the voice). C keep it, only the prompt rule. Picked A; wording A (short, no score line).
- The call still runs (the voice rating is part of readiness). Opening the suggestions is per report, in memory (`RP.voiceOpen`),
  nothing stored. Pinned by `pwvoice`, `eval/report_test.js` ("voice gate", "voice rule"). The prompt rule's effect on real
  answers is unverified until a paid run.

## 2026-11-03: search in the editor, three AI descriptions, the cold open after the main sections (Adrian: A, A, A)
- Adrian: "a searchbox in the message field so the user can find things quickly". Options: A a bar above the text (🔍 button and
  Ctrl+F; all matches highlighted, «3 de 12», Enter/↑↓, Esc; accents and capitals ignored; text never changed), B search and
  replace, C Ctrl+F only. Picked A.
- Adrian: "AI should be able to propose three descriptions to choose from in descripcion y capitulos". Options: A a button
  «Proponer 3 con IA», on request (one paid call per press, likely ≈ $0.02–0.04), B automatic on entering the card. Picked A.
  Each proposal is vetted: keyword in the first 150 characters, no ad-risk words, no reference or quote absent from the script;
  the chapter block stays below the one picked.
- Adrian asked whether «Cómo empieza el video» duplicates the main sections. Answer: overlaps, not the same job (it picks the
  cold-open clips; the main sections fix the text in place). Options: A prefill it from the fixed hook and promise (done, still
  changeable), B remove the card, C keep. Picked A.
- Also that day, no options: «¿Qué veremos en el próximo episodio?» (missing «en»); topic and next-episode fields full width.

## 2026-11-02 (evening): a main section that starts mid-paragraph gets its own paragraph (Adrian: B)
- Seen in Adrian's recording: «Y quiero empezar…» (introducción) starts mid-paragraph after the promise, so the two boxes overlap.
- Adrian: "promesa and introduccion shouldn't overlap, it can split onto a new line". Options shown: A one tap on the box
  («Empezar en párrafo nuevo», recommended), B split automatically, C don't touch the text (shared line goes to the earlier box).
  Picked B. Said with the options: the script changes without anyone asking, and the ¶ numbers after it shift by one.
- How: `secSplitText` (sections_logic.js) adds one paragraph break before each main-section start that is mid-paragraph (spaces
  before it dropped, no word changes); the 4-step flow runs it inside `ensureReview`, before the first report call, and moves the
  author's `secBounds` with the text. An existing report is not re-run: it shows as out of date («Medir de nuevo»).
- Pinned by `eval/sections_test.js` «B-062» (Adrian's opening), `pwsecs` «B-062» (seen red: boxes overlapped 31 px).

## 2026-11-02 (later): chapters at least 90 s (Adrian: "Go with A")
- Seen on Adrian's 32-min episode: the description had 16 chapters, four of them 30–40 s apart (13:36–15:21), the last («Cierre»)
  11 s; the marks drew 21 (every detected section, not the description's list: a second recipe, my bug).
- YouTube's own rules (support.google.com/youtube/answer/9884579): first at 0:00, at least 3, ascending, each ≥ 10 s; it gives no
  recommended count or length. Our minimum is labelled as ours in the card («Nosotros juntamos los de menos de 90 segundos con el
  anterior.»).
- Options shown with the real list: A 90 s (11 chapters), B 2 min (10, recommended), C 3 min (7). Picked A.
- A shorter chapter joins the one before, which keeps its title; the last one too. If that leaves fewer than 3, the 10 s list is
  kept (YouTube shows none below 3). The marks now take `chaptersText()`, the same list.
- Not changed: starts under 10 s apart still take the later title (the 27:36 «Correr hacia ellos…»); titles are still the
  paragraph's first words (weak ones like «Es que nombrar…»: a possible next change).

## 2026-11-02 (later): the claude.ai artifact is paused (Adrian: "I don't need the artifact now, move forward with the web version")
- https://jadri47.github.io/script-desk/ is the only version we ship. `work.html` still builds (nothing removed), but deploys no
  longer publish it to https://claude.ai/artifact/3btmB6r1H19211fjhNwo2Z and reports no longer list it as behind. It stays
  frozen at an older build until Adrian asks for it again.

## 2026-11-02: marks in the text built (7A; Adrian: "go with recommendation")
- What shows on entry is the mockup's table, row by row (`MARK_DEFAULT`, pinned in `eval/marks_test.js`). A switch in the legend
  is remembered per screen in localStorage `sd-marks` (`{screen: {group: bool}}`); the plan said `sd-marks-off`, but a set of
  groups turned off cannot hold "fillers turned on in the main sections" where the table has them off.
- Desktop only (the margin needs the width; phone is a nice-to-have) and only with the 4-step flow (`secBarOn`), so the older
  suites (`sd-secs-off=1`) see the screens they test. Off while «Ver por párrafos» shows its rail (it has its own minutes).
- Layout: the editor's left margin (128 px, shared with the section labels) holds ¶n + minute, ad breaks, re-hooks, chapters,
  CTA and on-screen cue tags, stacked so none covers another or a section label; on the text: outlines around references and
  calls to action, a bar beside quotes, lines for ads/re-hooks/chapters; Highlight API for the quote background, ad-risk words
  (double underline) and fillers (wavy). Typing removes them until the next review.
- 5A with 2A: inside a fixed section the detailed review adds no ad, re-hook, chapter, CTA, cue or filler mark; paragraph
  numbers, quotes, references and red ad risks stay.
- B-059 fixed by widening the shared `PROMISES` list (one list, so the rule check agrees with the section detection).

## 2026-11-01 (night): live check of the two screens (Adrian: "a", then "go with all your recommendations")
- Real Opus run on Adrian's episode (the tab reopened on it, not on the «Excelente» example): ~75 s, $0.23, not cut, 7 items.
- **1A** (B-056): on the detailed screen a report made before the two screens counts as missing; one Sonnet call in detailed
  mode; the old report is kept as `reportOld`, the applied-changes log untouched. B (filter the old report's items) rejected:
  its voice rating was given together with the main sections, so it is not the detailed review.
- **2A** (B-057): a fixed section is an outline, its text readable, labels in the margin. **3A**: already the behaviour (B-058).
- B-059 logged, not fixed yet.

## 2026-11-01 (later): review in two screens; Opus for the main sections (Adrian: "I want opus 5.5 to take care of the gancho, promesa, introduccion, retention and cierre, and sonnet for the rest"; "two separate sections ... in separate screens, to not mix everything up"; then "go with all your recommendations")
- Mockup and flow: https://claude.ai/artifact/Ehhx4VaH8uszXgNTud7ysa (scratchpad `revision-en-dos-pantallas.html`).
- Steps become 4: Escribir · Secciones principales (Opus 5.5) · Revisión detallada (Sonnet 5.5) · Publicar (Sonnet 5.5). **4A**.
- **1A** the app detects the sections (today's `detectLayout`/`sectionsFrom`); «Ajustar límites» lets Juan move a boundary. B
  (Juan marks them) rejected.
- **2A** retention = the whole body in a dashed violet box with re-hook points every 7–9 min; Opus says where one is missing.
- **3A** «que vuelvan» belongs to the close (Opus). **5A** a settled section is closed with a lock in the detailed review, no
  marks inside; «Volver a abrir» takes it back to step 2. **6A** readiness keeps today's recipe (rules 40 + editor 60); Opus
  rates hook, promise, retention, close, return; Sonnet rates spoken voice.
- Boxes: gancho pink (j2), promesa amber (j3), introducción blue (j1), retención violet dashed (j5), cierre green (j4), each
  with its name written, so colour is never the only cue.
- B-045 **A**: default tier "medium" effort and a 6,000-token cap (committed `42d82dc`; deploy waits for Adrian's approval).
- The walkthrough's smaller findings (B-046..B-054): fix them all (recommended, accepted).
- Marks in the text (Adrian, 2026-11-01: "I want every item in the text to be marked ... each paragraph should have a number and each
  Bible quote or reference should be clearly highlighted and marked. Every recommended ad location, and everything that the app
  references"; then "apply A"): **7A**: sections, ¶ number + minute per paragraph, Bible quotes (amber band) and references (book
  tag), suggested ad breaks, re-hook points, chapters, CTAs, on-screen text cues, ad-risk words, fillers; each with its own shape
  and written name; all visible on entry per the per-screen table in the mockup, each group switchable in a legend, choice
  remembered. B (always on, no legend) and C (only sections/numbers/quotes) rejected.
- Opus answer on «Excelente», real run 2026-11-01: 63 s, $0.138 (2,151 in / 6,485 out), 7 changes, all kept. Judged on excerpts it
  marked retention down for what it was not shown ("en los extractos no hay re-enganches"). Adrian: "go" → **A**: the body goes
  whole with the re-hook points marked (input +~$0.02); B (excerpts + "don't judge what you can't see") rejected.
- B-052 **A** (Adrian, 2026-11-01: "go with A"): keep both «thinking» indicators while the report runs; hiding the bubble
  would reverse the pinned AI-status rule (`pwai`), and the step-2 redesign replaces that card anyway.

## 2026-11-01: Juan joins; team review (Adrian: "the computer version is critical", "I would like to be able to see Juan's finished texts, but not mess with them", "the idea is to support Juan in the review of his episodes", "do B")
- Priority: desktop first; the phone is a nice-to-have until Juan is using it (step 9 phone checklist parked).
- Juan added to `sd_team` (`juannaffzigersanchez@gmail.com`, «Juan»), read back.
- Before: `sd_docs` let any member read, overwrite and delete every row, and «Mis episodios» mixed both people's episodes.
- **B** picked over A (read only, no notes) and C (shared editing, rejected: "not mess with them"). Every member reads every
  document; only its author writes or deletes it (server trigger stamps `owner`/`owner_email`; RLS on update/delete/insert).
  «Mis episodios» = my rows; «Episodios del equipo» = the others', «Ver» opens a read-only sheet (never loaded into the editor).
  Notes = collection `notas`, one row per note owned by its author (`prodId`, `para` 0 = general, `quote`, `text`, `at`); the
  author of the episode ticks «Hecho», stored as `teamNotesDone` (ids) in their own episode. «Abrir una copia» = a new episode
  of mine. Backups, logged episodes, versions and the pace calibration use only my own rows; the pace is one doc per person.
- Defaults taken (Adrian approved the plan with them): drafts are visible too (support before recording); symmetric (Juan sees
  Adrian's the same way); no note editing (delete + write again); no alert beyond the count chip.
- Migration `supabase/migrations/20261101_sd_docs_owner.sql`, written while `sd_docs` had 0 rows; applying it to the live
  project needs Adrian's yes (the tool's guard refused it). The client reads the new columns, so the site deploys only after it.

## 2026-10-29 (later): the bug review's open letters (Adrian: "Ask me the questions"; then the picks below, "Approve all as proposed", "Deploy sd-ai, Push, Step 8 paid calls, Step 7 Firefox/WebKit + perf", "Yes, remove both" worktrees, "Fix the decided bugs")
- B-003 **A**: the decision log's «a → b» row is the pill's readiness (`rpNowScore`), not the old internal score; without a whole report the row hides. B drop and C keep rejected.
- B-004 **B**: a cut report has no score out of 100 until «Medir de nuevo»; the pill shows «Anuncios y empaque r/40 · informe incompleto». A (scale the rated areas) rejected: an invented number; C rejected: a drop of up to 10 per missing area.
- B-037 **A**: history «Abrir» asks when the editor holds other text and opens the version as a new episode with the fields and the old result cleared. B (always a new episode without asking) rejected.
- B-016 **A**: «Borrar todo» starts a new episode; the edit in flight is saved into the one being left, which stays in history with its status. B (text only) rejected. The "sample button" part turned out to be dead code (the example picker replaced it).
- Strings: the B-005 sentences per error code and the twelve provisional strings of the morning approved as proposed. One deviation, flagged: `bad_request` keeps a length hint (a prompt over 120,000 characters is its one real cause).
- Done the same turn: `sd-ai` deployed (v11: cap 16k, `truncated` + `raw`, usage-row error logged); the 38 commits pushed; the two agent worktrees removed (their commits were on main; the older one's uncommitted diff was already on main as `PUB_GATE`).
- Step 7 (Firefox/WebKit + performance) and step 8 (six paid calls, ≈ $0.60) approved; B-028 (phone pointercancel) fixed blind, the phone check stays with Adrian.
- Rejected / retired: B-016's "sample button" (dead code, removed).
- Sonnet's second batch (worktree, reviewed and cherry-picked): B-028, B-011, B-007/B54, B-031, B-029 leftovers, B-034, B-035/036, B-021, B-033; two new suites `pwphone` (390 px: nothing wider than the viewport, no visible text under 12 px) and `pwa11y` (names, roles, focus, arrow keys). One existing expectation changed on purpose: `pwchrome` no longer expects `aria-pressed` on the full-script link (the label flips instead).
- New strings in that batch, provisional, wording for Adrian: `ppPrev` «Sección anterior», `ppNext` «Sección siguiente», `ppSlower` «Más lento, 5 ppm», `ppFaster` «Más rápido, 5 ppm», `ppFontDn` «Letra más pequeña», `ppFontUp` «Letra más grande», `ppPlayLbl` «Reproducir», `ppPauseLbl` «Pausa», `edCueTag` «TEXTO»/"TEXT", `wkSevL` («riesgo alto» / «mejoras sugeridas» / «ya aplicado»), `rlPopT` «Notas del párrafo n», `exLangTag` (moved into the tables).
- Step 7 engines (Playwright, this machine, 2026-10-29): Firefox passes all nine (pwdc pwwk pwcl pwrl pwtoast pwchrome pwwalk pwpub); WebKit passes pwdc, pwcl, pwtoast, pwpub and fails only on the known items: the harmless `ResizeObserver loop completed` message (now in pwchrome's step-1 menu instead of pwdc/pwcl), the pwwk phone-width scroll (2026-10-20 probe) and the pwrl page crash of Playwright's WebKit. Real Safari still not tried.

## 2026-10-29: bug review (Adrian: "review the app for bugs and other errors so you can spot 99% of them. Assign models to each step for efficiency")
- Plan `~/.claude/plans/bug-review.md` (11 steps); the single bug list is `docs/BUGS-2026-10.md` (id, severity, grade, repro, fix commit).
  "99 %" is not measurable; the proxy agreed: a second independent pass finds almost nothing new, every suite green, the click tour clean.
- Steps done the same day: 1 automated sweeps (ESLint over the concatenated bundle: 3 `no-undef` hits = one real bug; translation tables
  1,015 = 1,015 keys, no gap; duplicate names: one real; an 81-cell click tour: 2 page errors, both one bug), 2 money/faithfulness paths
  by hand, 3 UI files by Sonnet (two batches, 125 rows graded), 4 the 14 known-red suites repaired (setup only; the two "removed"
  features exist in the full view), 6 server + Supabase advisors + secrets grep, 10 a first fix round: 23 bugs fixed, one commit each,
  every guard seen red first. Models: Sonnet implemented inside known shapes (5 fixes in a worktree, cherry-picked after review), Haiku ran
  the suites, the session model did logic, stored shapes, the server and every review.
- Doctrine holes closed: a report change could alter a Bible reference (B-001); «Proponer con IA» sent verses in clear and skipped the
  vet (B-002); a same-language adaptation could change a quoted verse (B-015: same language + same version → every quote verbatim; a
  swap of version or language changes quotes by design and keeps the «verify» list).
- Money: Revisar during a coach batch stalled every later automatic proposal (B-022); «Medir de nuevo» paid the fix batches twice
  (B-023); starting an example from step 2 fired a report call by itself (B-039).
- Data: typed text could be replaced by an older Ask answer, Undo snapshot, translation or translation undo (B-013: each remembers what
  it expects to find and refuses); an edit in the 2 s before switching episodes was lost (B-016 part); a fix for an empty title was
  dropped on reload (B-006); `hookPassed` was saved as a row object (B-008: writer fixed, readers accept both shapes, nothing rewritten).
- Rejected / retired: the pill's ▲/▼ baseline per example was reported as shared; a check showed it is per example (pin kept).
- New user-facing strings went in provisionally, wording for Adrian: `fxAiVerse`, `fxAiAgain`, `fxUndoStale`, `trStale`, `trVerse`,
  `epRange`, `copyFail`, `edLocalFail`, `rehNoEpisode`, `aiShort`, `roleLbl`, `secAiHint` (reworded).
- Open for Adrian (letters in the bug log): B-003 (the log's «Puntuación» row: readiness, drop, keep), B-004 (a cut report's unrated
  areas: scale, no 100-scale score, keep), B-005 (one sentence per error code), B-037 (history «Abrir»: confirm + reset, or a new
  episode), B-016 rest (what «Borrar todo» means), B-028 (phone: a drag from a button fires it on the next tap, needs the real phone).
- Not done yet: step 5 (`pwpersist` round-trips; the cloud holds no episode yet), step 7 (Firefox/WebKit, performance figures), step 8
  (six paid calls), step 9 (real phone), step 11 (the second pass). Server: B-012 is in the source, not deployed.

## 2026-10-29: long answers — never lose a paid answer (Adrian: "How can you make it so if the API hits its top limit, it doesn't lose the work, and resume later from there so it's the most efficient use of the user money?"; "Make a plan for the most efficient models to implement A + B"; "Go")
- Cause (2026-10-28, live site): the report answer hit the 8,000-token output cap on a 1,700-word script (two calls, 14,286 in → 8,000 out, $0.109 each, JSON cut mid-object → `invalid_json` → «La IA no respondió»). The script's length was not the limit; the answer's was: 12 fragments × 2 options rode in the same call.
- "Resume from where it stopped" is not available: assistant prefill returns a 400 on Sonnet 5.5 and every current model (checked in the API reference, 2026-10-29). Resume = keep what arrived, ask only for the rest.
- Picks: **A salvage a cut answer** (server returns the partial text as `raw` with code `truncated`; `repairJson` keeps every complete item, never a half string; the report is accepted with `partial: true` and says «La respuesta se cortó: el informe puede estar incompleto») + **B fixes in their own calls** (`fixesPrompt`: no script, 6 fragments per call, `complex` tier, not `auto`; `rpFixPump` saves each batch as it lands, a failed batch has its own Reintentar, the coach waits for the pump). Rejected for now: C streaming (most code; only if A+B still lose work). Order B→A: B removes the cause, so A needs no follow-up call.
- Also rejected as the fix on its own: a bigger cap (D). Kept as the safety net: `MAX_TOKENS.complex` 16,000 (worst case ≈ $0.19 per call instead of $0.11).
- Cost options shown (2026-10-29): A structure only ≈ $0.09 per 30-min session · B + Haiku for fix calls ≈ $0.06 · C Haiku for the report too ≈ $0.02 (quality risk) · D cap only $0.11–0.19 · E the claude.ai artifact (no API bill; Juan's plan limits unknown). Haiku for fix batches waits for the measured run.
- Estimates, not measured (one paid run pending): report ≈ 8k in / 3k out ≈ $0.05 on a 30-min script; a fix batch ≈ 4k in / 1.5k out ≈ $0.02.
- Open: the sd-ai deploy (v11: cap 16k, `truncated` + `raw`) is **not deployed**, the tool refused it as a production change; «Proponer con IA» pressed while its batch is still in flight makes its own call (one duplicate, ≈ $0.01); the Supabase function timeout on a long answer not read yet.

## 2026-10-28: desktop review — gaps closed before moving on (Adrian: "Consider the phone version lower priority. I need the app to be useful in a computer setting… clearly tell me the gaps we need to close"; plan with a model per step; "Go, yes to 6 and 7")
- One «antes» everywhere: `report.before` = the readiness shown when the report landed (the end card said «75 → 83» after a start at 55); `report.costUsd` from the call's bill when known, never invented.
- Scripture rule, pick **B code only** (recommended; A self-grading in the call and C a paid vet per swap rejected): `scriptureSentences` = sentences carrying a verse span or a «dice la Biblia / the Bible says» marker; a flagged term inside one keeps its word and the card says «No se cambia en n lugares: la frase dice lo que dice la Biblia». The prompt asks alternatives to keep who, to whom and what happened.
- «Todo listo» uses the Aprobar checks (`PUB_GATE`, `pkReason`): a 104-character title showed ✓ above the gate that rejected it; the walk opens on the first item not ready.
- A cut-off AI answer has its own message (code `truncated`) instead of «llegó incompleta»; every «why» is asked to stay under 20 words. Fixes stayed at 12 that day: 6 broke `pwfixes` (the report answered other problems than the walker's cards); moved out of the call on 2026-10-29 instead.
- The text highlight after «Dónde está» stays (Adrian: "I don't understand why the highlight disappears after a second… I would like it to stay"): the 1.5 s timer in `wkFlash` is gone; it clears on the next flash, paragraph or edit.
- Still open from the plan: «según el editor» suffix + Medir button with cost (2), honest error / no-report states (4), ads band wording + bubble cleanup (5), month cost line (8), «Revisar mi guion →» + 20–60 s hint (9), 14 px step-bar labels + the 62→84 flash (10), one real paid report on «Excelente» (7).

## 2026-10-26: walk Juan through it — the report inside the score bubble, every accepted change raises the score, one thing at a time (Adrian: "Information in informe del editor should be inside the rating bubble… when making an improvement the ranking should increase. Each change would take to the next. The app must walk the user through… a more straightforward and easy way to use the app"; plan + 9-screen mockup shown first; "Go with the plan")
- Score: the editor part counts applied changes (`effectiveReport`: an applied item's area rises to its `after`, cap 5, never lowered, labelled «según el editor»); `itemGain` is the one recipe for a change's «+n a la nota»; `report.baseline` keeps the first measurement for the «Original» column. «Medir de nuevo» replaces the estimate with a measurement (one paid call). The rise is the editor's estimate, said so in the bubble.
- Bubble: the pill popover is the report (Original / Ahora / why, ads, as-of, measure again; a bottom sheet on a phone); the pill reads «a → b posible». No verdict card or report header in step 2.
- Step 2 is a walk (`report_ui.js`): «Cambio i de n · Área», «+n», «Aplicar y seguir», Saltar / Anterior, end card «Terminaste los cambios», «Revisión detallada» as one link. Step 3 is a walk (`pub_ui.js`): Título, Miniatura, Descripción, Próximo episodio, Apertura, Todo listo + Aprobar, then Grabar. Phone: card first, then only the paragraph being changed («Ver guion completo»); primary button fixed above the step bar.
- Chrome: «Modo completo» lives in a ⋯ menu; step 1 shows the script and «Más opciones»; three one-time tips (`sd-tip-bubble`, `sd-tip-card`, `sd-tip-button`; `sd-tips-off=1` disables them, `mock_sb.js` sets it for tests, `pwchrome` turns them on).
- Open: step 1 button still says «Revisar guion» (mockup: «Revisar mi guion →»); phone step-bar labels are 11 px (old); not checked on a real phone.

## 2026-10-25: alternatives for problematic words, and an AI status bubble on the score (Adrian: "Provide synonyms or alternatives to problematic words when suggesting changes ... clearly specify when Claude is thinking ... some bubble attached to the script ranking"; mockup shown first)

Picks (2026-10-25, "Do the three AS"): **A alternatives from the same report call** (no extra call; a few hundred more output tokens per report, a guess) · **A the bubble covers every AI wait** · **A «Listo» closes after ~5 s and leaves a check on the score**.
- Rejected: B a fixed synonym table (free, offline, but only the words in it, and doctrine-adjacent wording Adrian would approve line by line); C table + AI.
- Wait text says «Puede tardar hasta un minuto», not the mockup's "20–40 s": nobody measured the latency.
- The check stays on the pill for 60 s (a judgement call: "leaves a check" with no end looked meaningless).
- Found while building: in the demos only hate speech raises a red ad warning; violence/events words raise yellow at most, and an isolated word in a long script raises nothing (density thresholds). Word choices for red cards only would almost never show, so a yellow ad warning joins step 2 when the report has words for its terms (judgement call, named in the report).
- One choice per word, applied to every occurrence outside Scripture («pandemia» ×5 is one decision, not five).
- While the report runs the verdict no longer says «Listo para grabar» from the rules alone.
- Open: real-model wording of alternatives (tests use a mock); real phone.

## 2026-10-22: refocus — 3 steps, an editor's report, a readiness score (Adrian: "the app has become too complex and has lost its initial scope… directed to a PhD person… from a 90 level to a 95-100")

Picks (2026-10-22): **A refocus** · calibrate on «excelente» as Juan's level (no real scripts yet) · **one score, readiness, recalibrated** · **merge «Grabar» and «Después» into step 3**.
- Measured before: «excelente» scored 100 with 0 decisions, «bueno» 91 with 4. The 60+ rules catch an untrained speaker's faults and say nothing about hook, retention, spoken voice, close or the return viewer.
- Step 2 «Mejorar» = the editor's report: one AI call (complex tier, ~$0.03 per script, a guess on token counts), 6 rated areas + ads, at most 7 changes, each vetted in code (exact unique original, no verse touched, no new ad risk). Not sent as `auto`: the $5 automatic pause would otherwise block the core feature; the daily limit still applies.
- Readiness = rules 40 (ads 20, packaging 12, length/close 8) + editor 60. Line-level checks no longer count. Without a report only «r/40» shows. Runtime under 8 min costs 4 (no mid-roll ads), though `scoreOf` weighs it 0.
- Step 3 «Publicar»: packaging, next episode, cold open, approve, record card, then «Después de grabar» (closed). Structure card → «Más detalles».
- Nothing deleted: coach, walker, rail, colour families, more checks and Ask Claude are behind step 2's «Más detalles»; full mode unchanged.
- Server guard (`auto_paused` at $5/month) deployed as sd-ai v10 the same day.
- Open: real-model ratings on «excelente» (needs one paid call, Adrian's yes); real phone; pw7, pwh, pwd2, pwdl, pw8 have stale locators (fail on the commit before too).

## 2026-10-22: step 2 becomes a coach (Adrian: "walk him through the process and just ask him questions like you do here")

Picks (2026-10-21/22): **A auto AI, capped** · **A one decision at a time** · **safe fixes: preview, one tap** · **$5 per month** · verdict **A by score**.
- Correction said once: there was no monthly cap before (server: 60 calls/day only). The client now stops automatic AI at a known month cost of $5; the server guard (`auto: true` → `auto_paused`) is step 4b and is **not deployed** (waits for Adrian's go).
- Step 2 shows «Decisión i de n», «Nota a → b si aceptas lo propuesto», the spot in the script, Aplicar / Otra opción / Lo escribo yo / Saltar. Safe fixes are one batch with a per-family count and one log entry per fix (each revertible; Deshacer undoes the batch). Questions offer choices taken from the script (keyword candidates with counts, the promise sentence as central idea, the next planned episode, rule titles); AI ideas on click. «Ver por párrafos» keeps the walker.
- A keyword question (`kw-ask`) is asked when the keyword field is empty and there are 2+ candidates (the keyword check passes on the app's own pick, so nothing asked before).
- Verdict: «Casi listo» only from 70 up; below, «Le falta trabajo: n cosas por mejorar».
- Fixed on the way: «súper importante» became «muy importante» (another weak phrase); the live pill ignored partial credit (53 vs 48); no split before «porque/because»; the +0 reason shows once per check.
- Open: AI answer quality with the real model (tests use a mock); real phone; timeline-marker jump has no automated test.

## 2026-10-21: paragraph review: points that are real, suggestions that are specific (Adrian: "most recommendations either don't increase the rating or don't suggest anything specific")

Audit of the walker over the 8 demos: ~250 cards offered only "Proponer con IA" and ~200 showed "+1..+16" while applying the suggestion moved the score 0.
- **Score: B partial credit** (Adrian). Counted checks cost 1 point per instance over the limit, capped (`SCORE_CAP`: long 4; muletillas, weak, regional, aitell, onscreen, jargon, pulpit, cta 3; openers 2). Demo ladder re-pinned: ES 0,17,53,91,100 -> 0,6,48,91,100; EN 0,16,55,96,100 -> 0,6,53,96,100. Alternatives offered: caps of 2 (ES 0,13,52,91,100) or today's weights (ES 0,19,56,91,100).
- **Badge = the real change** of the selected suggestion ("Up to +N" with no suggestion); a +0 says why (fewer remain / red warning holds at 69 / score already 0).
- **Suggestions: B rules only, no AI spending** (Adrian). Added: trailing "¿amén?"-type tags, "Abran sus Biblias en Juan 3" -> "Busca conmigo en Juan 3", a fixed everyday-words line for 10 technical terms (ES+EN), dropping a repeated connector opener, "Hoy hablamos de {tema}." after the first sentence, splitting the hardest/longest sentence, a description that opens with the topic.
- **Tried and left out because the output cut sentences** (read on the demos): removing a profane noun ("era una."), removing flagged words from a title, replacing "los que estamos aquí" with "tú y yo", explaining a term that is followed by an adjective ("escatología dispensacionalista"). Those cards keep the AI button. About 60 ad-risk cards (violence, events, firearms, adult, harm, drugs, shocking, controversial, hate) stay AI-only on purpose: they need judgement about graphic detail.
- **Notes, not cards** (Adrian): verse without a reference and long readings are dashed notes (no Apply, no badge). "Ahora no" kept so they can still be set aside (a deviation from the plan, which dropped it).
- **Open:** the ES/EN jargon glossary wording was approved with the plan, but it is doctrine-adjacent: Adrian should read the 10 lines in `fix_logic.js` (`JARGON_GLOSS`). Still AI-only: promise (when no line fits), application, rehook, kwspread, readability without a natural connector, content-word openers.

## 2026-10-20: silent failures now say so (Adrian: "Fix both", "Fix all three"; wording approved as shown)

- The six empty catches left on 2026-10-19 now show a message: episode list load (`guion_ui.js`, `series_ui.js`, with
  **Retry**), typed publish date not saved (previous date kept), saved-versions load (**Retry**), rehearsal pace not
  saved (the old text said "Ritmo actualizado" even when the write failed). Plain `status err` lines, no pop-up.
- Pinned by `pwerr.py` (20 checks, ES+EN, a db that rejects). Seen red on the old build first, green after.
- Known and unchanged: `pw8` fails on the previous commit too (it waits for the old `#gSeries-t` input, now behind the
  "+ Planear otro episodio" button). Stale selector, not caused by this change, not fixed here.
- Plan step 6, prompt caching: Adrian chose **B, leave it**.

## 2026-10-19: desktop hardening (docs/PLAN-2026-10-desktop.md)

**Main use is a computer browser (Adrian, 2026-10-19).** Phone items are parked.

- **`src/package.json` = commonjs.** A parent `Claude_Programming/package.json` (an unrelated app) sets
  `type: module`, which broke `node eval/*.js` and `build_examples.py`. Kept that file untouched.
- **`pwd.py` renamed `pwdl.py`**: it shadowed Python's `pwd` module and crashed every `pw*.py`.
- **Phone: a paragraph-bar tap only selects** (Adrian: "select without opening the keyboard"). Desktop still
  puts the caret there. Pinned in `pwdc`. Not checked on a real phone.
- **`.gitattributes` (LF)** stops line-ending-only "changes" after builds. No renormalize commit was needed.
- **Plan step 6, prompt caching: no change (recommend B, leave it).** Measured 2026-10-19 from `sd_ai_usage`,
  last 14 days, 6 successful calls, $0.233 total (opus complex $0.146 for 1 call; opus default $0.025 avg;
  sonnet default $0.012 avg), cache write/read 0. At this volume even a working cache saves cents a month;
  moving instructions into the system block is a server change + deploy for no visible gain. Revisit if
  usage grows. Options were: A move rules into the cached block, B leave, C remove the cache marker and warning.
- **Empty catches:** 20 got a "best effort: why" comment (behaviour unchanged). **Six left as they were (fixed 2026-10-20, see above); each can
  hide a failure the person would care about** (Adrian decides, one step each):
  - `guion_ui.js:212` `loadProds` fails: the episode list stays empty, which looks like lost episodes.
  - `series_ui.js:42` and `:112` same, for the calendar/episode list.
  - `guion_ui.js:245` `loadSnaps` fails: saved versions list stays empty.
  - `guion_ui.js:912` rehearsal pace write not saved: next rehearsal uses the old pace.
  - `series_ui.js:91` a date the person typed is not saved and the screen does not say so (hand-typed data).
- **`pw9`** now checks the moved cards (27 checks, none removed): Guion cards by phase, status strip,
  ad-terms list (`#sec-money .pf-list`), planner button (`#gSeriesFull-a`). It loads `mock_sb.js` (series need a db).

### Browser engines (Playwright 1.64, 2026-10-19; `SD_BROWSER=...`)
| check | chromium | firefox | webkit (Playwright build, Windows) |
|---|---|---|---|
| pwdc | pass | pass | 1 "page error": `ResizeObserver loop completed with undelivered notifications` at 390 px |
| pwwk | pass | pass | stuck at phone width: the sticky `.wk-nav` covers an evidence chip after Playwright's scroll (see 2026-10-20 probe) |
| pwcl | pass | pass | same ResizeObserver message at 390 px (2 cases) |
| pwrl | pass | pass | page crashed (Playwright WebKit crash; not shown to be the app) |
| pwsc | pass (2 clean runs; one earlier run failed a typing-lag check under load) | cannot run (needs CDP) | cannot run (needs CDP) |
| pwtoast | pass | pass | pass |

Not conclusions: the WebKit items may be test-engine artefacts; real Safari not tried. The ResizeObserver
message is normally harmless but the tests count it as an error.

**2026-10-20 probe of the `.wk-nav` overlap (Adrian: "Investigate first"):** not a Safari problem and not a desktop problem.
At 1280 px the nav is `position: static` and the chip is clickable at every scroll position in both engines. At 390 px
the nav is sticky (`guide.css:411`) and covers the chip when it is scrolled to the middle of the screen, identically in
Chromium and WebKit; a person just scrolls a bit more. WebKit fails the test only because Playwright's retry scrolls
differently. No app change made. If it should be fixed anyway (e.g. `scroll-margin-top` on `.fx-ev` for the phone
dock), that is a phone-layout step for Adrian to ask for.
With `CSS.highlights` deleted (older Safari/Firefox) the review still works, no page errors; the in-text
word highlights are not drawn (the panel still shows them).

## 2026-10-19 (earlier, from HANDOFF): moving to Claude Code
- Source of truth is this repo; the claude.ai artifact copy can only be republished from claude.ai.
