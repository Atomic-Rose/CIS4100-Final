import { examWords, escape, action, plural, bar, summary, ring, legend, studyPoolAction } from './components.js';
import { counts, chapterCards, todayPlan, firstTry, streak, examCountdown, ago, weekDays, correctThisWeek } from '../logic/dashboard.js';
import { reviewSummary } from '../logic/review.js';

function recentList(progress, now, scoreOf) {
  const recent = [...progress.history].reverse().slice(0, 3);
  if (!recent.length) return '<p class="muted empty">Finished sessions show up here with their scores.</p>';
  return `<ul class="plain">${recent.map(s => `<li class="recent-item"><span class="recent-text"><strong>${escape(s.label)}</strong><span class="muted small">${ago(s.finished, now)} · ${plural(s.items.length, 'question')}</span></span><button type="button" class="score-link mono" data-action="history" data-value="${escape(s.id)}" aria-label="View results for ${escape(s.label)}, ${scoreOf(s)} of ${s.items.length}">${scoreOf(s)}/${s.items.length}</button></li>`).join('')}</ul>`;
}

// Today as a study desk: the next session on the left with three ways to switch, and this week on the right.
// CIS 3050 study modes: one card with a chapter picker (each with its score bar) and the other four ways to study.
function renderSqlModes(chapters, questions, progress, { prefs = {}, missed = 0, professor = 0, table = 0, picked = [] } = {}) {
  const cards = chapterCards(chapters, questions, progress), length = prefs.length ?? 10;
  const lengths = [5, 10, 20, 30, 'all'].map(v => `<option value="${v}"${String(v) === String(length) ? ' selected' : ''}>${v === 'all' ? 'All' : v}</option>`).join('');
  const mode = (act, title, note, count) => `<button type="button" class="card mode-tile" data-action="${act}"><span class="count-chip mono chip-plain">${count}</span><strong>${title}</strong><span class="muted small">${note}</span></button>`;
  return `<section class="card sql-modes" aria-labelledby="modes-title"><div class="block-head"><h2 id="modes-title">Study modes</h2>
      <label class="length-pick muted small">Questions per session <select id="length" data-pref>${lengths}</select></label></div>
    <fieldset class="chapter-pick"><legend class="strong">By chapter <span class="muted small">· pick one or more</span></legend>
      <ul class="plain chapter-checks">${cards.map(c => `<li><label class="chapter-check"><input type="checkbox" name="sql-chapter" value="${c.number}"${picked.includes(c.number) ? ' checked' : ''}><span class="mono muted">${c.number}</span><span class="line-title"><strong>${escape(c.title)}</strong><span class="muted small">${summary(c)}</span></span>${bar(c)}<span class="pct">${c.correct + c.review ? `${c.readiness}%` : 'New'}</span></label></li>`).join('')}</ul>
      <div class="actions">${action(picked.length ? `Practice ${picked.length === 1 ? 'chapter' : 'chapters'} ${picked.join(', ')}` : 'Practice selected chapters', 'sql-chapters', 'primary')}</div></fieldset>
    <div class="mode-tiles">${mode('sql-professor', 'Professor’s questions', 'Word for word from your assignments', professor)}${mode('sql-table', 'Read the table', 'Predict what a query returns', table)}${mode('sql-exam', 'Mixed exam', '50 random questions · answers at the end', Math.min(50, questions.length))}${mode('sql-missed', 'Missed questions', 'Until right twice in a row', missed)}</div>
    <div class="actions modes-foot">${action('Write SQL drills (ungraded)', 'quizzes', 'link')}${action('Reset progress', 'reset', 'ghost')}</div></section>`;
}

