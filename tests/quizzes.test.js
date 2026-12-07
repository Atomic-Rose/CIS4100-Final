import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {quizCatalog,quizQuestions,quizRecall,quizSources,isSupportedQuizItem} from '../src/data/quiz-bank.js';
import {questions} from '../src/data/questions.js';
import {archiveQuestions} from '../src/data/archive.js';
import {createSession,setDraft,confirmCurrent,score,finishSession,recommend,similarQuestion} from '../src/logic/session.js';
import {freshProgress,validateProgress} from '../src/logic/storage.js';
import {renderQuizzes,renderQuizRecall} from '../src/views/quizzes.js';
const original=JSON.parse(await readFile(new URL('./fixtures/quiz-originals.json',import.meta.url),'utf8'));
const source=new Map(original.items.map(q=>[q.id,q]));
const bank=new Map([...questions,...quizQuestions,...archiveQuestions].map(q=>[q.id,q]));
test('the quiz catalog includes Chapter 12 and preserves all 142 previous prompts and choices',()=>{
 assert.equal(quizCatalog.length,181);assert.equal(new Set(quizCatalog.map(q=>q.id)).size,181);assert.deepEqual(quizSources,original.manifest);
 for(const q of quizCatalog.filter(q=>q.chapter!==12)){const old=source.get(q.id);assert.ok(old);for(const k of ['chapter','number','prompt','format','file'])assert.equal(q[k],old[k]);assert.deepEqual(q.choices,old.choices);
   assert.ok(!('grade' in q)&&!('learnerAnswer' in q)&&!('submission' in q));
 }
 assert.deepEqual([8,9,10,11,12].map(ch=>quizCatalog.filter(q=>q.chapter===ch).length),[35,36,36,35,39]);
});
test('scored pool consists solely of supported original objective items',()=>{
 assert.equal(quizQuestions.length,85);assert.equal(quizRecall.length,64);assert.equal(quizCatalog.filter(q=>!isSupportedQuizItem(q)).length,32);
 assert.equal(bank.size,questions.length+quizQuestions.length+archiveQuestions.length);
 for(const q of quizQuestions.filter(q=>q.chapter!==12)){const item=quizCatalog.find(i=>i.id===q.id);assert.equal(item.status,'slide-supported');assert.ok(['true-false','multiple-choice'].includes(q.type));assert.equal(q.origin,'quiz');assert.deepEqual(q.choices,source.get(q.id).choices);assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.choices.length);assert.ok(q.reference.includes(`Question ${item.number}`));assert.ok(q.slideEvidence.length);
   for(const evidence of q.slideEvidence){assert.ok(evidence.slides.length&&evidence.evidence);assert.ok(evidence.slides.every(n=>Number.isInteger(n)&&n>0));}
   if(q.quizSource.wording==='original')assert.equal(q.prompt,source.get(q.id).prompt);
 }
});
test('ambiguous keys and missing support never become scored quiz questions',()=>{
 for(const id of ['Q8-008','Q8-012','Q8-015','Q9-006','Q9-025','Q10-004','Q10-009','Q10-022','Q11-004','Q11-014','Q11-029']){
  const item=quizCatalog.find(q=>q.id===id);assert.ok(item.reason);assert.notEqual(item.status,'slide-supported');assert.ok(!quizQuestions.some(q=>q.id===id));
 }
 assert.ok(quizCatalog.find(q=>q.id==='Q11-004').prompt.includes('decks'));
 assert.match(quizCatalog.find(q=>q.id==='Q8-008').reason,/False/);
});
test('two missing formula images are explicitly restored from the original PDF, with original text retained',()=>{
 for(const id of ['Q10-024','Q10-025']){const q=quizQuestions.find(q=>q.id===id);assert.equal(q.quizSource.wording,'formula-transcribed');assert.equal(q.quizSource.originalPrompt,source.get(id).prompt);assert.match(q.prompt,/rotations per second/);assert.match(q.reference,/PDF, page 6/);}
 assert.equal(quizQuestions.find(q=>q.id==='Q10-024').choices[quizQuestions.find(q=>q.id==='Q10-024').answer],'Average latency');
 assert.equal(quizQuestions.find(q=>q.id==='Q10-025').choices[quizQuestions.find(q=>q.id==='Q10-025').answer],'Transfer time');
});
test('mixed quiz mocks balance across all five supplied chapters, cap pools and preserve mappings',()=>{
 const s=createSession(quizQuestions,{size:20,mock:true,seed:'quiz-mock'});assert.equal(s.items.length,20);assert.equal(new Set(s.items.map(i=>i.id)).size,20);
 for(const ch of [8,9,10,11,12])assert.equal(s.items.filter(i=>bank.get(i.id).chapter===ch).length,4);
 assert.deepEqual(s.items,createSession(quizQuestions,{size:20,mock:true,seed:'quiz-mock'}).items);
 const small=quizQuestions.filter(q=>q.chapter===11);assert.equal(createSession(small,{size:40}).items.length,small.length);
 const p=freshProgress();p.active=s;setDraft(s,0);assert.deepEqual(validateProgress({version:3,...p},bank).active,s);
});
test('quiz grading is deferred for mocks and recommendations/similar questions stay in the original quiz pool',()=>{
 const p=freshProgress();p.active=createSession(quizQuestions,{size:20,mock:true});const first=bank.get(p.active.items[0].id);setDraft(p.active,first.answer);confirmCurrent(p.active);assert.deepEqual(p.latest,{});
 const result=finishSession(p,bank);assert.equal(result.correct,1);assert.equal(p.latest[first.id].correct,true);
 const missed=quizQuestions.find(q=>q.type==='multiple-choice');const entries=[{question:missed,correct:false,pick:(missed.answer+1)%4,status:'answered'}];const rec=recommend(entries,quizQuestions);assert.ok(rec.pool.every(q=>q.origin==='quiz'));
 const session=createSession([missed]);const match=similarQuestion(missed,quizQuestions,session);if(match)assert.equal(match.question.origin,'quiz');
});
test('recall preserves original fill-in/written prompts and shows model answers only after reveal',()=>{
 for(const q of quizRecall.filter(q=>q.chapter!==12)){assert.equal(q.prompt,source.get(q.id).prompt);assert.equal(typeof q.answer,'string');assert.ok(q.reference&&q.slideEvidence.length);assert.ok(!quizQuestions.some(i=>i.id===q.id));}
 const q=quizRecall[0],hidden=renderQuizRecall(q,0,quizRecall.length),open=renderQuizRecall(q,0,quizRecall.length,{open:true});assert.ok(!hidden.includes(q.answer));assert.ok(open.includes(q.answer));assert.match(open,/not graded/);
 const library=renderQuizzes(quizCatalog,quizQuestions,quizRecall,freshProgress());assert.match(library,/85 questions ready/);assert.match(library,/64 original fill-in/);assert.match(library,/32 items held/);assert.ok(library.includes('data-action="quiz-practice"'));assert.ok(!library.includes('0 / 3 pts'));
});
test('admitted quiz prompts and model explanations do not require an unseen resource',()=>{
 const pointers=/\b(?:slides?|textbooks?|diagram|drawing)\b|\b(?:the|this) (?:course|chapter|device table)\b/i;
 for(const q of [...quizQuestions,...quizRecall]){
   assert.doesNotMatch(q.prompt,pointers,q.id);
   assert.doesNotMatch(q.explanation,pointers,q.id);
   assert.ok(q.prompt.trim()&&!/formula\s*\?$/.test(q.prompt),q.id);
 }
});


