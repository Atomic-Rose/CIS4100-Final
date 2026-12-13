import { escape, action, plural, icon, mark, bar, ring, address } from './components.js';
import { counts } from '../logic/dashboard.js';
import { reviewState } from '../logic/review.js';
import { renderPrompt, promptLine, renderDataTable, originBadge, answerKeyNote, renderFill } from './question-parts.js';

function segment(item, bank, { mock, current }) {
  const q = bank.get(item.id), state = mock ? item.checked || item.draft !== null ? 'saved' : item.skipped ? 'skip' : '' :
    item.checked ? item.pick === q.answer ? 'ok' : 'bad' : item.skipped ? 'skip' : '';
  return `<li class="seg ${state}${current ? ' current' : ''}${item.flag ? ' flagged' : ''}"></li>`;
}
export function renderQuiz(session, question, { bank = null, similar = null, fresh = false, animateFeedback = false, whyOpen = false, prefs = {}, showMissPrompt = false, tableOpen = true } = {}) {
  const follow = session.followUp, item = follow || session.items[session.index], feedback = item.checked && (!session.mock || follow);
  const selected = follow ? item.draft ?? item.pick : session.draft ?? item.draft ?? item.pick, last = session.index === session.items.length - 1;
  const wrong = feedback && item.pick !== question.answer, celebrate = prefs.celebrate !== false;
  const fill = question.type === 'fill', bankQuestion = !!question.bankOrigin;
  const choices = fill ? '' : item.order.map((choice, position) => {
    const correct = feedback && choice === question.answer, mine = feedback && choice === item.pick, bad = mine && !correct;
    const badge = question.type === 'true-false' ? question.choices[choice][0] : 'ABCD'[position];
    const why = bad && question.whyNot?.[choice];
    return `<li class="${correct ? 'is-correct' : ''}${bad ? ' is-wrong' : ''}${correct && mine && celebrate && animateFeedback ? ' celebrate' : ''}"><button class="choice" type="button" data-action="pick" data-value="${choice}" aria-pressed="${selected === choice}" ${feedback ? 'disabled' : ''}${why ? ' aria-describedby="why-not"' : ''}>
      <span class="choice-key mono" aria-hidden="true">${badge}</span><span class="choice-body">${correct || bad ? `<span class="answer-status">${icon(correct ? 'check' : 'close', 15)}${correct ? (mine ? 'Your answer · Correct' : 'Correct answer') : 'Your answer · Incorrect'}</span>` : ''}<span class="choice-text">${escape(question.choices[choice])}</span>${why ? `<span class="why-not" id="why-not">${escape(why)}</span>` : ''}</span>
      <span class="choice-mark" aria-hidden="true">${icon(bad ? 'close' : 'check', 14)}</span></button></li>`;
  }).join('');
  const strip = session.items.length > 24
    ? `<progress class="rail-progress" value="${session.index + 1}" max="${session.items.length}" aria-label="Session progress"></progress>`
    : bank ? `<ol class="segments" aria-hidden="true">${session.items.map((i, n) => segment(i, bank, { mock: session.mock, current: n === session.index })).join('')}</ol>` : '<span></span>';
  // A short milestone note under the progress bar: halfway and the last question.
  const total = session.items.length, done = session.items.filter(i => i.checked).length;
  const right = bank && !session.mock ? session.items.filter(i => i.checked && i.pick === bank.get(i.id).answer).length : null;
  const milestone = follow || total < 4 ? '' : session.index === total - 1 ? 'Last question' : session.index === Math.floor(total / 2) ? 'Halfway there' : '';
  const note = milestone ? `<p class="rail-note">${milestone}${right !== null && done ? ` · ${right} of ${done} correct so far` : ''}</p>` : '';
  const keys = question.type === 'true-false' ? 'T or F' : 'A–D', typeLabel = fill ? 'Fill in the blank' : question.fillOf ? 'Fill-in · choices' : question.type === 'true-false' ? 'True / False' : 'Single answer';
  const quizSource = question.quizSource;
  const quizLabel = quizSource?.wording === 'fill-in-adapted' ? 'Adapted fill-in' : 'Original quiz';
  const hint = !feedback && prefs.keyHints !== false ? `<p class="key-hint muted small">${fill ? `Type your answer, then press Enter to ${session.mock ? 'save' : 'check'}.` : `Press ${keys} (or 1–${item.order.length}) to choose, Enter to ${session.mock ? 'save' : 'check'}.`}</p>` : '';
  // Optional confidence: a correct answer marked "Guess" counts in the score but not toward making the question solid.
  const confidence = !feedback && !session.mock ? `<div class="confidence" role="group" aria-label="How sure are you? Optional"><span class="muted small">How sure?</span>${[['sure', 'Sure'], ['unsure', 'Unsure'], ['guess', 'Guess']].map(([v, l]) => `<button type="button" class="conf-chip" data-action="conf" data-value="${v}" aria-pressed="${item.conf === v}">${l}</button>`).join('')}</div>` : '';
  const isRepeat = follow?.kind === 'repeat', repeatQueued = !follow && (session.repeats || []).some(r => r.id === item.id && !r.done);
  const explanation = feedback ? `<section class="answer-explanation" aria-label="Answer explanation">
      <button type="button" class="why-toggle" data-action="why" aria-expanded="${whyOpen}" aria-controls="why-panel">Answer explanation${icon('chevron', 16)}</button>
      <div class="why-body" id="why-panel" tabindex="-1" aria-labelledby="why-heading"${whyOpen ? '' : ' hidden'}>
        <h2 id="why-heading">Why this answer is correct</h2>
        ${wrong && !fill ? `<dl class="answer-comparison"><div><dt>Your answer</dt><dd>${escape(question.choices[item.pick])}</dd></div><div><dt>Correct answer</dt><dd>${escape(question.choices[question.answer])}</dd></div></dl>` : ''}
        ${!wrong && !fill && bankQuestion ? `<p><strong>Correct answer</strong> · ${escape(question.choices[question.answer])}</p>` : ''}
        <p class="explanation-text">${escape(question.explanation)}</p>${answerKeyNote(question.note)}
        <p class="mono muted small">Source · Chapter ${question.chapter} · ${escape(question.reference)}</p>
        ${repeatQueued ? '<p class="muted small">You’ll see this question again before the session ends.</p>' : ''}
        ${wrong && similar && !follow ? action('Try a similar one', 'similar', 'outline') : ''}
      </div></section>` : '';
  let secondaryActions;
  let primaryLabel;
  if (feedback) {
    const verdict = wrong ? 'Incorrect' : isRepeat ? 'Correct on retry' : 'Correct';
    secondaryActions = `<div class="answer-verdict"><span class="verdict-icon" aria-hidden="true">${icon(wrong ? 'close' : 'check', 20)}</span>
      <h2 id="answer-verdict" class="verdict" role="status">${verdict}</h2></div>
      ${action('Read explanation', 'read-why', 'outline', '', 'aria-controls="why-panel"')}`;
    primaryLabel = follow && !isRepeat ? `Back to question ${session.index + 1}` : 'Continue';
  } else if (follow) {
    secondaryActions = action(isRepeat ? 'Skip this question' : `Back to question ${session.index + 1}`, 'leave-follow', 'ghost');
    primaryLabel = 'Check answer';
  } else {
    const back = session.index > 0 ? action('Back', 'previous', 'ghost') : '';
    const skip = session.mock && item.checked ? '' : action('Skip', 'skip', 'ghost');
    secondaryActions = session.mock
      ? `${back}${skip}${action('Submit mock', 'submit', 'outline')}`
      : `${action('End session…', 'submit', 'ghost')}${back}${skip}`;
    primaryLabel = session.mock ? (last ? 'Save' : 'Save & next') : 'Check answer';
  }
  const footerClass = feedback ? `feedback ${wrong ? 'is-wrong' : 'is-right'}` : 'bar-bottom';
  const missPrompt = showMissPrompt && wrong && !follow && !session.mock
    ? '<p id="miss-support" class="quiz-support muted small">Take a moment to read why, then try the next one.</p>' : '';
  const feedbackAttributes = feedback ? ` tabindex="-1" role="region" aria-labelledby="answer-verdict"${missPrompt ? ' aria-describedby="miss-support"' : ''}` : '';
  const disabled = !feedback && !session.mock && selected === null ? ' disabled' : '';
  const checkClass = !feedback && !session.mock && !follow ? ' check-button' : '';
  const bottom = `<div class="quiz-footer ${footerClass}"${feedbackAttributes}><div class="quiz-footer-inner">
      ${missPrompt}
      <div class="quiz-secondary">${secondaryActions}</div>
      <button type="button" class="button primary quiz-primary${checkClass}" data-action="next"${disabled}>${primaryLabel}</button>
    </div></div>`;
  const nav = session.mock && !follow ? `<details class="navigator card"><summary>All questions</summary><p class="muted small">Answers stay editable until you submit.</p>
      <div class="actions">${action('Next unanswered', 'next-unanswered', 'outline')}${action('Next flagged', 'next-flagged', 'outline')}</div><div class="question-grid">${session.items.map((i, n) => {
        const state = i.checked ? 'Saved' : i.draft !== null ? 'Selected' : i.skipped ? 'Skipped' : 'Unanswered';
        return `<button class="nav-question ${n === session.index ? 'current' : ''}" type="button" data-action="goto" data-value="${n}"${n === session.index ? ' aria-current="step"' : ''}>${n + 1}<small>${state}${i.flag ? ' · Flagged' : ''}</small></button>`;
      }).join('')}</div></details>` : '';
  return `<section class="lesson${fresh ? ' enter' : ''}${session.mock ? ' is-mock' : ''}"><header class="lesson-rail"><div class="rail-inner">
      <button type="button" class="icon-button" data-action="exit" aria-label="Save and exit">${icon('close', 20)}</button>${strip}<span class="count mono">${session.index + 1} of ${total}</span>
      ${follow ? '<span class="rail-spacer"></span>' : `<button type="button" class="button ghost flag-button" data-action="flag" aria-pressed="${item.flag}">${icon('flag', 18, item.flag ? 'fill="currentColor"' : '')}${item.flag ? 'Flagged' : 'Flag'}</button>`}</div>${note}</header>
    <div class="lesson-main">${follow && !isRepeat ? `<p class="follow-note">Similar question · not part of this session’s score. Your place is saved at question ${session.index + 1}.</p>` : ''}
      <div class="lesson-body"><div class="question-meta"><p class="chips">${isRepeat ? '<span class="chip retry-chip">Retry · Doesn’t affect your score</span>' : ''}${quizSource ? `<span class="chip mono">${quizLabel} · Question ${quizSource.question}${quizSource.wording==='formula-transcribed'?' · formula restored':''}</span>` : ''}${originBadge(question)}<span class="chip mono">Chapter ${question.chapter}${bankQuestion ? '' : ` · ${escape(question.topic)}`}</span><span class="chip mono">${typeLabel}</span>${session.mock && !follow ? '<span class="chip mono">Mock</span>' : ''}<span id="timer" class="chip mono timer" role="timer" aria-label="Time remaining"></span></p><button type="button" class="button ghost sound-button" data-action="sound" aria-label="Quiz sound" aria-pressed="${prefs.sound === true}">${prefs.sound === true ? 'Sound on' : 'Sound off'}</button></div>
      ${renderDataTable(question.dataTable, { open: tableOpen })}
      ${bankQuestion ? `<div class="prompt">${renderPrompt(question.prompt)}</div>` : `<h1 tabindex="-1">${escape(question.prompt)}</h1>`}${fill ? renderFill(question, item, { feedback, locked: feedback && !session.mock, mock: session.mock }) : `<ul class="plain choices" aria-label="Answers">${choices}</ul>`}${confidence}${hint}${explanation}</div>${nav}</div>
    ${bottom}</section>`;
}