// CIS 3050 fill-in focus: four steps from easiest to exam-like, all built from the fill-in questions only.
function renderFillFocus({ total = 0, correct = 0, review = 0, unseen = 0, chapters = [], choicesDone = 0 } = {}) {
  if (!total) return '';
  const step = (n, act, title, note, count) => `<li><button type="button" class="card mode-tile fill-step" data-action="${act}"><span class="step-num mono" aria-hidden="true">${n}</span><span class="count-chip mono chip-plain">${count}</span><strong><span class="visually-hidden">Step ${n}: </span>${title}</strong><span class="muted small">${note}</span></button></li>`;
  return `<section class="card fill-focus" aria-labelledby="fill-title"><div class="block-head"><h2 id="fill-title">Fill-in-the-blank focus</h2>
      <span class="muted small">${plural(total, 'question')} · chapters ${chapters.join(', ')}</span></div>
    <p class="muted small">Work down the steps: see the answers, pick them from choices, then type them. ${correct + review ? `Typed so far: <strong>${correct} right</strong>${review ? ` · <span class="review-text strong">${review} to review</span>` : ''} · ${unseen} not tried.` : 'Nothing typed yet.'}</p>
    <ol class="plain mode-tiles fill-steps">
      ${step(1, 'fill-flashcards', 'Flashcards', 'See each answer and rate yourself. Misses come first next time.', plural(total, 'card'))}
      ${step(2, 'fill-choices', 'Multiple choice', `Pick the right word from four. ${choicesDone ? `${choicesDone} of ${total} right so far.` : 'Doesn’t change your fill-in score.'}`, total)}
      ${step(3, 'fill-practice', 'Type it', 'Practice typing each answer, checked as you go. Misses come first.', review ? `${review} to review` : total)}
      ${step(4, 'fill-test', 'Fill-in test', 'Every fill-in from every chapter, typed. Answers at the end.', total)}
    </ol></section>`;
}

