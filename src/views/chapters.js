import { escape, action, plural, bar, summary, icon, studyPoolAction } from './components.js';
import { cellState } from '../logic/finals.js';
import { chapterCards } from '../logic/dashboard.js';

export function renderChapters(chapters, questions, progress, {quizCount=0,sql=false,extraPractice=false}={}) {
  return `<div class="page"><header class="page-head"><div><p class="eyebrow">${sql ? 'Oracle SQL' : 'Chapters 7–12'}</p><h1 tabindex="-1">Chapters</h1></div><p class="muted head-summary">Open a chapter to see its topics and every question.</p></header>
    ${quizCount?`<section class="card quiz-entry"><div><strong>${extraPractice?'Extra practice':'Assignment practice'}</strong><p class="muted small">${extraPractice?'Includes additional study questions.':'Chapter 7 uses the written assignment. Chapters 8–12 use the past quizzes.'}</p></div>${studyPoolAction(extraPractice)}</section>`:''}
    <ul class="plain chapter-grid">${chapterCards(chapters, questions, progress).map(chapterCard).join('')}</ul></div>`;
}

export function renderChapter(chapter, questions, progress, { quickSize = 10, recallCount = 0, sql = false, extraPractice = false, quizCoverage = null } = {}) {
  const card = chapterCards([chapter], questions, progress)[0], pool = questions.filter(q => q.chapter === chapter.number);
  const started = t => t.correct + t.review > 0 ? 1 : 0;
  const topics = [...card.topics].sort((a, b) => b.review - a.review || started(b) - started(a) || a.readiness - b.readiness);
  const misses = pool.filter(q => cellState(q, progress) === 'review');
  const label = { correct: 'Correct', review: 'To review', unseen: 'Unseen' };
  const cell = q => { const s = cellState(q, progress), f = progress.flags.includes(q.id); return `<span class="qcell q-${s}${f ? ' flagged' : ''}" title="${q.id} · ${label[s]}${f ? ' · Flagged' : ''}"></span>`; };
  return `<div class="page chapter-page"><nav class="crumbs" aria-label="Breadcrumb"><ol><li>${action('Chapters', 'chapters', 'link')}</li><li aria-hidden="true">/</li><li><span aria-current="page">Chapter ${chapter.number}</span></li></ol></nav>
    <header class="card chapter-hero"><div class="hero-text"><p class="eyebrow mono">Chapter ${chapter.number} · ${plural(card.total, 'question')} · ${plural(card.topics.length, 'topic')}</p><h1 tabindex="-1">${escape(chapter.title)}</h1><p class="lede">${escape(chapter.subtitle || '')}</p>
      ${quizCoverage ? `<p class="muted small">${quizCoverage.total} Canvas items · ${quizCoverage.scored} scored · ${recallCount} ungraded recall · ${quizCoverage.total - quizCoverage.scored - recallCount} held</p>` : ''}
      <div class="hero-progress"><div class="hero-line"><strong>${card.readiness}% ready</strong><span class="muted">${summary(card)}</span></div>${bar(card, 'thick')}</div></div>
      <div class="actions">${action(`Quick practice · ${plural(Math.min(quickSize, pool.length), 'question')}`, 'chapter-practice', 'primary large', chapter.number, 'data-nav')}
        ${action(`Practice all · ${plural(pool.length, 'question')}`, 'chapter-practice-all', 'outline large', chapter.number, 'data-nav')}
        ${action(`Flashcards · ${plural(pool.length + recallCount, 'card')}`, 'chapter-flashcards', 'outline large', chapter.number, 'data-nav')}
        ${action('Adaptive flashcards', 'adaptive-flashcards', 'outline large', chapter.number, 'data-nav')}
        ${action('Chapter answer key', 'chapter-key', 'link', chapter.number, 'data-nav')}
        ${card.review ? action(`Review ${plural(card.review, 'miss', 'misses')}`, 'chapter-missed', 'ghost large', chapter.number, 'data-nav') : ''}</div></header>
    ${sql?'':`<section class="card quiz-entry"><strong>${extraPractice?'Extra practice':chapter.number===7?'Chapter 7 assignment practice':'Past quiz questions'}</strong>${studyPoolAction(extraPractice)}</section>`}
    <div class="row top">
      <section class="card topics-card" aria-labelledby="topics-title"><div class="block-head pad"><h2 id="topics-title">Topics</h2><span class="muted small">Weakest first</span></div>
        <ul class="plain topics">${topics.map(t => `<li class="topic-row"><span class="topic-main"><strong>${escape(t.topic)}</strong><span class="muted small">${summary(t)}</span></span>${bar(t)}${action(`Practice ${t.total}`, 'topic', 'outline', `${chapter.number}:${t.topic}`, `data-nav aria-label="Practice ${escape(t.topic)}, ${plural(t.total, 'question')}"`)}</li>`).join('')}</ul></section>
      <div class="side-col"><section class="card map-card" aria-labelledby="map-title"><h2 id="map-title">Question map</h2><p class="muted small">One square per question, by topic</p>
        ${card.topics.map(t => `<div class="map-topic"><span class="mono muted small">${escape(t.topic)}</span><div class="qgrid" role="img" aria-label="${escape(t.topic)}: ${summary(t)}">${pool.filter(q => q.topic === t.topic).map(cell).join('')}</div></div>`).join('')}
        <p class="legend"><span><span class="swatch s-correct"></span>Correct</span><span><span class="swatch s-review"></span>To review</span><span><span class="swatch s-unseen"></span>Unseen</span><span><span class="swatch s-unseen flag-dot"></span>Flagged</span></p></section>
        <section class="card list-card" aria-labelledby="miss-title"><h2 id="miss-title">To review in this chapter</h2>${misses.length ? `<ul class="plain">${misses.slice(0, 5).map(q => `<li class="miss-item"><span class="miss-text"><span class="mono small review-text">${escape(q.topic)} · ${q.id}</span><span>${escape(q.prompt)}</span></span>${action('Retry', 'retry-one', 'outline', q.id, `aria-label="Retry ${q.id}"`)}</li>`).join('')}</ul>` : '<p class="muted empty">Nothing to review here yet.</p>'}</section></div></div></div>`;
}

