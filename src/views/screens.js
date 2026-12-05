import { cellState } from '../logic/finals.js';
import { finalExamDate } from '../data/chapters.js';
import { reviewState, reviewStates, reviewSummary, dueList, weakConcepts } from '../logic/review.js';
// The final's date as words, e.g. "December 11" or "Friday, December 11".
const examWords = opts => new Date(`${finalExamDate}T12:00:00`).toLocaleDateString(undefined, opts);
import { counts, chapterCards, todayPlan, firstTry, streak, examCountdown, reviewList, ago, weekDays, correctThisWeek } from '../logic/dashboard.js';
export function escape(text) {
  return String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
export function action(label, name, style = 'quiet', value = '', extra = '') {
  return `<button type="button" class="button ${style}" data-action="${name}" data-value="${escape(value)}"${extra ? ` ${extra}` : ''}>${escape(label)}</button>`;
}
export const address = n => `0x${n.toString(16).toUpperCase().padStart(2, '0')}`;
const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
const paths = {
  today: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>',
  chapters: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  review: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  mock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/>',
  history: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="M20 6 9 17l-5-5"/>', flag: '<path d="M5 21V4h11l-1.5 4L16 12H5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
};
export const icon = (name, size = 20, extra = '') => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra ? ` ${extra}` : ''}>${paths[name]}</svg>`;
export const mark = (size = 28) => `<svg width="${size}" height="${size}" viewBox="0 0 28 28" aria-hidden="true" class="mark"><rect x="2" y="2" width="11" height="11" rx="3" class="m1"/><rect x="15" y="2" width="11" height="11" rx="3" class="m2"/><rect x="2" y="15" width="11" height="11" rx="3" class="m3"/><rect x="15" y="15" width="11" height="11" rx="3" class="m4"/></svg>`;
const bar = (c, cls = '') => `<span class="bar ${cls}" aria-hidden="true"><span class="bar-correct" style="width:${(c.correct / c.total * 100).toFixed(1)}%"></span><span class="bar-review" style="width:${(c.review / c.total * 100).toFixed(1)}%"></span></span>`;
const summary = c => c.correct + c.review === 0 ? `Not started · ${plural(c.total, 'question')}` : [c.correct && `${c.correct} correct`, c.review && `${c.review} to review`, c.unseen && `${c.unseen} unseen`].filter(Boolean).join(' · ');
function ring(c, size = 132) {
  if (size < 100) {
    const r = size / 2 - 5, circ = 2 * Math.PI * r, mid = size / 2, a = c.correct / c.total * circ, b = c.review / c.total * circ;
    return `<svg class="ring ring-small" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${mid}" cy="${mid}" r="${r}" class="ring-track"/>${c.correct ? `<circle cx="${mid}" cy="${mid}" r="${r}" class="ring-correct" stroke-dasharray="${a.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${mid} ${mid})"/>` : ''}${c.review ? `<circle cx="${mid}" cy="${mid}" r="${r}" class="ring-review" stroke-dasharray="${b.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-a).toFixed(1)}" transform="rotate(-90 ${mid} ${mid})"/>` : ''}</svg>`;
  }
  const r = size * .394, circ = 2 * Math.PI * r, mid = size / 2, a = c.correct / c.total * circ, b = c.review / c.total * circ;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Readiness ${c.readiness} percent: ${c.correct} correct, ${c.review} to review, ${c.unseen} unseen of ${c.total} questions">
    <circle cx="${mid}" cy="${mid}" r="${r.toFixed(1)}" class="ring-track"/>${c.correct ? `<circle cx="${mid}" cy="${mid}" r="${r.toFixed(1)}" class="ring-correct" stroke-dasharray="${a.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${mid} ${mid})"/>` : ''}
    ${c.review ? `<circle cx="${mid}" cy="${mid}" r="${r.toFixed(1)}" class="ring-review" stroke-dasharray="${b.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-a).toFixed(1)}" transform="rotate(-90 ${mid} ${mid})"/>` : ''}
    <text x="${mid}" y="${mid + 2}" text-anchor="middle" class="ring-value">${c.readiness}%</text><text x="${mid}" y="${mid + 22}" text-anchor="middle" class="ring-label">ready</text></svg>`;
}
const legend = c => `<ul class="legend-list"><li><span class="swatch s-correct" aria-hidden="true"></span><span><strong>${c.correct}</strong> correct</span></li><li><span class="swatch s-review" aria-hidden="true"></span><span><strong>${c.review}</strong> to review</span></li><li><span class="swatch s-unseen" aria-hidden="true"></span><span><strong>${c.unseen}</strong> unseen</span></li></ul>`;
export const themeSwitch = theme => `<div class="theme-switch" role="group" aria-label="Appearance">${[['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button type="button" data-action="theme" data-value="${v}" aria-pressed="${theme === v}">${l}</button>`).join('')}</div>`;
let scoreOf = () => 0;
// main.js registers the scorer so views can show a session's score without holding the question bank.
export function setScorer(fn) { scoreOf = fn; }

// App shell: a top tab bar on desktop that becomes a bottom tab bar on phones. Session screens (welcome, quiz) render without it.
export function renderShell(active, content, { reviewCount = 0 } = {}) {
  const item = (key, label, act, iconName, extra = '') => `<li><button type="button" class="nav-item${active === key ? ' is-active' : ''}" data-action="${act}"${active === key ? ' aria-current="page"' : ''}>${icon(iconName, 22)}<span class="nav-label">${label}</span>${extra}</button></li>`;
  const badge = reviewCount ? `<span class="badge mono"><span class="visually-hidden">, </span>${reviewCount}<span class="visually-hidden"> to review</span></span>` : '';
  return `<div class="shell"><header class="topbar"><div class="topbar-inner"><span class="brand">${mark(26)}<span class="brand-text"><strong>Final review</strong><small class="mono">CIS 4100 · Ch 7–11</small></span></span>
    <nav class="tabs" aria-label="Main"><ul class="nav-list">${item('today', 'Today', 'library', 'today')}${item('chapters', 'Chapters', 'chapters', 'chapters')}${item('progress', 'Progress', 'progress', 'history')}${item('review', 'Review', 'review-list', 'review', badge)}${item('settings', 'Settings', 'settings', 'settings')}</ul></nav></div></header>
    <div class="content">${content}</div></div>`;
}

// Welcome (first visit): one line of context, one action, and a plain list of what the final covers.
export function renderStart(progress = {}, chapters = [], questions = [], { theme = 'system' } = {}) {
  const resume = progress.active;
  const covered = chapters.length ? `<section class="card covered" aria-labelledby="covered-title"><div class="covered-head"><h2 id="covered-title">What’s covered</h2><span class="mono muted small">${questions.length} questions</span></div>
      <ol class="plain covered-list">${chapters.map((c, i) => `<li style="--i:${i}"><span class="mono covered-num" aria-hidden="true">${String(c.number).padStart(2, '0')}</span><span class="covered-text"><strong><span class="visually-hidden">Chapter ${c.number}: </span>${escape(c.title)}</strong><span class="muted small">${escape(c.subtitle || '')}</span></span><span class="mono muted small covered-count">${questions.filter(q => q.chapter === c.number).length}</span></li>`).join('')}</ol></section>` : '';
  return `<section class="welcome"><header class="welcome-top"><span class="brand">${mark()}<strong>Final review</strong></span>${themeSwitch(theme)}</header>
    <div class="welcome-body"><div class="invite"><h1 tabindex="-1">Ready for your final?</h1><p class="lede">CIS 4100 · Chapters 7–11 · Final on ${escape(examWords({ month: 'long', day: 'numeric' }))}</p>
      <div class="actions">${action(resume ? 'Resume session' : 'Start studying', resume ? 'resume' : 'library', 'primary large')}${resume ? action('Open Today', 'library', 'link') : ''}</div></div>
      ${covered}</div></section>`;
}

function chapterCard(c) {
  return `<li><button type="button" class="card chapter-card" data-action="chapter" data-value="${c.number}"><span class="card-top"><span class="mono eyebrow" data-num="${String(c.number).padStart(2, '0')}">Chapter ${c.number}</span><span class="pct">${c.readiness}%</span></span>
    <strong class="card-title">${escape(c.title)}</strong>${bar(c)}<span class="muted small">${summary(c)}</span><span class="small card-note">${escape(c.note)}</span></button></li>`;
}
function recentList(progress, now) {
  const recent = [...progress.history].reverse().slice(0, 3);
  if (!recent.length) return '<p class="muted empty">Finished sessions show up here with their scores.</p>';
  return `<ul class="plain">${recent.map(s => `<li class="recent-item"><span class="recent-text"><strong>${escape(s.label)}</strong><span class="muted small">${ago(s.finished, now)} · ${plural(s.items.length, 'question')}</span></span><button type="button" class="score-link mono" data-action="history" data-value="${escape(s.id)}" aria-label="View results for ${escape(s.label)}, ${scoreOf(s)} of ${s.items.length}">${scoreOf(s)}/${s.items.length}</button></li>`).join('')}</ul>`;
}

// Today as a study desk: the next session on the left with three ways to switch, and this week on the right.
export function renderLibrary(chapters, questions, progress, { prefs = {}, now = Date.now(), examAt = null, quizCount = 0 } = {}) {
  const total = counts(questions, progress), plan = todayPlan(chapters, questions, progress), active = progress.active;
  const exam = examCountdown(prefs.examDate, now), st = streak(questions, progress, now), week = weekDays(questions, progress, now), gained = correctThisWeek(questions, progress, now);
  const answered = total.correct + total.review, cards = chapterCards(chapters, questions, progress);
  const weakest = cards.flatMap(c => c.topics.filter(t => t.review).map(t => ({ ...t, chapter: c.number }))).sort((a, b) => b.review - a.review || a.readiness - b.readiness)[0];
  const hour = new Date(now).getHours(), greeting = hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
  const session = active ? `<section class="card desk-session" aria-labelledby="today-title"><span class="kicker">In progress · question ${active.index + 1} of ${active.items.length}</span>
      <h2 id="today-title">${escape(active.label)}</h2><p class="desk-detail">Your answers so far are saved.</p>
      <div class="actions">${action('Resume session', 'resume', 'primary large')}</div></section>`
    : `<section class="card desk-session" aria-labelledby="today-title"><span class="kicker">Your next session · ${plural(plan.total || 10, 'question')} · about ${Math.max(2, Math.round((plan.total || 10) * 1.2))} min</span>
      <h2 id="today-title">${escape(plan.title)}</h2>
      <p class="desk-detail">${plan.review.length ? `<span class="review-text strong">${plan.review.length} to review</span> from ${escape(plan.reviewTopics.slice(0, 3).join(', '))}` : ''}${plan.review.length && plan.fresh ? ' · ' : ''}${plan.fresh ? `<span class="accent-text strong">${plan.fresh} new</span> ${plan.focus ? `from Chapter ${plan.focus.number}` : 'across all five chapters'}` : ''}${!plan.total ? 'Every question answered correctly. Keep it fresh with a mix.' : ''}</p>
      <div class="actions">${plan.total ? action('Start session', 'today', 'primary large') : action('Mixed practice', 'mixed', 'primary large')}</div></section>`;
  const tile = (act, count, tone, title, note) => `<button type="button" class="card desk-tile" data-action="${act}"><span class="count-chip mono ${tone}">${count}</span><strong>${title}</strong><span class="muted small">${note}</span></button>`;
  const studiedDays = week.filter(d => d.studied).length;
  return `<div class="page desk"><div class="desk-main"><h1 tabindex="-1">${greeting}</h1>${session}
      ${quizCount?`<section class="card quiz-entry"><div><strong>Past quiz questions come first</strong><p class="muted small">Your normal sessions now favor the ${quizCount} slide-checked past quiz questions. Extra practice fills out coverage, including Chapter 7.</p></div>${action('Sources & recall','quizzes','link')}</section>`:''}
      <div class="desk-tiles">${(() => { const sum = reviewSummary(questions, progress, now, examAt), any = sum.learning + sum.getting + sum.solid; return tile('review-list', sum.due || (any ? 'Up to date' : 'All clear'), sum.due ? 'chip-review' : 'chip-plain', 'Smart review', sum.due ? `${plural(sum.due, 'question')} due now` : any ? 'Nothing due right now' : 'Nothing to fix yet'); })()}${tile('chapters', chapters.length, 'chip-accent', 'Pick a chapter', weakest ? `Weakest: ${escape(weakest.topic)}` : 'Or a single topic')}${tile('mock', 20, 'chip-plain', 'Mock test', 'Answers at the end')}</div></div>
    <aside class="card desk-side" aria-label="This week">
      <section class="side-block" aria-labelledby="week-title"><h2 id="week-title">This week${st.days >= 2 ? ` · ${st.days}-day streak` : ''}</h2>
        <ol class="plain week" aria-label="Days studied this week">${week.map(d => `<li aria-label="${d.name}${d.today ? ', today' : ''}: ${d.studied ? 'studied' : d.future ? 'coming up' : d.today ? 'not yet' : 'no study'}"><span class="day-dot${d.studied ? ' is-done' : ''}${d.today && !d.studied ? ' is-today' : ''}" aria-hidden="true"></span><span class="mono day-letter" aria-hidden="true">${d.letter}</span></li>`).join('')}</ol>
        <p class="muted small">${studiedDays ? `Studied ${plural(studiedDays, 'day')} this week.` : 'Answer one question today to start a streak.'}</p></section>
      <section class="side-block" aria-labelledby="ready-title"><div class="side-head"><h2 id="ready-title">Readiness</h2>${gained ? `<span class="gain">+${gained} correct this week</span>` : ''}</div>
        ${answered ? `<strong class="side-big">${total.readiness}%</strong>${bar(total)}<span class="muted small">${total.correct} correct · ${total.review} to review · ${total.unseen} unseen</span>` : '<p class="muted small">Your readiness appears here after your first session.</p>'}
        ${action('See progress', 'progress', 'link')}</section>
      <section class="side-block side-row" aria-labelledby="exam-title"><h2 id="exam-title">Final exam</h2>${exam && exam.days >= 0 ? `<span><strong>${exam.days === 0 ? 'Today' : exam.days === 1 ? 'Tomorrow' : `${exam.days} days`}</strong><span class="muted"> · ${escape(exam.label)}</span></span>` : '<span class="muted">Finished</span>'}</section>
    </aside></div>`;
}

export function renderProgress(chapters, questions, progress, { prefs = {}, now = Date.now() } = {}) {
  const total = counts(questions, progress), cards = chapterCards(chapters, questions, progress), ft = firstTry(questions, progress), st = streak(questions, progress, now), exam = examCountdown(prefs.examDate, now), gained = correctThisWeek(questions, progress, now);
  const answered = total.correct + total.review;
  return `<div class="page progress"><header class="page-head"><div><h1 tabindex="-1">Progress</h1></div><p class="muted head-summary">${answered ? `${answered} of ${total.total} questions answered` : 'Nothing answered yet'}</p></header>
    <div class="row"><section class="card ready-card" aria-labelledby="ready-title"><div class="side-head"><h2 id="ready-title">Readiness</h2>${gained ? `<span class="gain">+${gained} correct this week</span>` : ''}</div><div class="ready-body">${ring(total)}${legend(total)}</div><p class="muted small">Readiness is the share of all ${total.total} questions whose latest answer is correct.</p></section>
      <div class="stat-grid">
        <section class="card stat" aria-label="First-try accuracy"><span class="muted">First-try accuracy</span><strong class="stat-value">${ft.answered ? `${ft.rate}%` : '–'}</strong><span class="muted small">${ft.answered ? `${ft.correct} of ${ft.answered} right the first time` : 'Appears after your first answers'}</span></section>
        <section class="card stat" aria-label="Study streak"><span class="muted">Study streak</span><strong class="stat-value">${st.days} <small>${st.days === 1 ? 'day' : 'days'}</small></strong><span class="muted small">${st.today ? 'You studied today' : st.days ? `Practice today to make it ${st.days + 1}` : 'Answer a question to start one'}</span></section>
        <section class="card stat" aria-label="Final exam"><span class="muted">Final exam</span>${exam && exam.days >= 0 ? `<strong class="stat-value">${exam.days} <small>${exam.days === 1 ? 'day' : 'days'}</small></strong><span class="muted small">${escape(exam.label)}</span>` : `<strong class="stat-empty">Finished</strong><span class="muted small">${escape(examWords({ month: 'long', day: 'numeric' }))}</span>`}</section>
        <section class="card stat" aria-label="Answered"><span class="muted">Answered</span><strong class="stat-value">${answered} <small>of ${total.total}</small></strong><span class="muted small">${total.unseen} still unseen</span></section></div></div>
    <section class="block" aria-labelledby="by-chapter"><div class="block-head"><h2 id="by-chapter">By chapter</h2></div>
      <ul class="plain card chapter-lines">${cards.map(c => `<li><button type="button" class="chapter-line" data-action="chapter" data-value="${c.number}"><span class="mono muted">${String(c.number).padStart(2, '0')}</span><span class="line-title"><strong>${escape(c.title)}</strong><span class="muted small">${summary(c)}</span></span>${bar(c)}<span class="pct">${c.correct + c.review ? `${c.readiness}%` : 'New'}</span></button></li>`).join('')}</ul></section>
    <section class="card list-card" aria-labelledby="recent-title"><div class="block-head"><h2 id="recent-title">Recent sessions</h2>${progress.history.length ? action('All history', 'history-list', 'link') : ''}</div>${recentList(progress, now)}</section></div>`;
}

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
      <span class="rv-main"><span class="rv-q">${escape(q.prompt)}</span><span class="rv-meta muted small">Ch ${q.chapter} · ${escape(q.topic)}${s.lapses ? ` · missed ${s.lapses}×` : ''}${extra}</span></span>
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
export function renderMissSheet(chapters, questions, progress, { now = Date.now(), examAt = null } = {}) {
  const states = reviewStates(questions, progress, now, examAt);
  const missed = questions.filter(q => { const s = states.get(q.id); return s.lapses > 0 && s.stage !== 'solid'; });
  const lastWrong = q => [...(progress.attempts?.[q.id] || [])].reverse().find(a => !a.correct && Number.isInteger(a.pick));
  const groups = [...Map.groupBy(missed, q => q.chapter)].sort((a, b) => a[0] - b[0]);
  return `<div class="page miss-sheet"><header class="sheet-head"><div><p class="eyebrow">CIS 4100 · final review</p><h1 tabindex="-1">Miss sheet</h1><p class="muted">${plural(missed.length, 'question')} you have missed and not yet made solid · ${new Date(now).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p></div>
      <div class="actions no-print">${action('Print', 'print-now', 'primary')}${action('Back to Review', 'review-list', 'outline')}</div></header>
    ${missed.length ? groups.map(([ch, qs]) => `<section class="sheet-chapter"><h2>Chapter ${ch} · ${escape(chapters.find(c => c.number === ch)?.title || '')}</h2><ol class="sheet-list">${qs.map(q => { const w = lastWrong(q); return `<li><p class="sheet-meta mono">${q.id} · ${escape(q.topic)} · missed ${states.get(q.id).lapses}×</p><p class="sheet-q">${escape(q.prompt)}</p>
        <p><strong>Answer:</strong> ${escape(q.choices[q.answer])}</p>${w ? `<p><strong>You chose:</strong> ${escape(q.choices[w.pick])}${q.whyNot?.[w.pick] ? ` — ${escape(q.whyNot[w.pick])}` : ''}</p>` : ''}<p class="sheet-why">${escape(q.explanation)}</p><p class="sheet-ref mono">${escape(q.reference)}</p></li>`; }).join('')}</ol></section>`).join('')
      : '<p class="card empty-card">No misses to print yet.</p>'}</div>`;
}

export function renderChapters(chapters, questions, progress, {quizCount=0}={}) {
  return `<div class="page"><header class="page-head"><div><p class="eyebrow">Chapters 7–11</p><h1 tabindex="-1">Chapters</h1></div><p class="muted head-summary">Open a chapter to see its topics and every question.</p></header>
    ${quizCount?`<section class="card quiz-entry"><div><strong>Past quiz questions are included</strong><p class="muted small">Chapter practice favors original quiz questions automatically. Chapter 7 uses extra practice until its quiz is available.</p></div>${action('Sources & recall','quizzes','link')}</section>`:''}
    <ul class="plain chapter-grid">${chapterCards(chapters, questions, progress).map(chapterCard).join('')}</ul></div>`;
}

export function renderChapter(chapter, questions, progress) {
  const card = chapterCards([chapter], questions, progress)[0], pool = questions.filter(q => q.chapter === chapter.number);
  const started = t => t.correct + t.review > 0 ? 1 : 0;
  const topics = [...card.topics].sort((a, b) => b.review - a.review || started(b) - started(a) || a.readiness - b.readiness);
  const misses = pool.filter(q => cellState(q, progress) === 'review');
  const label = { correct: 'Correct', review: 'To review', unseen: 'Unseen' };
  const cell = q => { const s = cellState(q, progress), f = progress.flags.includes(q.id); return `<span class="qcell q-${s}${f ? ' flagged' : ''}" title="${q.id} · ${label[s]}${f ? ' · Flagged' : ''}"></span>`; };
  return `<div class="page chapter-page"><nav class="crumbs" aria-label="Breadcrumb"><ol><li>${action('Chapters', 'chapters', 'link')}</li><li aria-hidden="true">/</li><li><span aria-current="page">Chapter ${chapter.number}</span></li></ol></nav>
    <header class="card chapter-hero"><div class="hero-text"><p class="eyebrow mono">Chapter ${chapter.number} · ${plural(card.total, 'question')} · ${plural(card.topics.length, 'topic')}</p><h1 tabindex="-1">${escape(chapter.title)}</h1><p class="lede">${escape(chapter.subtitle || '')}</p>
      <div class="hero-progress"><div class="hero-line"><strong>${card.readiness}% ready</strong><span class="muted">${summary(card)}</span></div>${bar(card, 'thick')}</div></div>
      <div class="actions">${action(`Practice chapter · ${Math.min(10, card.total)}`, 'chapter-practice', 'primary large', chapter.number, 'data-nav')}${card.review ? action(`Review ${plural(card.review, 'miss', 'misses')}`, 'chapter-missed', 'ghost large', chapter.number, 'data-nav') : ''}</div></header>
    <div class="row top">
      <section class="card topics-card" aria-labelledby="topics-title"><div class="block-head pad"><h2 id="topics-title">Topics</h2><span class="muted small">Weakest first</span></div>
        <ul class="plain topics">${topics.map(t => `<li class="topic-row"><span class="topic-main"><strong>${escape(t.topic)}</strong><span class="muted small">${summary(t)}</span></span>${bar(t)}${action(`Practice ${t.total}`, 'topic', 'outline', `${chapter.number}:${t.topic}`, `data-nav aria-label="Practice ${escape(t.topic)}, ${plural(t.total, 'question')}"`)}</li>`).join('')}</ul></section>
      <div class="side-col"><section class="card map-card" aria-labelledby="map-title"><h2 id="map-title">Question map</h2><p class="muted small">One square per question, by topic</p>
        ${card.topics.map(t => `<div class="map-topic"><span class="mono muted small">${escape(t.topic)}</span><div class="qgrid" role="img" aria-label="${escape(t.topic)}: ${summary(t)}">${pool.filter(q => q.topic === t.topic).map(cell).join('')}</div></div>`).join('')}
        <p class="legend"><span><span class="swatch s-correct"></span>Correct</span><span><span class="swatch s-review"></span>To review</span><span><span class="swatch s-unseen"></span>Unseen</span><span><span class="swatch s-unseen flag-dot"></span>Flagged</span></p></section>
        <section class="card list-card" aria-labelledby="miss-title"><h2 id="miss-title">To review in this chapter</h2>${misses.length ? `<ul class="plain">${misses.slice(0, 5).map(q => `<li class="miss-item"><span class="miss-text"><span class="mono small review-text">${escape(q.topic)} · ${q.id}</span><span>${escape(q.prompt)}</span></span>${action('Retry', 'retry-one', 'outline', q.id, `aria-label="Retry ${q.id}"`)}</li>`).join('')}</ul>` : '<p class="muted empty">Nothing to review here yet.</p>'}</section></div></div></div>`;
}

export function renderHistory(progress) {
  const list = [...progress.history].reverse();
  return `<div class="page"><header class="page-head"><div><p class="eyebrow">Finished sessions</p><h1 tabindex="-1">History</h1></div><p class="muted head-summary">${plural(list.length, 'session')}</p></header>
    <section class="card list-card">${list.length ? `<ul class="plain">${list.map(s => `<li class="recent-item"><span class="recent-text"><strong>${escape(s.label)}</strong><span class="muted small">${new Date(s.finished).toLocaleString()} · ${plural(s.items.length, 'question')}</span></span><span class="mono score-pill">${scoreOf(s)}/${s.items.length}</span>${action('View results', 'history', 'outline', s.id)}</li>`).join('')}</ul>` : '<p class="muted empty">No finished sessions yet.</p>'}</section></div>`;
}

// Settings as grouped rows: one line per setting, value on the right, changes apply instantly (main.js shows a toast with Undo).
export function renderSettings({ progress, questions, storage, prefs, backups = [], archived = 0, canVibrate = false }) {
  const select = (id, label, value, options) => `<li class="set-row"><label for="${id}">${label}</label><span class="set-control"><select id="${id}" data-pref>${options.map(([v, t]) => `<option value="${v}"${String(v) === String(value) ? ' selected' : ''}>${t}</option>`).join('')}</select></span></li>`;
  const toggle = (key, label) => { const on = key === 'vibrate' ? prefs.vibrate === true : prefs[key] !== false; return `<li class="set-row"><button type="button" class="switch-row" role="switch" aria-checked="${on}" data-action="toggle-pref" data-value="${key}"><span class="set-text"><span>${label}</span></span><span class="switch" aria-hidden="true"><span></span></span></button></li>`; };
  const theme = prefs.theme || 'system';
  const swatch = (v, name) => `<button type="button" class="theme-card" role="radio" aria-checked="${theme === v}" data-action="theme" data-value="${v}"><span class="theme-preview tp-${v}" aria-hidden="true"><span class="tp-card"></span><span class="tp-line tp-accent"></span><span class="tp-line"></span><span class="tp-button"></span></span><span>${name}</span></button>`;
  const when = t => new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  return `<div class="page settings"><header class="page-head"><div><h1 tabindex="-1">Settings</h1></div></header>
    <section class="card save-health save-${storage.tone}" aria-label="Saving"><span class="health-dot" aria-hidden="true"></span><span class="set-text"><strong>${escape(storage.title || storage.summary)}</strong><span class="muted small">${escape(storage.line || '')}</span></span></section>
    ${storage.tone === 'ok' ? '' : `<p class="muted small save-detail">${escape(storage.summary)}</p>`}
    <section class="set-group" aria-labelledby="g-study"><h2 id="g-study">Study</h2><ul class="plain card set-list">
      ${select('length', 'Practice length', prefs.length, [[10, '10 questions'], [20, '20 questions'], [40, '40 questions'], ['all', 'All available']])}
      ${select('mock-length', 'Mock length', prefs.mockLength, [[20, '20 questions'], [40, '40 questions'], ['all', 'All available']])}
      ${select('minutes', 'Mock timer', prefs.minutes, [[0, 'Off'], [15, '15 minutes'], [30, '30 minutes'], [60, '60 minutes']])}
      <li class="set-row"><span class="set-label">Final exam</span><span class="muted">${escape(examWords({ weekday: 'long', month: 'long', day: 'numeric' }))}</span></li></ul></section>
    <section class="set-group" aria-labelledby="g-look"><h2 id="g-look">Appearance</h2><div class="card theme-picker" role="radiogroup" aria-labelledby="g-look">${swatch('system', 'Auto')}${swatch('light', 'Light')}${swatch('dark', 'Dark')}</div></section>
    <section class="set-group" aria-labelledby="g-answer"><h2 id="g-answer">While answering</h2><ul class="plain card set-list">
      ${toggle('keyHints', 'Show keyboard hints')}${toggle('celebrate', 'Celebrate correct answers')}${canVibrate ? toggle('vibrate', 'Vibrate on check') : ''}</ul></section>
    <section class="set-group" aria-labelledby="g-data"><h2 id="g-data">Your data</h2><div class="card data-card">
      <div class="data-row"><span class="set-text"><strong>Backup</strong><span class="muted small">Save your progress to a file, or restore one.</span></span>
        <span class="data-actions">${action('Export', 'export', 'outline')}<label class="button outline file-button">Import<input id="import-progress" class="file-input" type="file" accept=".json,application/json"></label></span></div>
      ${storage.retry ? `<div class="data-row"><span class="set-text"><strong>Saving paused</strong><span class="muted small">Recent answers are only in memory.</span></span>${action('Try again', 'retry-storage', 'outline')}</div>` : ''}
      ${storage.adopt ? `<div class="data-row"><span class="set-text"><strong>Unreadable save</strong><span class="muted small">Kept untouched until you start a new one.</span></span>${action('Start new save…', 'adopt', 'outline')}</div>` : ''}
      ${backups.length ? `<details class="data-row copies"><summary><span class="set-text"><strong>Earlier save copies</strong><span class="muted small">${backups.length} kept automatically</span></span><span class="chev-down" aria-hidden="true">${icon('chevron', 16)}</span></summary>
        <ul class="plain copy-list">${backups.map(b => `<li><span>${escape(when(b.at))}<span class="muted small"> · ${Math.max(1, Math.round(b.size / 1024))} KB</span></span>${action('Export', 'export-backup', 'link', b.name, `aria-label="Export copy from ${escape(when(b.at))}"`)}</li>`).join('')}</ul></details>` : ''}
      ${archived ? `<div class="data-row"><span class="set-text"><strong>Midterm archive</strong><span class="muted small">${archived} earlier ${archived === 1 ? 'session is' : 'sessions are'} kept in your backups.</span></span></div>` : ''}
    </div></section>
    <section class="set-group" aria-labelledby="g-reset"><h2 id="g-reset">Reset</h2><div class="card data-card"><div class="data-row"><span class="set-text"><strong>Reset finals progress</strong><span class="muted small">Clears answers, sessions and flags in this browser.</span></span>${action('Reset…', 'reset', 'danger')}</div></div></section></div>`;
}

function segment(item, bank, { mock, current }) {
  const q = bank.get(item.id), state = mock ? item.checked || item.draft !== null ? 'saved' : item.skipped ? 'skip' : '' :
    item.checked ? item.pick === q.answer ? 'ok' : 'bad' : item.skipped ? 'skip' : '';
  return `<li class="seg ${state}${current ? ' current' : ''}${item.flag ? ' flagged' : ''}"></li>`;
}
export function renderQuiz(session, question, { bank = null, similar = null, fresh = false, whyOpen = false, prefs = {} } = {}) {
  const follow = session.followUp, item = follow || session.items[session.index], feedback = item.checked && (!session.mock || follow);
  const selected = follow ? item.draft ?? item.pick : session.draft ?? item.draft ?? item.pick, last = session.index === session.items.length - 1;
  const wrong = feedback && item.pick !== question.answer, celebrate = prefs.celebrate !== false;
  const choices = item.order.map((choice, position) => {
    const correct = feedback && choice === question.answer, mine = feedback && choice === item.pick, bad = mine && !correct;
    const badge = question.type === 'true-false' ? question.choices[choice][0] : 'ABCD'[position];
    const why = bad && question.whyNot?.[choice];
    return `<li class="${correct ? 'is-correct' : ''}${bad ? ' is-wrong' : ''}${correct && mine && celebrate ? ' celebrate' : ''}"><button class="choice" type="button" data-action="pick" data-value="${choice}" aria-pressed="${selected === choice}" ${feedback ? 'disabled' : ''}${why ? ' aria-describedby="why-not"' : ''}>
      <span class="choice-key mono" aria-hidden="true">${badge}</span><span class="choice-body">${correct || bad ? `<span class="answer-status">${icon(correct ? 'check' : 'close', 15)}${correct ? (mine ? 'Your answer · Correct' : 'Correct answer') : 'Your answer · Incorrect'}</span>` : ''}<span class="choice-text">${escape(question.choices[choice])}</span>${why ? `<span class="why-not" id="why-not">${escape(why)}</span>` : ''}</span>
      <span class="choice-mark" aria-hidden="true">${icon(bad ? 'close' : 'check', 14)}</span></button></li>`;
  }).join('');
  const strip = bank ? `<ol class="segments" aria-hidden="true">${session.items.map((i, n) => segment(i, bank, { mock: session.mock, current: n === session.index })).join('')}</ol>` : '<span></span>';
  // A short milestone note under the progress bar: halfway and the last question.
  const total = session.items.length, done = session.items.filter(i => i.checked).length;
  const right = bank && !session.mock ? session.items.filter(i => i.checked && i.pick === bank.get(i.id).answer).length : null;
  const milestone = follow || total < 4 ? '' : session.index === total - 1 ? 'Last question' : session.index === Math.floor(total / 2) ? 'Halfway there' : '';
  const note = milestone ? `<p class="rail-note">${milestone}${right !== null && done ? ` · ${right} of ${done} correct so far` : ''}</p>` : '';
  const keys = question.type === 'true-false' ? 'T or F' : 'A–D';
  const hint = !feedback && prefs.keyHints !== false ? `<p class="key-hint muted small">Press ${keys} (or 1–${item.order.length}) to choose, Enter to ${session.mock ? 'save' : 'check'}.</p>` : '';
  // Optional confidence: a correct answer marked "Guess" counts in the score but not toward making the question solid.
  const confidence = !feedback && !session.mock ? `<div class="confidence" role="group" aria-label="How sure are you? Optional"><span class="muted small">How sure?</span>${[['sure', 'Sure'], ['unsure', 'Unsure'], ['guess', 'Guess']].map(([v, l]) => `<button type="button" class="conf-chip" data-action="conf" data-value="${v}" aria-pressed="${item.conf === v}">${l}</button>`).join('')}</div>` : '';
  const isRepeat = follow?.kind === 'repeat', repeatQueued = !follow && (session.repeats || []).some(r => r.id === item.id && !r.done);
  const subline = wrong ? (repeatQueued ? 'Marked above. You’ll see this one again in a few questions.' : 'Your choice and the correct answer are marked above.')
    : item.conf === 'guess' ? 'Right, but you guessed. It will come back for another look.' : isRepeat ? 'Fixed. It moves up in your review.' : follow ? 'That idea is landing.' : 'Saved to your map as correct.';
  let bottom;
  if (feedback) bottom = `<div class="feedback sheet${wrong ? ' is-wrong' : ' is-right'}${whyOpen ? ' is-open' : ''}" tabindex="-1" role="region" aria-label="Feedback">
      <button type="button" class="sheet-handle" data-action="why" aria-expanded="${whyOpen}" aria-controls="why-panel" aria-label="${whyOpen ? 'Hide the explanation' : 'Show the explanation'}"><span></span></button>
      <div class="sheet-inner"><div class="sheet-row"><span class="verdict-icon" aria-hidden="true">${icon(wrong ? 'close' : 'check', 22)}</span>
      <div class="verdict" role="status"><h2>${wrong ? 'Not quite.' : 'Correct.'}</h2><p class="muted">${subline}</p></div>
      <div class="sheet-actions lesson-actions">${wrong && similar && !follow ? action('Try a similar one', 'similar', 'outline') : ''}<button type="button" class="button primary" data-action="next">${follow && !isRepeat ? `Back to question ${session.index + 1}` : 'Continue'}</button></div></div>
      <button type="button" class="why-toggle" data-action="why" aria-expanded="${whyOpen}" aria-controls="why-panel">Why?${icon('chevron', 16)}</button>
      <div class="why-wrap"><div class="why-body" id="why-panel"><p>${escape(question.explanation)}</p><p class="mono muted small">Source · Chapter ${question.chapter} · ${escape(question.reference)}</p></div></div>
      ${wrong && !follow && !similar ? '<p class="muted small no-similar">No similar question in the bank yet. This one stays on your review list.</p>' : ''}</div></div>`;
  else if (follow) bottom = `<div class="bar-bottom"><div class="bar-inner lesson-actions">${action(isRepeat ? 'Skip this question' : `Back to question ${session.index + 1}`, 'leave-follow', 'ghost')}<span class="spacer"></span><button type="button" class="button primary" data-action="next" ${selected === null ? 'disabled' : ''}>Check answer</button></div></div>`;
  else if (session.mock) bottom = `<div class="bar-bottom"><div class="bar-inner lesson-actions">${session.index > 0 ? action('Back', 'previous', 'ghost') : ''}${item.checked ? '' : action('Skip', 'skip', 'ghost')}<span class="spacer"></span>${action('Submit mock', 'submit', 'outline')}<button type="button" class="button primary" data-action="next">${last ? 'Save' : 'Save & next'}</button></div></div>`;
  else bottom = `<div class="bar-bottom"><div class="bar-inner lesson-actions">${action('End session…', 'submit', 'ghost')}<span class="spacer"></span>${session.index > 0 ? action('Back', 'previous', 'ghost') : ''}${action('Skip', 'skip', 'ghost')}<button type="button" class="button primary check-button" data-action="next" ${selected === null ? 'disabled' : ''}>Check answer</button></div></div>`;
  const nav = session.mock && !follow ? `<details class="navigator card"><summary>All questions</summary><p class="muted small">Answers stay editable until you submit.</p>
      <div class="actions">${action('Next unanswered', 'next-unanswered', 'outline')}${action('Next flagged', 'next-flagged', 'outline')}</div><div class="question-grid">${session.items.map((i, n) => {
        const state = i.checked ? 'Saved' : i.draft !== null ? 'Selected' : i.skipped ? 'Skipped' : 'Unanswered';
        return `<button class="nav-question ${n === session.index ? 'current' : ''}" type="button" data-action="goto" data-value="${n}"${n === session.index ? ' aria-current="step"' : ''}>${n + 1}<small>${state}${i.flag ? ' · Flagged' : ''}</small></button>`;
      }).join('')}</div></details>` : '';
  return `<section class="lesson${fresh ? ' enter' : ''}${session.mock ? ' is-mock' : ''}"><header class="lesson-rail"><div class="rail-inner">
      <button type="button" class="icon-button" data-action="exit" aria-label="Save and exit">${icon('close', 20)}</button>${strip}<span class="count mono">${session.index + 1} of ${total}</span>
      ${follow ? '<span class="rail-spacer"></span>' : `<button type="button" class="button ghost flag-button" data-action="flag" aria-pressed="${item.flag}">${icon('flag', 18, item.flag ? 'fill="currentColor"' : '')}${item.flag ? 'Flagged' : 'Flag'}</button>`}</div>${note}</header>
    <div class="lesson-main">${isRepeat ? '<p class="follow-note">Try again · you missed this one earlier in this session. It doesn’t count toward your score.</p>' : follow ? `<p class="follow-note">Similar question · not part of this session’s score. Your place is saved at question ${session.index + 1}.</p>` : ''}
      <div class="lesson-body"><p class="chips">${question.quizSource ? `<span class="chip mono">Original quiz · Question ${question.quizSource.question}${question.quizSource.wording==='formula-transcribed'?' · formula restored':''}</span>` : ''}<span class="chip mono">Chapter ${question.chapter} · ${escape(question.topic)}</span><span class="chip mono">${question.type === 'true-false' ? 'True / False' : 'Single answer'}</span>${session.mock && !follow ? '<span class="chip mono">Mock</span>' : ''}<span id="timer" class="chip mono timer" role="timer" aria-label="Time remaining"></span></p>
      <h1 tabindex="-1">${escape(question.prompt)}</h1><ul class="plain choices" aria-label="Answers">${choices}</ul>${confidence}${hint}</div>${nav}</div>
    ${bottom}</section>`;
}

export function renderResults(result, recommendation, label = 'Session complete', { progress = null, chapters = [], questions = [], session = null } = {}) {
  const missed = result.entries.filter(e => e.status === 'answered' && !e.correct), answered = result.entries.filter(e => e.status === 'answered');
  const notReached = result.entries.filter(e => e.pick === null && !e.shown).length, share = result.total ? result.correct / result.total : 0;
  const r = 70, circ = 2 * Math.PI * r;
  const scoreRing = `<svg class="ring score-ring" width="168" height="168" viewBox="0 0 168 168" role="img" aria-label="${result.correct} of ${result.total} correct"><circle cx="84" cy="84" r="${r}" class="ring-track"/>${result.correct ? `<circle cx="84" cy="84" r="${r}" class="ring-correct" stroke-linecap="round" stroke-dasharray="${(share * circ).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 84 84)"/>` : ''}<text x="84" y="92" text-anchor="middle" class="ring-value big">${result.correct}/${result.total}</text><text x="84" y="116" text-anchor="middle" class="ring-label">correct</text></svg>`;
  const heading = !answered.length ? 'Nothing was answered' : !missed.length ? 'Everything you answered is correct' : missed.length === 1 ? 'Good work. One to fix.' : `${plural(missed.length, 'question')} to fix`;
  const strip = `<ol class="segments big" aria-hidden="true">${result.entries.map(e => `<li class="seg ${e.status === 'answered' ? e.correct ? 'ok' : 'bad' : e.status === 'skipped' ? 'skip' : ''}"></li>`).join('')}</ol>`;
  const extras = session?.followUps || [], similars = extras.filter(f => f.kind !== 'repeat'), looks = extras.filter(f => f.kind === 'repeat');
  const extraBits = [similars.length && `${plural(similars.length, 'similar question')} (${similars.filter(f => f.correct).length} right)`, looks.length && `${plural(looks.length, 'retried miss', 'retried misses')} (${looks.filter(f => f.correct).length} fixed)`].filter(Boolean);
  // Smart review movement: compare each question's stage before the session with now.
  const rank = { unseen: 0, known: 3, learning: 0, getting: 1, solid: 2 };
  const stagesBefore = session?.before?.stages || {}, movedIds = Object.keys(stagesBefore);
  const nowStage = id => reviewState(progress?.attempts?.[id]).stage;
  const up = movedIds.filter(id => ['learning', 'getting'].includes(stagesBefore[id]) && rank[nowStage(id)] > rank[stagesBefore[id]]).length;
  const down = movedIds.filter(id => nowStage(id) === 'learning' && stagesBefore[id] !== 'learning').length;
  const moves = progress && (up || down) ? [up && `${up} moved up`, down && `${down} back to learning`].filter(Boolean).join(' · ') : '';
  const follows = extraBits.length || moves ? `<p class="muted small">${moves ? `Smart review: ${moves}. ` : ''}${extraBits.length ? `You also did ${extraBits.join(' and ')}, not part of this score.` : ''}</p>` : '';
  let next;
  if (recommendation?.single) next = `<div class="next-text"><p class="eyebrow accent-text">Next step · ${escape(recommendation.topic)}</p><h2 id="next-title">Retry the ${plural(missed.length, 'question')} you missed</h2><p>You missed ${recommendation.missed} of ${recommendation.total} ${escape(recommendation.topic)} questions.</p></div>
      <div class="actions">${action(`Retry ${missed.length} missed`, 'retry', 'primary large')}${recommendation.conceptPool.length ? action('Try a fresh question on this idea', 'concept', 'ghost large') : ''}</div>`;
  else if (recommendation) next = `<div class="next-text"><p class="eyebrow accent-text">Next topic · Chapter ${recommendation.chapter}</p><h2 id="next-title">${escape(recommendation.topic)}</h2><p>You missed ${recommendation.missed} of ${recommendation.total} ${escape(recommendation.topic)} questions. ${recommendation.fresh ? `${plural(recommendation.pool.length, 'unseen question')} available.` : 'No unseen questions left on this topic, so you will revisit your misses.'}</p></div>
      <div class="actions">${action(`Practice ${recommendation.topic}`, 'follow-up', 'primary large')}${action(`Retry ${missed.length} missed`, 'retry', 'ghost large')}</div>`;
  else if (answered.length) next = `<div class="next-text"><h2 id="next-title">Keep it going</h2><p>Try a fresh mix across Chapters 7–11.</p></div><div class="actions">${action('Practice another 10', 'mixed', 'primary large')}</div>`;
  else next = `<div class="next-text"><h2 id="next-title">Start with a short mix</h2><p>Unanswered questions stay unseen on your map. They do not count as misses.</p></div><div class="actions">${action('Start mixed practice', 'mixed', 'primary large')}</div>`;
  const before = session?.before, touched = progress ? chapters.filter(ch => result.entries.some(e => e.question.chapter === ch.number)) : [];
  const overall = progress ? counts(questions, progress) : null;
  const change = touched.length ? `<section class="card ready-change" aria-labelledby="change-title"><div class="block-head"><h2 id="change-title">Readiness</h2><span>${before ? `<span class="muted">${Math.round(before.overall / overall.total * 100)}% →</span> ` : ''}<strong>${overall.readiness}%</strong></span></div>
      ${touched.map(ch => { const c = counts(questions.filter(q => q.chapter === ch.number), progress), b = before?.chapters?.[ch.number] ?? c.correct;
        return `<div class="change-row"><div class="hero-line small"><strong>Ch ${ch.number} · ${escape(ch.title)}</strong><span class="mono muted">${Math.round(b / c.total * 100)}% → ${c.readiness}%</span></div><span class="bar" aria-hidden="true"><span class="bar-correct" style="width:${(Math.min(b, c.correct) / c.total * 100).toFixed(1)}%"></span><span class="bar-gain" style="width:${(Math.max(0, c.correct - b) / c.total * 100).toFixed(1)}%"></span></span></div>`; }).join('')}
      <p class="muted small">${before ? 'Lighter segment = gained this session.' : 'Current readiness for the chapters in this session.'}</p></section>` : '';
  const review = result.entries.map(({ question: q, pick, correct, status }, n) => `<li><details${!correct && pick !== null && missed.length <= 3 ? ' open' : ''}><summary><span class="verdict-dot ${correct ? 'ok' : pick === null ? 'none' : 'bad'}" aria-hidden="true">${correct ? icon('check', 15) : pick === null ? '' : icon('close', 15)}</span><span class="review-head"><span class="mono muted small">Q${n + 1} · Ch ${q.chapter} · ${escape(q.topic)} · ${correct ? 'Correct' : pick === null ? status === 'skipped' ? 'Skipped' : 'Unanswered' : 'Incorrect'}</span><strong>${escape(q.prompt)}</strong></span></summary>
      <div class="review-body"><p>${pick !== null && !correct ? `<span class="muted">You chose</span> <strong>${escape(q.choices[pick])}</strong> · ` : ''}<span class="muted">Correct answer</span> <strong>${escape(q.choices[q.answer])}</strong></p>${!correct && pick !== null && q.whyNot?.[pick] ? `<p class="why-not">${escape(q.whyNot[pick])}</p>` : ''}<p>${escape(q.explanation)}</p><p class="mono muted small">Chapter ${q.chapter} · ${escape(q.reference)}</p></div></details></li>`).join('');
  return `<div class="page results"><div class="row">
      <section class="card score-card" aria-labelledby="score-title">${scoreRing}<div class="score-text"><p class="eyebrow">${escape(label)}</p><h1 id="score-title" class="visually-hidden" tabindex="-1">Session results</h1><h2 class="score-heading">${heading}</h2>
        <p class="muted">${missed.length} incorrect · ${result.unanswered} unanswered (${result.skipped} skipped${notReached ? `, ${notReached} not reached` : ''})</p>${strip}${follows}</div></section>${change}</div>
    <section class="card next-card" aria-labelledby="next-title">${next}</section>
    <section class="card review-card" aria-labelledby="review-title"><div class="block-head pad"><h2 id="review-title">Review all ${result.total} answers</h2><span class="muted small">${missed.length} missed</span></div><ol class="plain answer-review">${review}</ol></section>
    <div class="actions">${action('Back to Today', 'library', 'ghost')}</div></div>`;
}