export function renderLibrary(chapters, questions, progress, { prefs = {}, now = Date.now(), examAt = null, quizCount = 0, sql = false, extraPractice = false, sqlModes = null } = {}) {
  const total = counts(questions, progress), plan = todayPlan(chapters, questions, progress, 10, examAt, now), active = progress.active;
  const exam = examCountdown(prefs.examDate, now), st = streak(questions, progress, now), week = weekDays(questions, progress, now), gained = correctThisWeek(questions, progress, now);
  const answered = total.correct + total.review, cards = chapterCards(chapters, questions, progress);
  const weakest = cards.flatMap(c => c.topics.filter(t => t.review).map(t => ({ ...t, chapter: c.number }))).sort((a, b) => b.review - a.review || a.readiness - b.readiness)[0];
  const hour = new Date(now).getHours(), greeting = hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
  const session = active ? `<section class="card desk-session" aria-labelledby="today-title"><span class="kicker">In progress · question ${active.index + 1} of ${active.items.length}</span>
      <h2 id="today-title">${escape(active.label)}</h2><p class="desk-detail">Your answers so far are saved.</p>
      <div class="actions">${action('Resume session', 'resume', 'primary large')}</div></section>`
    : `<section class="card desk-session" aria-labelledby="today-title"><span class="kicker">Your next session · ${plural(plan.total || 10, 'question')} · about ${Math.max(2, Math.round((plan.total || 10) * 1.2))} min</span>
      <h2 id="today-title">${escape(plan.title)}</h2>
      <p class="desk-detail">${plan.review.length ? `<span class="review-text strong">${plan.review.length} to review</span> from ${escape(plan.reviewTopics.slice(0, 3).join(', '))}` : ''}${plan.review.length && plan.fresh ? ' · ' : ''}${plan.fresh ? `<span class="accent-text strong">${plan.fresh} new</span> ${plan.focus ? `from Chapter ${plan.focus.number}` : sql ? 'across SQL topics' : 'across the final chapters'}` : ''}${!plan.total ? 'Every question answered correctly. Keep it fresh with a mix.' : ''}</p>
      <div class="actions">${plan.total ? action('Start session', 'today', 'primary large') : action('Mixed practice', 'mixed', 'primary large')}</div></section>`;
  const tile = (act, count, tone, title, note) => `<button type="button" class="card desk-tile" data-action="${act}"><span class="count-chip mono ${tone}">${count}</span><strong>${title}</strong><span class="muted small">${note}</span></button>`;
  const studiedDays = week.filter(d => d.studied).length;
  return `<div class="page desk"><div class="desk-main"><h1 tabindex="-1">${greeting}</h1>${session}
      ${sql ? renderSqlModes(chapters, questions, progress, { prefs, ...sqlModes }) + renderFillFocus(sqlModes?.fill) : quizCount?`<section class="card quiz-entry"><div><strong>${extraPractice?'Extra practice':'Assignment practice'}</strong><p class="muted small">${extraPractice?'Includes the assignment questions and additional study questions.':`Chapter 7 assignment practice and ${quizCount} questions from the Chapter 8–12 quizzes.`}</p></div><div class="actions">${action('Sources & recall','quizzes','link')}${studyPoolAction(extraPractice)}</div></section>`:''}
      <div class="desk-tiles">${(() => { const sum = reviewSummary(questions, progress, now, examAt), any = sum.learning + sum.getting + sum.solid; return tile('review-list', sum.due || (any ? 'Up to date' : 'All clear'), sum.due ? 'chip-review' : 'chip-plain', 'Smart review', sum.due ? `${plural(sum.due, 'question')} due now` : any ? 'Nothing due right now' : 'Nothing to fix yet'); })()}${tile('chapters', chapters.length, 'chip-accent', 'Pick a chapter', weakest ? `Weakest: ${escape(weakest.topic)}` : 'Or a single topic')}${tile('mock', sql ? Math.min(20, questions.length) : 20, 'chip-plain', sql ? 'Objective mock' : 'Mock test', 'Answers at the end')}</div></div>
    <aside class="card desk-side" aria-label="This week">
      <section class="side-block" aria-labelledby="week-title"><h2 id="week-title">This week${st.days >= 2 ? ` · ${st.days}-day streak` : ''}</h2>
        <ol class="plain week" aria-label="Days studied this week">${week.map(d => `<li aria-label="${d.name}${d.today ? ', today' : ''}: ${d.studied ? 'studied' : d.future ? 'coming up' : d.today ? 'not yet' : 'no study'}"><span class="day-dot${d.studied ? ' is-done' : ''}${d.today && !d.studied ? ' is-today' : ''}" aria-hidden="true"></span><span class="mono day-letter" aria-hidden="true">${d.letter}</span></li>`).join('')}</ol>
        <p class="muted small">${studiedDays ? `Studied ${plural(studiedDays, 'day')} this week.` : 'Answer one question today to start a streak.'}</p></section>
      <section class="side-block" aria-labelledby="ready-title"><div class="side-head"><h2 id="ready-title">Readiness</h2>${gained ? `<span class="gain">+${gained} correct this week</span>` : ''}</div>
        ${answered ? `<strong class="side-big">${total.readiness}%</strong>${bar(total)}<span class="muted small">${total.correct} correct · ${total.review} to review · ${total.unseen} unseen</span>` : '<p class="muted small">Your readiness appears here after your first session.</p>'}
        ${action('See progress', 'progress', 'link')}</section>
      <section class="side-block side-row" aria-labelledby="exam-title"><h2 id="exam-title">Final exam</h2>${exam && exam.days >= 0 ? `<span><strong>${exam.days === 0 ? 'Today' : exam.days === 1 ? 'Tomorrow' : `${exam.days} days`}</strong><span class="muted"> · ${escape(exam.label)}${prefs.examTime ? ` · ${escape(prefs.examTime)}` : ''}</span></span>` : '<span class="muted">Finished</span>'}</section>
    </aside></div>`;
}