test('normal sampling favors past quizzes while preserving coverage and sparse-pool behavior',()=>{
 const pool=[...questions,...quizQuestions];
 for(let n=0;n<20;n++){
  const s=createSession(pool,{size:20,seed:`normal-${n}`,mock:true});
  assert.ok(s.items.filter(i=>bank.get(i.id).origin==='quiz').length>=15);
  for(let c=7;c<=12;c++){
   const count=s.items.filter(i=>bank.get(i.id).chapter===c).length;
   assert.ok(count===3||count===4,`Chapter ${c}: ${count}`);
  }
  const chapter=createSession(pool.filter(q=>q.chapter===8),{size:10,seed:`chapter-${n}`});
  assert.equal(chapter.items.filter(i=>bank.get(i.id).origin==='quiz').length,8);
 }
 const all=createSession(pool,{size:999,seed:'all'});assert.equal(all.items.length,pool.length);assert.equal(new Set(all.items.map(i=>i.id)).size,pool.length);
});

test('Chapter 12 admits all 39 supplied items as objective practice or ungraded recall', () => {
 const catalog = quizCatalog.filter(q => q.chapter === 12);
 const scored = quizQuestions.filter(q => q.chapter === 12);
 const recall = quizRecall.filter(q => q.chapter === 12);
 assert.deepEqual(catalog.map(q => q.number), Array.from({length: 39}, (_, i) => i + 1));
 assert.equal(scored.filter(q => q.type === 'true-false').length, 13);
 assert.equal(scored.filter(q => q.type === 'multiple-choice').length, 12);
 assert.equal(recall.filter(q => q.format === 'fill-in').length, 10);
 assert.equal(recall.filter(q => q.format === 'written').length, 4);
 for (const q of scored) {
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length);
  assert.match(q.reference, /Independently checked study answer/);
 }
 assert.equal(bank.get('Q12-008').choices[bank.get('Q12-008').answer], 'True');
 assert.equal(bank.get('Q12-006').choices[bank.get('Q12-006').answer], 'True');
 assert.equal(bank.get('Q12-010').choices[bank.get('Q12-010').answer], 'True');
 assert.equal(bank.get('Q12-032').choices[bank.get('Q12-032').answer], 'Edge router');
 assert.equal(recall.find(q => q.number === 14).answer, 'Uniform Resource Locator');
 assert.equal(recall.find(q => q.number === 22).answer, 'International Organization for Standardization');
 assert.match(recall.find(q => q.number === 37).answer, /435/);
});
