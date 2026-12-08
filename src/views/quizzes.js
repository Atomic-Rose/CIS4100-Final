import { action, escape } from './components.js';
import { isSupportedQuizItem, quizChapterNumbers } from '../data/quiz-bank.js';
export function renderQuizzes(catalog,questions,recall,progress,chapter=0) {
 const scoped=items=>items.filter(q=>!chapter||q.chapter===chapter);
 const pool=scoped(questions),cards=scoped(recall),held=scoped(catalog).filter(q=>!isSupportedQuizItem(q));
 const correct=pool.filter(q=>progress.latest[q.id]?.correct).length,misses=pool.filter(q=>progress.latest[q.id]?.status==='answered'&&!progress.latest[q.id].correct).length;
 const active=progress.active?.items.every(i=>questions.some(q=>q.id===i.id));
 return `<div class="page quiz-library"><header class="page-head"><div><p class="eyebrow">Original quiz bank · Chapters 8–12</p><h1 tabindex="-1">From your quizzes</h1><p class="muted">Original questions and choices, with independently checked study answers.</p></div>${action('Back to studying','extra','outline')}</header>
   <p class="muted small">Copied score labels do not identify every answer key. “Slide checked” means the tested answer or concept is supported by the cited slides; it does not mean an official key was visible. Chapter 12 uses networking references and independently written answers. The professor’s key was not supplied. Historical wording and typos are retained. Two missing formula images were transcribed from the original quiz PDF, with units clarified.</p>
   <div class="actions quiz-scopes" role="group" aria-label="Quiz chapter">${[0,...quizChapterNumbers].map(n=>action(n?`Chapter ${n}`:'All chapters','quiz-scope',n===chapter?'outline':'ghost',n,`aria-pressed="${n===chapter}"`)).join('')}</div>
   <section class="card quiz-panel"><p class="eyebrow">Original True/False and multiple choice</p><h2>${pool.length} questions ready to practice</h2><p class="muted">${correct} latest correct · ${misses} to review. Quiz progress is separate from the rewritten extra-practice bank.</p>
     <div class="actions">${active?action('Resume quiz session','resume','primary'):action('Practice quiz questions','quiz-practice','primary')}${active?action('New quiz practice','quiz-practice','outline'):''}${action('Quiz mock','quiz-mock','outline')}${misses?action('Review quiz misses','quiz-missed','outline'):''}</div><p class="muted small">Uses your practice/mock lengths from Settings, capped to this pool. A mixed mock defaults to 20. Every scored question in this mode comes from these quiz exports.</p>
   </section>
   <section class="card quiz-panel"><h2>${cards.length} original fill-in and written prompts</h2><p class="muted">Recall an answer, then reveal a model response. Self-check only: free text is not automatically graded and does not change your score.</p><div class="actions">${cards.length?action('Start recall cards','quiz-recall','outline'):''}</div></section>
   <details class="card quiz-panel"><summary>${held.length} items held for source review</summary><p class="muted small">Excluded from practice and mocks until the wording, key, missing formula, or slide evidence is resolved.</p><ol class="plain quiz-holds">${held.map(q=>`<li><strong>Chapter ${q.chapter} · Quiz question ${q.number}</strong><p>${escape(q.prompt)}</p><p class="muted small">${escape(q.reason)}</p></li>`).join('')}</ol></details>
   <p class="muted small">Chapter 7 has no quiz export in this bank yet. Normal study sessions already favor these past quiz questions and include extra practice for coverage. Original questions are practice evidence, not a guarantee of final-exam coverage.</p>
 </div>`;
}
export function renderSqlRecallLibrary(cards) {
 return `<div class="page"><header class="page-head"><div><p class="eyebrow">CIS 3050 · Oracle SQL</p><h1 tabindex="-1">Query practice</h1></div>${action('Back to Today','library','outline')}</header>
   <section class="card quiz-panel"><h2>${cards.length} ungraded exercises</h2><p>Write SQL or predict the result, then compare your draft with a model response. The exercises are adapted from course slides and assignments.</p><div class="actions">${action('Start query practice','quiz-recall','primary')}</div></section></div>`;
}
export function renderQuizRecall(item,position,total,{open=false,draft=''}={}, {sql=false}={}) {
 const back = sql ? 'Back to query practice' : 'Back to quiz bank';
 const title = sql ? item.topic : `Chapter ${item.chapter} · Question ${item.number}`;
 const modelAnswer = sql ? `<pre class="sql-example">${escape(item.answer)}</pre>` : `<p>${escape(item.answer)}</p>`;
 return `<div class="page quiz-recall"><header class="page-head"><div><p class="eyebrow">${sql?'Oracle SQL':'Original quiz'} · self-check · ${position+1} / ${total}</p><h1 tabindex="-1">${escape(title)}</h1></div>${action(back,'quizzes','outline')}</header>
   <section class="card quiz-panel"><p class="quiz-recall-prompt${sql?' sql-prompt':''}">${escape(item.prompt)}</p><label for="quiz-recall-draft" class="muted small">${sql?'Your answer (optional, ungraded)':'Your recall (optional; not graded)'}<textarea id="quiz-recall-draft" rows="4" maxlength="4000" ${sql?'spellcheck="false"':''}>${escape(draft)}</textarea></label>
     ${open?`<div class="quiz-model"><h2>Model response</h2>${modelAnswer}<p class="muted">${escape(item.explanation)}</p><p class="mono muted small">${escape(item.reference)}</p></div>`:action('Reveal model response','quiz-reveal','primary')}
   </section><div class="actions">${position?action('Previous','quiz-card','outline',-1):''}${position<total-1?action('Next prompt','quiz-card',open?'primary':'outline',1):action(back,'quizzes',open?'primary':'outline')}</div>
   <p class="muted small">${sql?'Equivalent SQL queries may also be valid. This self-check leaves your scored session available to resume.':'Model responses are independently written using course or networking references. Pending grades or copied student submissions are not treated as official model answers. Your original scored session, if any, stays saved.'}</p></div>`;
}