export function renderProgress(chapters, questions, progress, { prefs = {}, now = Date.now(), scoreOf = () => 0 } = {}) {
  const total = counts(questions, progress), cards = chapterCards(chapters, questions, progress), ft = firstTry(questions, progress), st = streak(questions, progress, now), exam = examCountdown(prefs.examDate, now), gained = correctThisWeek(questions, progress, now);
  const answered = total.correct + total.review;
  return `<div class="page progress"><header class="page-head"><div><h1 tabindex="-1">Progress</h1></div><p class="muted head-summary">${answered ? `${answered} of ${total.total} questions answered` : 'Nothing answered yet'}</p></header>
    <div class="row"><section class="card ready-card" aria-labelledby="ready-title"><div class="side-head"><h2 id="ready-title">Readiness</h2>${gained ? `<span class="gain">+${gained} correct this week</span>` : ''}</div><div class="ready-body">${ring(total)}${legend(total)}</div><p class="muted small">Readiness is the share of all ${total.total} questions whose latest answer is correct.</p></section>
      <div class="stat-grid">
        <section class="card stat" aria-label="First-try accuracy"><span class="muted">First-try accuracy</span><strong class="stat-value">${ft.answered ? `${ft.rate}%` : '–'}</strong><span class="muted small">${ft.answered ? `${ft.correct} of ${ft.answered} right the first time` : 'Appears after your first answers'}</span></section>
        <section class="card stat" aria-label="Study streak"><span class="muted">Study streak</span><strong class="stat-value">${st.days} <small>${st.days === 1 ? 'day' : 'days'}</small></strong><span class="muted small">${st.today ? 'You studied today' : st.days ? `Practice today to make it ${st.days + 1}` : 'Answer a question to start one'}</span></section>
        <section class="card stat" aria-label="Final exam"><span class="muted">Final exam</span>${exam && exam.days >= 0 ? `<strong class="stat-value">${exam.days} <small>${exam.days === 1 ? 'day' : 'days'}</small></strong><span class="muted small">${escape(exam.label)}</span>` : `<strong class="stat-empty">Finished</strong><span class="muted small">${escape(examWords({ month: 'long', day: 'numeric' }, prefs.examDate))}</span>`}</section>
        <section class="card stat" aria-label="Answered"><span class="muted">Answered</span><strong class="stat-value">${answered} <small>of ${total.total}</small></strong><span class="muted small">${total.unseen} still unseen</span></section></div></div>
    <section class="block" aria-labelledby="by-chapter"><div class="block-head"><h2 id="by-chapter">By chapter</h2></div>
      <ul class="plain card chapter-lines">${cards.map(c => `<li><button type="button" class="chapter-line" data-action="chapter" data-value="${c.number}"><span class="mono muted">${String(c.number).padStart(2, '0')}</span><span class="line-title"><strong>${escape(c.title)}</strong><span class="muted small">${summary(c)}</span></span>${bar(c)}<span class="pct">${c.correct + c.review ? `${c.readiness}%` : 'New'}</span></button></li>`).join('')}</ul></section>
    <section class="card list-card" aria-labelledby="recent-title"><div class="block-head"><h2 id="recent-title">Recent sessions</h2>${progress.history.length ? action('All history', 'history-list', 'link') : ''}</div>${recentList(progress, now, scoreOf)}</section></div>`;
}

export function renderHistory(progress, scoreOf = () => 0) {
  const list = [...progress.history].reverse();
  return `<div class="page"><header class="page-head"><div><p class="eyebrow">Finished sessions</p><h1 tabindex="-1">History</h1></div><p class="muted head-summary">${plural(list.length, 'session')}</p></header>
    <section class="card list-card">${list.length ? `<ul class="plain">${list.map(s => `<li class="recent-item"><span class="recent-text"><strong>${escape(s.label)}</strong><span class="muted small">${new Date(s.finished).toLocaleString()} · ${plural(s.items.length, 'question')}</span></span><span class="mono score-pill">${scoreOf(s)}/${s.items.length}</span>${action('View results', 'history', 'outline', s.id)}</li>`).join('')}</ul>` : '<p class="muted empty">No finished sessions yet.</p>'}</section></div>`;
}
