# CIS 4100 Finals · Load what you know

A focused study site for Computer Organization Chapters 7–12. Open [offline/SmartPrep.html](offline/SmartPrep.html) in Chrome or Edge, or run `npm run dev` (Node 22+) and open the printed local URL. Nothing needs installing and nothing loads from the network at runtime.


## Maintaining the app

Open the hosted version at the repository's static site root, or run `npm run dev` with Node 22+ for local development. Static hosting needs `index.html`, `src/`, and `styles/` at the same relative paths. The repository does not define a deployment workflow. Run `npm test` for checks and `npm run build` to regenerate the downloadable `offline/SmartPrep.html`. The offline file embeds the question data, JavaScript modules, CSS, and fonts so it opens without a server. Edit the source files and regenerate that file after changes.

| To change | Edit |
| --- | --- |
| Supplementary questions and choices | `src/data/questions.js` and `src/data/questions-expanded.js`. Existing overrides are in `src/data/question-revisions.js`. |
| A past quiz answer or explanation | `src/data/quiz-review.js` for Chapters 8–11 and `src/data/quiz-chapter-12.js` for Chapter 12. Prompts and choices in `src/data/quiz-items.js` are generated from the earlier course exports. |
| A supplementary explanation or why a choice is wrong | `src/data/question-revisions.js` and the chapter files in `src/data/rationales/`. |
| Layout, colors, and type | `styles/app.css` and `styles/tokens.css`. |
| Quiz and results markup or keyboard and pointer interactions | `src/views/session.js` and `src/ui/study-controls.js`. Other screens live in their corresponding files under `src/views/`. |
| Scoring, selection, and saved progress | `src/logic/session.js` and `src/logic/storage.js`. `src/main.js` connects these rules to the screens and study actions. |

Keep existing question IDs and correct choice indexes stable. Browser progress uses `localStorage` under `smartprep-finals-v1`. Settings can export a backup when moving between browsers, site origins, or the offline file.

## Original quiz bank (Chapters 8–12)

Normal Today sessions, chapter practice, mixed practice and mocks now include original quiz questions automatically. Within each chapter, sampling favors three original quiz questions per supplementary question when available. A standard 20-question mock includes three or four questions from each of the six chapters. Short sessions and limited pools can vary. Due reviews retain their learning priority. **Sources & recall** is an optional source audit, original-only practice and written recall area; users do not need to open it for past quiz questions.

The four supplied text exports contain 142 items: **60 original True/False/MC questions** support scored practice and mocks, **50 original fill-in/written prompts** have ungraded recall cards, and **32 items are held** for missing or conflicting evidence. Each admitted item cites its original quiz number and matching slides. Most copied objective items lost selection markers, so a slide check does not mean an official Canvas key was visible. Two missing formulas were restored from the original Assignment 10 PDF and labeled as transcriptions with units clarified. Historical wording and typos are otherwise retained.

Chapter 12 adds 25 scored questions and 14 ungraded recall prompts from the supplied transcription. The study answers are independently prepared and checked against networking references, including Irv Englander’s *The Architecture of Computer Hardware, Systems Software, and Networking*, 5th ed., chapter 12. A marked Canvas key was not supplied.

Explicit original-only practice stays in the original-quiz pool. Normal study tracks all 256 scored questions together in the chapter maps, review and progress views. Each question retains its own ID and saved history; existing saves and active sessions are preserved. Recall cards reveal independently written model responses; free text is not automatically graded and does not affect scores. The source-review disclosure explains every held item. Chapter 7 remains available in Extra practice while its quiz source is pending.

See [quiz audit](docs/QUIZ_BANK.md) for classifications, source matches and remaining gaps. The automated suite includes the bundled controller’s quiz practice, mock, resume, and recall paths.

## The flow