export function chapterStudyCards(scored, recall) {
  return [
    ...scored.map(q => q.quizSource?.recallAnswer
      ? { ...q, prompt:q.quizSource.originalPrompt, answerText:q.quizSource.recallAnswer, answerLabel:'Correct answer' }
      : { ...q, answerText:q.choices[q.answer], answerLabel:'Correct answer' }),
    ...recall.map(q => ({ ...q, answerText: q.answer, answerLabel: 'Model response · Ungraded recall' })),
  ];
}

export function renderChapterKey(chapter, scored, recall) {
  const entries = chapterStudyCards(scored, recall);
  const topics = Map.groupBy(entries, entry => entry.topic);
  const counts = [plural(scored.length, 'scored question'), recall.length && plural(recall.length, 'ungraded recall prompt')].filter(Boolean);
  return `<div class="page chapter-key">
    <header class="page-head"><div><p class="eyebrow">Chapter ${chapter.number} · ${escape(chapter.title)}</p>
      <h1 tabindex="-1">Chapter answer key</h1><p class="muted">${counts.join(' · ')}</p></div>
      ${action('Back to chapter', 'chapter', 'outline', chapter.number)}</header>
    ${[...topics].map(([topic, items]) => `<section class="card chapter-key-topic"><h2>${escape(topic)}</h2>
      <ol class="plain">${items.map(item => `<li class="chapter-key-entry">
        <h3>${escape(item.prompt)}</h3>
        <p><strong>${item.answerLabel}</strong> · ${escape(item.answerText)}</p>
        <p>${escape(item.explanation)}</p>
        ${item.reference ? `<p class="muted small">${escape(item.reference)}</p>` : ''}
      </li>`).join('')}</ol></section>`).join('')}
  </div>`;
}

