# Validation — Memory Map pass (2026-11-22)

## Automated

- `npm test`: **41 passed, 0 failed**. Pretest rebuilds `offline/SmartPrep.html` (757 KiB, 17 modules, both fonts inlined).
- New tests in `tests/app.test.js`:
  - the audit case (one correct answer, end early, empty mock) creates no misses;
  - a legacy save migrates, removing phantom misses, recovering the latest real answer from history, keeping first attempts, and keeping a backup copy;
  - wrong-answer rationale, similar question, unchanged score and place;
  - every distractor has a rationale and every question a concept;
  - record-by-record recovery, and a failed write that later succeeds.
- Existing tests were updated where the old rule was the defect. Skipped and unanswered items used to become `first`/`latest` misses, and recommendations used unanswered items.

## Browser (headless Chrome, throwaway profiles, dev server on port 5199)

67 of 67 scripted checks passed with no page errors. Viewports were 1280×900 desktop and 390×844 with mobile emulation.

- **Welcome:** no brand or header course code; one action; 5 rows and 171 cells; Geist loaded; action before the map on mobile; no horizontal scroll; the reveal is off under reduced motion.
- **Study map:** Chapter 9 opens to its topics with plain labels. Arrow keys move from the chapter row into its panel and topics. Enter toggles the row and keeps focus. No horizontal scroll on mobile.
- **Audit case:** only the one real answer is stored; results say nothing was answered; the hub shows no misses.
- **Legacy save:** Chapter 7 phantom misses are removed; the latest real DMA answer is recovered from history; first attempts and history are preserved; a backup copy is made; chapters 1–6 are absent.
- **DMA miss in Chapter 9 practice:** the chosen option's rationale is shown and others are hidden; Why? is collapsed; Continue is primary. Try a similar one gives a same-topic DMA question not in the session (C9-020 → C9-003). The follow-up survives a reload and returns to the same question. Session order and count are unchanged; results read 9 / 10, plus "You also tried 1 similar question".
- **Mobile action bar:** right after checking, the rationale and verdict sit above the bar. Opening Why? scrolls the explanation clear of it. At the end of the page the explanation is fully above it.
- **DMA-only session:** no similar question is eligible (all six are in the session), so Continue stays and the miss remains on the review list. Results offer "Retry the 1 question you missed", and the retry holds exactly that question.
- **Mock:** after a reload, position, draft, flag and skip are restored. Submit is in the main bar; there is no feedback before submission; only submitted answers become progress.
- **Storage:** blocked access shows an in-memory banner with Export. A malformed save is never overwritten while studying, and "Start a new save" copies it first. A save with one bad record is recovered with a notice. A failed write shows a retrying banner, then auto-recovers.
- **Offline file:** renders with Geist, has no external resources, and runs a session from `file://`.

## Not verified

- Physical phones (only emulation), Safari/Firefox, and screen-reader output.
- Export/import file dialogs in a real browser (covered by controller tests only).
- The 50 rationales listed in `docs/RATIONALES.md` still need a human source check.

## Standalone wording audit — November 30, 2026

Reworded prompts or feedback on 37 finals questions to remove dependence on textbook passages, slide numbers, absent diagrams, and unstated course conventions. CPU traces now state their execution assumptions, numeric interface exercises provide their input limits/rates, the LMC analogy supplies its roles, and architecture questions ask about components rather than positions in an unseen picture. Wrong-choice rationales teach the reason rather than directing the learner back to a slide.

Source locators remain in the separate reference field. All 171 IDs, question types, canonical answer indexes, correct-choice texts, and stored choice mappings remain compatible. Archived content is unchanged.

`npm test`: 55 tests passed, zero failures, including three new standalone-content regressions. Pretest rebuilt the offline app. `npm run coverage` and `npm run rationales` regenerated their reports. `git diff --check` passed. This was a data-only edit; no browser interaction or new visual verification was performed.

## Original quiz bank — December 4, 2026

Imported and classified all 142 Chapter 8–11 quiz items. The source-specific bank has 60 scored original TF/MC items (two formulas explicitly transcribed from the older PDF), 50 original fill-in/written self-check prompts, and 32 held items with explanations. Existing 171 extra-practice IDs/answers remain unchanged.

`npm test` passes 67 tests. New coverage checks the complete original-text/choice fixture, chapter totals and source hashes, strict slide-support admission, exclusion of ambiguous/unsupported items, formula restoration provenance, original-only session/mocks/recommendation/similar pools, four-chapter balance, storage validation/resume of new IDs, deferred mock edits, recall reveal without scored-progress mutation, and standalone admitted wording. The actual offline controller is exercised in the VM adapter; this is not a browser-layout test.

`npm run quizzes:report` generates the complete quiz audit. JavaScript syntax checks and `git diff --check` pass. Raw text exports, grades and student responses are not runtime dependencies. Recall drafts are browser-local preferences; the original graded session stays saved while a recall card is open.

Live desktop/mobile visual verification for the quiz-bank addition has not been completed. The previous browser-access restrictions remain a verification limit unless a subsequent browser check is recorded here. No deployment or commit was performed by this task.


## December 4 — past quizzes in normal study

Normal Today, chapter, topic, mixed and mock paths now use the combined 231-question scored pool. Sampling remains balanced across available chapters and favors three quiz originals per supplementary question within each chapter, falling back when either source runs out. Standard 20-question mocks contain 12 quiz originals and eight supplementary questions; Chapter 7 retains four questions despite having no supplied quiz. Due-review order remains unchanged. Progress, chapter maps and review include original quiz IDs, with existing records preserved. Returning to Today no longer depends on a remembered bank preference; Sources & recall is optional.

All 69 automated tests pass, including deterministic source proportions across 20 seeds, chapter coverage, pool exhaustion, normal controller entry points, unified exit/resume, explicit original-only practice and legacy saves. The offline artifact was rebuilt. Live visual QA remains unverified because the browser access host was unavailable in this session.
# Study app structure refactor

Baseline on `main` at `33f7b3c` had 69 passing tests and a working local server. Practice checks each answer immediately and can offer a similar question or bring back a miss. Mocks defer scoring and explanations until submission. The scored bank contains 231 questions across Chapters 7–11, including 60 past quiz questions from Chapters 8–11. Sources & recall also offers 50 ungraded prompts. Saved answers, flags, history, and active sessions use browser storage under `smartprep-finals-v1`.

On `refactor/study-app-structure`, 70 tests pass. The bundled controller test covers keyboard selection, correct and incorrect feedback, explanations, submission, and starting a new session. Existing checks cover save and resume, legacy storage, and deferred mock grading. The data, grading and storage modules, and styles match the baseline. All 35 web assets returned HTTP 200 with the expected content type at the local site root and through a simulated static project subdirectory. The offline build also passed. The browser access host was unavailable before and after the refactor, so the live browser walkthrough and mobile layout still need verification.