- **Welcome (first visit only).** "Ready for your final?", one line of context (CIS 4100 · Chapters 7–12 · 256 questions), Start studying, an Add exam date link, and a "What’s covered" card listing each chapter’s main topics and question count. Anyone with finals progress opens straight on Today.
- **Today (study desk).** The next session on the left: **Today’s session** is built for you (your 4 oldest misses, then unseen questions from the started chapter with the most left) with one Start button, and three tiles under it: Review misses, Pick a chapter, Mock test. On the right, **This week**: seven day dots and your streak, readiness with "+N correct this week", and the exam countdown. Nothing shows a zero just to fill space.
- **Progress.** Every number in one place: readiness ring, first-try accuracy, streak, exam countdown, answered count, readiness by chapter, and recent sessions (with a link to full history).
- **Review.** All current misses grouped by chapter with one-tap Retry, **Review all**, and flagged questions.
- **Chapters and chapter pages.** Each chapter page shows readiness, topics weakest first with Practice buttons, an aligned question map, and that chapter's misses. Arrow keys move between its buttons.
- **Question.** Practice checks immediately. Your choice and the correct answer are marked in their rows, and a wrong choice gets one sentence explaining that specific misconception. The feedback footer offers **Read explanation** and **Continue**. **Try a similar one** appears with the explanation when the bank has an eligible question. A similar question is optional, unscored practice; your place, score, and question count are unchanged. Mocks keep feedback until submission and show **Submit mock** in the action bar.
- **Results.** Score ring and outcome strip, readiness before → after for each chapter in the session, one next step based only on answered misses, and every answer with its explanation.
- **Shell.** A top tab bar on desktop (Today, Chapters, Progress, Review, Settings) that becomes a bottom tab bar on phones. **Appearance** offers Auto (follows the device), Light, and Dark; the choice is saved per browser.
- **Phones.** After checking, the footer keeps the verdict, Read explanation, and Continue together. Wrong answers open the explanation below the choices. Read explanation takes you there, and W toggles it from the keyboard. Quiz sound starts off and the toggle in the quiz and Settings share the same saved preference.
- **Answer cards.** A press scales the card slightly; the selected card gets a filled letter key and a check mark that pops in, and Check answer wakes up. A correct answer pulses once (optional). A "Halfway there" / "Last question" note appears under the progress bar, and a keyboard hint sits under the answers on devices with a mouse.
- **Settings.** Grouped rows that apply instantly with a toast and **Undo**: a saving-health card (green dot, last saved), study defaults and exam date, theme preview cards (Auto, Light, Dark), switches for keyboard hints, celebrate correct answers and vibrate on check (Android), your data (history, flagged, export, import, preserved copies), and a separate danger zone for reset.

Every text colour pair meets WCAG 2.2 AA in both themes (checked automatically on every screen), states always carry a word as well as a colour, controls are at least 44 px where they are buttons, and motion stops under reduced-motion settings.

## Smart review

Every real answer is kept in a short per-question history (with optional confidence). From it each question you have missed or guessed gets a stage:

| Stage | Meaning | Comes back |
| --- | --- | --- |
| Learning | Latest answer was wrong | Now, and once more later in the same session (asked again a few questions later, not scored) |
| Getting there | Right since the last miss, not yet solid | In 1–2 days; sooner the more often it was missed |
| Solid | 3 counted correct answers in a row on at least 2 different days | Once more before the final |

A correct answer marked **Guess** counts in the session score but does not move the question forward. Spacing tightens as the final (December 11) approaches. Today’s session puts due questions first, most-missed first. The **Review** tab shows due / learning / getting there / solid counts, trouble spots (missed twice or more) and what is coming up, plus a **Weak-spot drill** (the concepts with the highest miss rate) and a **Printable miss sheet** (every unsolid miss with the answer, your wrong pick, why it was wrong, the explanation and the slide reference). Older saves get their history rebuilt from finished sessions.

## What counts as progress

Only a checked practice answer or a submitted mock answer updates first attempt, latest answer, and review status. Skipped, unanswered, and never-reached questions appear in that session's results but never create a miss, never replace a real answer, never count as practiced, and stay eligible for unseen-first sampling. This holds for submit, End session, starting a new session over an active one, and timer expiry.

Map states come from the latest real answer: **Correct**, **To review**, or **Unseen**. Flags are independent of correctness.

Older saves are migrated on load. Legacy `skipped`/`unanswered` records are replaced by the most recent (latest) or earliest (first) answer that session history supports, or removed. History itself is unchanged, and a one-time copy of the original payload is kept under Settings → Preserved copies. Chapters 1–6 records stay in the save for compatibility but are excluded from every finals view and calculation.

## Saving

| Situation | What happens |
| --- | --- |
| Storage blocked by the browser | Banner: progress is in memory only. Export is offered. Nothing is written. |
| Saved data is not valid JSON | Left untouched, and the visit runs in memory. Settings → Start a new save copies it aside first. |
| Some records invalid | Valid records are kept, the original is copied aside, and a notice says how many records were dropped. |
| A write fails (e.g. quota) | Banner says it is retrying. Retries every 4 s, on the next change, and when the tab regains focus. The last good save is never replaced by anything unreadable. |

The offline file and the local server are different browser origins and keep separate saves. Use Export/Import to move between them.

## Wrong-answer rationales

All 171 finals questions have a concept tag and a one-sentence rationale per wrong choice: 357 lines in `src/data/rationales/`. They were drafted from the slide and assignment text in `sources/`; [docs/RATIONALES.md](docs/RATIONALES.md) lists the 50 that still need a source check. Question IDs, choices, and answers are unchanged.

## Development

```text
npm test                         # rebuilds the offline file, then 41 tests
npm run build                    # offline/SmartPrep.html with fonts inlined
npm run dev                      # local server
node scripts/report-rationales.mjs
```

Type: Geist and Geist Mono (SIL OFL 1.1, `styles/fonts/`). See [validation](docs/VALIDATION.md), [coverage](docs/COVERAGE.md), [source map](docs/SOURCE_MAP.md), and [source issues](docs/SOURCE_ISSUES.md).