const resultsBackLabels = {
  library: 'Back to Today',
  quizzes: 'Back to quiz bank',
  'history-list': 'Back to History',
  progress: 'Back to Progress',
};

export function renderResults(result, recommendation, label = 'Session complete', { progress = null, chapters = [], questions = [], session = null, backAction = 'library', sql = false } = {}) {
  const missed = result.entries.filter(e => e.status === 'answered' && !e.correct), answered = result.entries.filter(e => e.status === 'answered');
  const unanswered = result.entries.filter(e => e.status === 'unanswered').length;
  const breakdown = [
    missed.length && `${missed.length} incorrect`,
    result.skipped && `${result.skipped} skipped`,
    unanswered && `${unanswered} unanswered`,
  ].filter(Boolean);
  const summary = breakdown.length ? breakdown.join(' · ') : result.total > 0 && result.correct === result.total ? 'All answers correct' : '';
  const share = result.total ? result.correct / result.total : 0;
  const r = 70, circ = 2 * Math.PI * r;
  const scoreRing = `<svg class="ring score-ring" width="168" height="168" viewBox="0 0 168 168" aria-hidden="true"><circle cx="84" cy="84" r="${r}" class="ring-track"/>${result.correct ? `<circle cx="84" cy="84" r="${r}" class="ring-correct" stroke-linecap="round" stroke-dasharray="${(share * circ).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 84 84)"/>` : ''}<text x="84" y="92" text-anchor="middle" class="ring-value big">${result.correct}/${result.total}</text><text x="84" y="116" text-anchor="middle" class="ring-label">correct</text></svg>`;
  const strip = result.total <= 24 ? `<ol class="segments big" aria-hidden="true">${result.entries.map(e => `<li class="seg ${e.status === 'answered' ? e.correct ? 'ok' : 'bad' : e.status === 'skipped' ? 'skip' : ''}"></li>`).join('')}</ol>` : '';
  const extras = session?.followUps || [], similars = extras.filter(f => f.kind !== 'repeat');
  const corrected = extras.filter(f => f.kind === 'repeat' && f.correct).length;
  const recovery = corrected ? `<p class="retry-recovery">You corrected ${plural(corrected, 'answer')} on retry.</p>` : '';
  const similarSummary = similars.length ? `You also did ${plural(similars.length, 'similar question')} (${similars.filter(f => f.correct).length} right), not part of this score.` : '';
  // Smart review movement: compare each question's stage before the session with now.
  const rank = { unseen: 0, known: 3, learning: 0, getting: 1, solid: 2 };
  const stagesBefore = session?.before?.stages || {}, movedIds = Object.keys(stagesBefore);
  const nowStage = id => reviewState(progress?.attempts?.[id]).stage;
  const up = movedIds.filter(id => ['learning', 'getting'].includes(stagesBefore[id]) && rank[nowStage(id)] > rank[stagesBefore[id]]).length;
  const down = movedIds.filter(id => nowStage(id) === 'learning' && stagesBefore[id] !== 'learning').length;
  const moves = progress && (up || down) ? [up && `${up} moved up`, down && `${down} back to learning`].filter(Boolean).join(' · ') : '';
  const follows = similarSummary || moves ? `<p class="muted small">${moves ? `Smart review: ${moves}. ` : ''}${similarSummary}</p>` : '';
  let next = '';
  let scoreAction = '';
  if (missed.length) {
    scoreAction = action('Review missed questions', 'retry', 'primary large review-missed');
    let secondary = '';
    if (recommendation?.single && recommendation.conceptPool.length) {
      secondary = action('Try a fresh question on this idea', 'concept', 'ghost large');
    } else if (recommendation && !recommendation.single) {
      secondary = action(`Practice ${recommendation.topic}`, 'follow-up', 'ghost large');
    }
    if (recommendation) {
      next = `<div class="next-text"><h2 id="next-title">Topic to revisit</h2><p>You missed ${recommendation.missed} of ${recommendation.total} ${escape(recommendation.topic)} questions.</p></div>
        ${secondary ? `<div class="actions">${secondary}</div>` : ''}`;
    }
  }
  else if (answered.length) next = `<div class="next-text"><h2 id="next-title">Keep it going</h2><p>${sql ? 'Try a fresh mix across Oracle SQL topics.' : 'Try a fresh mix across Chapters 7–12.'}</p></div><div class="actions">${action('Practice another 10', 'mixed', 'primary large')}</div>`;
  else next = `<div class="next-text"><h2 id="next-title">Start with a short mix</h2><p>Unanswered questions stay unseen on your map. They do not count as misses.</p></div><div class="actions">${action('Start mixed practice', 'mixed', 'primary large')}</div>`;
  const before = session?.before, touched = progress ? chapters.filter(ch => result.entries.some(e => e.question.chapter === ch.number)) : [];
  const overall = progress ? counts(questions, progress) : null;
  const change = touched.length ? `<section class="card ready-change" aria-labelledby="change-title"><div class="block-head"><h2 id="change-title">Readiness</h2><span>${before ? `<span class="muted">${Math.round(before.overall / overall.total * 100)}% →</span> ` : ''}<strong>${overall.readiness}%</strong></span></div>
      ${touched.map(ch => { const c = counts(questions.filter(q => q.chapter === ch.number), progress), b = before?.chapters?.[ch.number] ?? c.correct;
        return `<div class="change-row"><div class="hero-line small"><strong>Ch ${ch.number} · ${escape(ch.title)}</strong><span class="mono muted">${Math.round(b / c.total * 100)}% → ${c.readiness}%</span></div><span class="bar" aria-hidden="true"><span class="bar-correct" style="width:${(Math.min(b, c.correct) / c.total * 100).toFixed(1)}%"></span><span class="bar-gain" style="width:${(Math.max(0, c.correct - b) / c.total * 100).toFixed(1)}%"></span></span></div>`; }).join('')}
      <p class="muted small">${before ? 'Lighter segment = gained this session.' : 'Current readiness for the chapters in this session.'}</p></section>` : '';
  const canOverride = !!session && progress?.history?.includes(session);
  const yours = (q, pick, typed) => q.type === 'fill' ? (typed ? escape(typed) : '<span class="muted">No answer</span>') : escape(q.choices[pick]);
  const review = result.entries.map(({ question: q, pick, typed, override, correct, status }, n) => `<li><details${!correct && pick !== null && missed.length <= 3 ? ' open' : ''}><summary><span class="verdict-dot ${correct ? 'ok' : pick === null ? 'none' : 'bad'}" aria-hidden="true">${correct ? icon('check', 15) : pick === null ? '' : icon('close', 15)}</span><span class="review-head"><span class="mono muted small">Q${n + 1} · Ch ${q.chapter} · ${escape(q.topic)} · ${correct ? 'Correct' : pick === null ? status === 'skipped' ? 'Skipped' : 'Unanswered' : 'Incorrect'}</span><strong>${escape(promptLine(q.prompt))}</strong></span></summary>
      <div class="review-body"><dl class="answer-comparison">${pick !== null && (!correct || q.type === 'fill') ? `<div><dt>Your answer${override ? ' · marked correct by you' : ''}</dt><dd>${yours(q, pick, typed)}</dd></div>` : ''}<div><dt>Correct answer</dt><dd>${escape(q.choices[q.answer])}</dd></div></dl>${!correct && pick !== null && q.whyNot?.[pick] ? `<p class="why-not">${escape(q.whyNot[pick])}</p>` : ''}${q.type === 'fill' && pick !== null && !correct && canOverride ? `<div class="actions">${action('I was right', 'fill-override', 'outline', q.id)}</div>` : ''}<p>${escape(q.explanation)}</p>${answerKeyNote(q.note)}<p class="mono muted small">Chapter ${q.chapter} · ${escape(q.reference)}</p></div></details></li>`).join('');
  return `<div class="page results">
      <header class="results-header"><h1 tabindex="-1">Session results</h1>${action(resultsBackLabels[backAction], backAction, 'outline')}</header>
      <section class="card score-card" aria-labelledby="score-title">${scoreRing}<div class="score-text"><p class="eyebrow">${escape(label)}</p><h2 id="score-title" class="score-heading">${result.correct} of ${result.total} correct</h2>
        ${summary ? `<p class="score-breakdown muted">${summary}</p>` : ''}${scoreAction}${recovery}${strip}${follows}</div></section>
    ${next ? `<section class="card next-card" aria-labelledby="next-title">${next}</section>` : ''}
    ${change}
    <section class="card review-card" aria-labelledby="review-title"><div class="block-head pad"><h2 id="review-title">Review all ${result.total} answers</h2><span class="muted small">${missed.length} missed</span></div><ol class="plain answer-review">${review}</ol></section></div>`;
}