// round.deck (optional) replaces the chapter heading and back button, e.g. for the fill-in deck on Today.
export function renderFlashcards(chapter, round) {
  const card = round.cards[round.index];
  const nextLabel = round.index === round.cards.length - 1 ? 'Finish round' : 'Next card';
  const deck = round.deck ?? { eyebrow: `Chapter ${chapter.number} · ${chapter.title}`, back: ['Back to chapter', 'chapter', chapter.number] };
  return `<div class="page flashcards">
    <header class="page-head"><div><p class="eyebrow">${escape(deck.eyebrow)}</p>
      <h1 tabindex="-1">${card ? (deck.title ?? (round.adaptive ? 'Adaptive flashcards' : 'Flashcards')) : 'Flashcard round complete'}</h1>
      ${card && round.adaptive ? '<p class="muted small">Rate each answer. Cards you miss come first next time.</p>' : ''}</div>
      ${action(deck.back[0], deck.back[1], 'outline', deck.back[2] ?? '')}</header>
    ${card ? `<div class="flashcard-deck">
      <nav class="flashcard-nav" aria-label="Flashcard navigation">
        <button class="button outline flashcard-arrow flashcard-prev" type="button" data-action="flash-move" data-value="-1" aria-label="Previous card" title="Previous card" aria-keyshortcuts="ArrowLeft"${round.index===0 ? ' disabled' : ''}>${icon('arrow', 20)}</button>
        <p class="flashcard-position muted small">${round.review ? 'Review round' : 'First pass'} · ${round.index + 1} of ${round.cards.length}</p>
        <button class="button outline flashcard-arrow" type="button" data-action="flash-move" data-value="1" aria-label="${nextLabel}" title="${nextLabel}" aria-keyshortcuts="ArrowRight">${icon('arrow', 20)}</button>
      </nav>
      <progress class="flashcard-progress" value="${round.index + 1}" max="${round.cards.length}" aria-label="Flashcard position"></progress>
      <div class="flashcard-scene">
        <div class="flashcard${round.revealed ? ' is-revealed' : ''}">
          <section class="flashcard-face flashcard-front" aria-labelledby="flashcard-prompt"${round.revealed ? ' inert aria-hidden="true"' : ''}>
            <p class="eyebrow">${escape(card.topic)} · Ungraded</p>
            <h2 id="flashcard-prompt" tabindex="-1">${escape(card.prompt)}</h2>
          </section>
          ${round.revealed ? `<section class="flashcard-face flashcard-back" aria-labelledby="flashcard-answer">
            <p class="eyebrow">${escape(card.answerLabel)}</p>
            <h2 id="flashcard-answer" class="flashcard-answer-text" tabindex="-1">${escape(card.answerText)}</h2>
            ${card.alsoAccepted?.length ? `<p class="muted small flashcard-also">Also accepted: ${card.alsoAccepted.map(escape).join(' · ')}</p>` : ''}
            <details class="flashcard-details">
              <summary><span class="when-closed">Show explanation</span><span class="when-open">Hide explanation</span>${icon('chevron', 16)}</summary>
              <p class="flashcard-explanation">${escape(card.explanation)}</p>
              ${card.reference ? `<p class="muted small">${escape(card.reference)}</p>` : ''}
            </details>
          </section>` : ''}
        </div>
      </div>
      <div class="actions flashcard-actions">${round.revealed
        ? action(round.adaptive ? 'I got it right' : 'Got it', 'flash-rate', 'primary', 'got-it') + action(round.adaptive ? 'I got it wrong' : 'Review again', 'flash-rate', 'outline', 'review')
        : action('Reveal answer', 'flash-reveal', 'primary')}</div>
    </div>` : `<p class="muted">${plural(round.cards.length, 'card')} in this round · ${round.adaptive
      ? `${round.rated.size - round.marked.size} right · ${round.marked.size} wrong`
      : `${round.marked.size} marked for review`}</p>
      ${round.marked.size ? `<div class="actions">${action(`Review ${plural(round.marked.size, round.adaptive ? 'missed card' : 'marked card')}`, 'flash-review', 'primary')}</div>` : ''}`}
  </div>`;
}

function chapterCard(c) {
  return `<li><button type="button" class="card chapter-card" data-action="chapter" data-value="${c.number}"><span class="card-top"><span class="mono eyebrow" data-num="${String(c.number).padStart(2, '0')}">Chapter ${c.number}</span><span class="pct">${c.readiness}%</span></span>
    <strong class="card-title">${escape(c.title)}</strong>${bar(c)}<span class="muted small">${summary(c)}</span><span class="small card-note">${escape(c.note)}</span></button></li>`;
}
