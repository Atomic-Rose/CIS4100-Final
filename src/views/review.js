import { escape, action, plural, icon } from './components.js';
import { reviewStates, reviewSummary, dueList, weakConcepts } from '../logic/review.js';
import { promptLine, answerKeyNote } from './question-parts.js';

const stageWords = { learning: 'Learning', getting: 'Getting there', solid: 'Solid', known: 'Known', unseen: 'Unseen' };
const whenDue = (due, now) => { const d = Math.round((new Date(due).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 86400000); return d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`; };
/// Review: one overview of where your misses stand, the two tools, then a compact due list. Trouble spots and
// coming-up questions fold away so the page never turns into a wall of questions.
export function renderReview(questions, progress, { now = Date.now(), examAt = null } = {}) {
  const states = reviewStates(questions, progress, now, examAt), sum = reviewSummary(questions, progress, now, examAt);
  const due = dueList(questions, progress, now, examAt), weak = weakConcepts(questions, progress), flagged = questions.filter(q => progress.flags.includes(q.id));
  const trouble = questions.filter(q => { const s = states.get(q.id); return s.lapses >= 2 && s.stage !== 'solid' && !s.isDue; }).sort((a, b) => states.get(b.id).lapses - states.get(a.id).lapses);
  const troubleIds = new Set(trouble.map(q => q.id));
  const upcoming = questions.filter(q => { const s = states.get(q.id); return s.due !== null && !s.isDue && !troubleIds.has(q.id); }).sort((a, b) => states.get(a.id).due - states.get(b.id).due);
  const tracked = sum.learning + sum.getting + sum.solid, missedEver = tracked > 0;
  const row = (q, extra = '') => { const s = states.get(q.id); return `<li class="rv-row"><span class="stage-pill pill-${s.stage}">${stageWords[s.stage]}</span>
      <span class="rv-main"><span class="rv-q">${escape(promptLine(q.prompt))}</span><span class="rv-meta muted small">Ch ${q.chapter} · ${escape(q.topic)}${s.lapses ? ` · missed ${s.lapses}×` : ''}${extra}</span></span>
      ${action('Retry', 'retry-one', 'outline small-btn', q.id, `aria-label="Retry: ${escape(q.prompt.slice(0, 60))}"`)}</li>`; };
  const pct = n => tracked ? `${(n / tracked * 100).toFixed(1)}%` : '0%';
  const overview = missedEver ? `<section class="card rv-overview" aria-label="Where your misses stand">
      <span class="rv-bar" aria-hidden="true"><span class="seg-learning" style="width:${pct(sum.learning)}"></span><span class="seg-getting" style="width:${pct(sum.getting)}"></span><span class="seg-solid" style="width:${pct(sum.solid)}"></span></span>
      <ul class="plain rv-legend"><li><span class="dot dot-learning"></span><strong>${sum.learning}</strong> learning</li><li><span class="dot dot-getting"></span><strong>${sum.getting}</strong> getting there</li><li><span class="dot dot-solid"></span><strong>${sum.solid}</strong> solid</li></ul>
      <p class="muted small">Solid means right 3 times in a row on 2 different days.</p></section>` : '';
  const tools = missedEver ? `<div class="rv-tools">${weak.length ? `<button type="button" class="card tool" data-action="drill"><span class="tool-icon tool-drill" aria-hidden="true">${icon('spark', 18)}</span><span class="set-text"><strong>Weak-spot drill</strong><span class="muted small">${escape(weak.map(w => w.topic).filter((t, i, a) => a.indexOf(t) === i).slice(0, 3).join(', '))}</span></span></button>` : ''}
      <button type="button" class="card tool" data-action="print-sheet"><span class="tool-icon" aria-hidden="true">${icon('review', 18)}</span><span class="set-text"><strong>Print miss sheet</strong><span class="muted small">Answers and why, by chapter</span></span></button></div>` : '';
  const fold = (id, title, list, extra) => list.length ? `<details class="rv-fold card"><summary><span><strong>${title}</strong><span class="muted"> · ${list.length}</span></span><span class="chev-down" aria-hidden="true">${icon('chevron', 16)}</span></summary><ul class="plain rv-list">${list.slice(0, 10).map(q => row(q, extra(q))).join('')}</ul></details>` : '';
  return `<div class="page review-page"><header class="page-head"><div><h1 tabindex="-1">Review</h1><p class="muted">${sum.due ? `${plural(sum.due, 'question')} due now` : missedEver ? 'Nothing due right now' : 'Nothing to review yet'}</p></div>${sum.due ? action(`Review ${sum.due} due`, 'review-due', 'primary large') : ''}</header>
    ${overview}${tools}
    ${due.length ? `<section class="block" aria-labelledby="due-title"><h2 class="rv-h" id="due-title">Due now</h2><div class="card rv-due"><ul class="plain rv-list">${due.slice(0, 5).map(d => row(d.question)).join('')}</ul>${due.length > 5 ? `<details class="rv-more"><summary><span>Show ${due.length - 5} more</span><span class="chev-down" aria-hidden="true">${icon('chevron', 16)}</span></summary><ul class="plain rv-list">${due.slice(5).map(d => row(d.question)).join('')}</ul></details>` : ''}</div></section>` : ''}
    ${fold('trouble', 'Trouble spots', trouble, q => states.get(q.id).due ? ` · back ${whenDue(states.get(q.id).due, now)}` : '')}
    ${fold('upcoming', 'Coming up', upcoming, q => ` · back ${whenDue(states.get(q.id).due, now)}`)}
    ${!missedEver ? `<section class="card empty-card"><p>Questions you miss show up here and come back until you know them.</p>${action('Back to Today', 'library', 'outline')}</section>` : ''}
    ${flagged.length ? `<p class="muted flag-line">${plural(flagged.length, 'flagged question')} · ${action('Practice flagged', 'flags', 'link')}</p>` : ''}</div>`;
}

// Printable miss sheet: every question you have missed and not yet made solid, with the answer, your last wrong pick and why.
export function renderMissSheet(chapters, questions, progress, { now = Date.now(), examAt = null, course = {code:'CIS 4100'} } = {}) {
  const states = reviewStates(questions, progress, now, examAt);
  const missed = questions.filter(q => { const s = states.get(q.id); return s.lapses > 0 && s.stage !== 'solid'; });
  const lastWrong = q => [...(progress.attempts?.[q.id] || [])].reverse().find(a => !a.correct && Number.isInteger(a.pick));
  const groups = [...Map.groupBy(missed, q => q.chapter)].sort((a, b) => a[0] - b[0]);
  return `<div class="page miss-sheet"><header class="sheet-head"><div><p class="eyebrow">${escape(course.code)} · final review</p><h1 tabindex="-1">Miss sheet</h1><p class="muted">${plural(missed.length, 'question')} you have missed and not yet made solid · ${new Date(now).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p></div>
      <div class="actions no-print">${action('Print', 'print-now', 'primary')}${action('Back to Review', 'review-list', 'outline')}</div></header>
    ${missed.length ? groups.map(([ch, qs]) => `<section class="sheet-chapter"><h2>Chapter ${ch} · ${escape(chapters.find(c => c.number === ch)?.title || '')}</h2><ol class="sheet-list">${qs.map(q => { const w = lastWrong(q); return `<li><p class="sheet-meta mono">${q.id} · ${escape(q.topic)} · missed ${states.get(q.id).lapses}×</p><p class="sheet-q">${escape(q.prompt)}</p>${q.dataTable ? `<p class="muted small">Uses the ${escape(q.dataTable.name)} table.</p>` : ''}
        <p><strong>Answer:</strong> ${escape(q.choices[q.answer])}</p>${w ? `<p><strong>You chose:</strong> ${escape(q.type === 'fill' ? w.typed ?? 'an answer that was not accepted' : q.choices[w.pick])}${q.whyNot?.[w.pick] ? ` — ${escape(q.whyNot[w.pick])}` : ''}</p>` : ''}<p class="sheet-why">${escape(q.explanation)}</p>${answerKeyNote(q.note)}<p class="sheet-ref mono">${escape(q.reference)}</p></li>`; }).join('')}</ol></section>`).join('')
      : '<p class="card empty-card">No misses to print yet.</p>'}</div>`;
}
