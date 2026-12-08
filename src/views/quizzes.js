import { action, escape } from './components.js';
import { isSupportedQuizItem, quizChapterNumbers } from '../data/quiz-bank.js';
import { practiceTables } from '../data/sql-practice-schema.js';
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
 return `<div class="page"><header class="page-head"><div><p class="eyebrow">CIS 3050 · Oracle SQL</p><h1 tabindex="-1">Write SQL</h1></div>${action('Back to Today','library','outline')}</header>
   <section class="card quiz-panel"><h2>${cards.length} ungraded exercises</h2><p>Draft a query and compare it with a model answer and the expected result. The exercises work offline and leave your quiz progress intact.</p><div class="actions">${action('Open drill','quiz-recall','primary')}</div></section>
   <details class="card quiz-panel"><summary>Run queries in Oracle (optional)</summary>
     <ol><li>In a practice schema, open Oracle APEX SQL Workshop → SQL Scripts. Upload the setup script and run it once.</li>
     <li>Run your draft or a model query in SQL Commands. In Oracle FreeSQL, you can paste the setup script and run it in your worksheet.</li>
     <li>Run the reset script between data-change exercises to restore the three sample tables. If you created STUD_CONTACT_PRACTICE for the CREATE TABLE exercise, drop that table separately before repeating it.</li></ol>
     <div class="actions">${action('Download setup script','sql-download','outline','setup')}${action('Download reset script','sql-download','outline','reset')}</div>
   </details></div>`;
}
function sqlTable(label, columns, rows) {
 return `<div class="sql-table-scroll" role="region" aria-label="${escape(label)}" tabindex="0"><table>
   <caption>${escape(label)}</caption><thead><tr>${columns.map(name => `<th scope="col">${escape(name)}</th>`).join('')}</tr></thead>
   <tbody>${rows.map(row => `<tr>${row.map(value => `<td>${escape(value ?? 'NULL')}</td>`).join('')}</tr>`).join('')}</tbody>
 </table></div>`;
}
function renderSqlWriting(item, position, total, {open, draft}) {
 const {label, columns, rows} = item.result;
 return `<div class="page quiz-recall sql-writing"><header class="page-head"><div><p class="eyebrow">Write SQL · Exercise ${position+1} of ${total}</p><h1 tabindex="-1">${escape(item.topic)}</h1></div>${action('Back to Write SQL','quizzes','outline')}</header>
   <div class="sql-writing-grid">
     <section class="card quiz-panel"><p class="quiz-recall-prompt">${escape(item.prompt)}</p>
       <label for="quiz-recall-draft" class="muted small">Your query (optional, ungraded)</label>
       <textarea id="quiz-recall-draft" rows="6" maxlength="4000" spellcheck="false" autocapitalize="off" autocomplete="off">${escape(draft)}</textarea>
       <div class="actions">${open?'':action('Reveal model query','quiz-reveal','primary')}${action('Copy query','sql-copy','outline','draft')}</div>
     </section>
     ${item.tables.map(name => {
       const table = practiceTables[name];
       return `<section class="card quiz-panel"><h2>${escape(name)}</h2>
         <pre class="sql-example">${escape(table.columns.map(([column, spec]) => `${column} ${spec}`).join('\n'))}</pre>
         ${sqlTable('Sample rows', table.columns.map(([column]) => column), table.rows)}
       </section>`;
     }).join('')}
   </div>
   ${open?`<section class="card quiz-panel"><h2 id="sql-model" tabindex="-1">Model query</h2>
     <pre class="sql-example">${escape(item.answer)}</pre>
     ${action('Copy model query','sql-copy','outline','model')}
     <textarea id="sql-copy-model" aria-label="Model query for manual copying" rows="5" readonly hidden>${escape(item.answer)}</textarea>
     <p>${escape(item.explanation)}</p>${sqlTable(label, columns, rows)}
     <p class="muted small">Equivalent Oracle queries may also be valid.</p>
   </section>`:''}
   <div class="actions">${position?action('Previous exercise','quiz-card','outline',-1):''}${position<total-1?action('Next exercise','quiz-card',open?'primary':'outline',1):action('Finish drill','quizzes','primary')}</div>
   <p class="mono muted small">${escape(item.reference)}</p>
 </div>`;
}
export function renderQuizRecall(item,position,total,{open=false,draft=''}={}, {sql=false}={}) {
 if (sql) return renderSqlWriting(item, position, total, {open, draft});
 const back = 'Back to quiz bank';
 return `<div class="page quiz-recall"><header class="page-head"><div><p class="eyebrow">Original quiz · self-check · ${position+1} / ${total}</p><h1 tabindex="-1">Chapter ${item.chapter} · Question ${item.number}</h1></div>${action(back,'quizzes','outline')}</header>
   <section class="card quiz-panel"><p class="quiz-recall-prompt">${escape(item.prompt)}</p><label for="quiz-recall-draft" class="muted small">Your recall (optional; not graded)<textarea id="quiz-recall-draft" rows="4" maxlength="4000">${escape(draft)}</textarea></label>
     ${open?`<div class="quiz-model"><h2>Model response</h2><p>${escape(item.answer)}</p><p class="muted">${escape(item.explanation)}</p><p class="mono muted small">${escape(item.reference)}</p></div>`:action('Reveal model response','quiz-reveal','primary')}
   </section><div class="actions">${position?action('Previous','quiz-card','outline',-1):''}${position<total-1?action('Next prompt','quiz-card',open?'primary':'outline',1):action(back,'quizzes',open?'primary':'outline')}</div>
   <p class="muted small">Model responses are independently written using course or networking references. Pending grades or copied student submissions are not treated as official model answers. Your original scored session, if any, stays saved.</p></div>`;
}
