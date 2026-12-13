// Runs the actual offline application controller in an isolated DOM adapter.
// This checks orchestration and packaging; it does not replace real browser layout QA.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {questions as extraQuestions} from '../src/data/questions.js';
import {quizQuestions,quizRecall} from '../src/data/quiz-bank.js';
const questions=[...extraQuestions,...quizQuestions];
const assignmentSeven=extraQuestions.filter(q=>q.chapter===7 && /\bAssignment 7\.\d+/.test(q.reference));
import {archiveQuestions} from '../src/data/archive.js';
import {createSession,setDraft,confirmCurrent,finishSession} from '../src/logic/session.js';
import {freshProgress} from '../src/logic/storage.js';
import {escape} from '../src/views/components.js';
import {sqlQuestions,sqlRecall} from '../src/data/oracle-sql.js';
const html=await readFile(new URL('../offline/SmartPrep.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function harness(saved=null,{blocked=false,prefs=null,AudioContext,seedValues}={}){
 const events={},rootEvents={},dialogEvents={},values=seedValues ?? new Map(saved?[['smartprep-finals-v1',saved]]:[]),intervals=[];
 if(prefs)values.set('smartprep-finals-v1.prefs',JSON.stringify(prefs));
 const element=()=>({hidden:false,innerHTML:'',textContent:'',disabled:false,open:false,focus(){},setAttribute(k,v){this[k]=v;},addEventListener(){}});
 const root=element(),warning=element(),notice=element(),dialog=element(),heading=element(),feedback=element(),next=element(),flag=element(),navigator=element(),timer=element();
 const controls={'#scope':{value:'finals'},'#topic':{value:'',replaceChildren(){},add(){}},'#length':{value:'10'},'#mock-length':{value:'20'},'#minutes':{value:'0'}};
 const misc=new Map();
 root.addEventListener=(type,fn)=>rootEvents[type]=fn;
 root.querySelector=selector=>controls[selector]||({'h1':heading,'.feedback':feedback,'[data-action="next"]':next,'[data-action="flag"]':flag,'.navigator':navigator,'#timer':timer}[selector])||null;
 root.querySelectorAll=()=>[];
 dialog.addEventListener=(type,fn)=>dialogEvents[type]=fn;
 dialog.showModal=()=>{dialog.open=true};
 dialog.close=value=>{dialog.returnValue=value;dialog.open=false;dialogEvents.close?.()};
 const document={activeElement:null,body:{dataset:{}},querySelector(selector){return {'#main':root,'#storage-status':warning,'#notice':notice,'#confirm-dialog':dialog}[selector]||misc.get(selector)|| (misc.set(selector,element()),misc.get(selector));},addEventListener:(type,fn)=>events[type]=fn,createElement:()=>({click(){}})};
 let reloads = 0;
 const context=vm.createContext({document,navigator:{},AudioContext,window:{scrollTo(){},location:{reload(){reloads++;}}},structuredClone,console,Date,Math,Map,Set,Blob,URL,Option:function(text,value){this.text=text;this.value=value;},localStorage:{get length(){return values.size;},key(i){return [...values.keys()][i];},getItem(k){if(blocked)throw Error('blocked');return values.get(k)},setItem(k,v){if(blocked)throw Error('blocked');values.set(k,v);}},setInterval:fn=>intervals.push(fn),setTimeout:()=>0,clearTimeout:()=>{}});
 vm.runInContext(script,context,{timeout:3000});
 const click=(action,value='')=>rootEvents.click({target:{closest:()=>({dataset:{action,value:String(value)},setAttribute(){},textContent:''})}});
 const key=(key)=>events.keydown({key,target:{closest:()=>null},preventDefault(){}});
 const importFile=async(raw,legacy=false)=>{
   rootEvents.change({target:{id:legacy?'import-legacy':'import-progress',files:[{size:100,text:async()=>typeof raw==='string'?raw:JSON.stringify(raw)}]}});
   await new Promise(setImmediate);
 };
 const switchCourse = value => rootEvents.change({target:{id:'course-selector',value}});
 const draftSql = value => rootEvents.input({target:{id:'quiz-recall-draft',value}});
 const type = value => rootEvents.input({target:{id:'fill-answer',value}});
 const check = (name,value,checked=true) => rootEvents.change({target:{name,value:String(value),checked}});
 return {root,type,check,warning,notice,dialog,controls,values,intervals,click,key,importFile,switchCourse,draftSql,reloads:()=>reloads,confirm:()=>dialog.close('confirm'),cancel:()=>dialog.close('cancel'),state:()=>JSON.parse(values.get('smartprep-finals-v1'))};
}

test('Write SQL hides solutions until reveal and preserves drafts and both course saves', () => {
 const values = new Map();
 const app = harness(null, {seedValues:values});
 app.click('library');
 assert.doesNotMatch(app.root.innerHTML, />Write SQL</);
 app.click('mixed');
 app.click('exit');
 app.switchCourse('cis3050');
 const sql = harness(null, {seedValues:values});
 sql.click('mixed');
 sql.click('exit');
 const saveKeys = ['smartprep-finals-v1','smartprep-cis3050-v2'];
 const saves = saveKeys.map(key => values.get(key));
 assert.ok(saves.every(Boolean));
 assert.match(sql.root.innerHTML, />Write SQL drills \(ungraded\)</);
 sql.click('quizzes');
 assert.match(sql.root.innerHTML, /9 ungraded exercises/);
 sql.click('quiz-recall');
 assert.match(sql.root.innerHTML, /Sample rows/);
 assert.doesNotMatch(sql.root.innerHTML, /SELECT emp_id, emp_name/);
 sql.draftSql('SELECT * FROM EMP_PRACTICE;');
 sql.click('quiz-reveal');
 assert.match(sql.root.innerHTML, /SELECT emp_id, emp_name/);
 assert.match(sql.root.innerHTML, /Expected rows/);
 sql.click('quiz-card',1);
 assert.doesNotMatch(sql.root.innerHTML, /SELECT \* FROM EMP_PRACTICE/);
 const reopened = harness(null, {seedValues:values});
 reopened.click('quizzes');
 reopened.click('quiz-recall');
 reopened.click('quiz-card',-1);
 assert.match(reopened.root.innerHTML, /SELECT \* FROM EMP_PRACTICE/);
 assert.doesNotMatch(reopened.root.innerHTML, /SELECT emp_id, emp_name/);
 assert.deepEqual(saveKeys.map(key => values.get(key)),saves);
});

test('Oracle chapter practice grades multiple choice, True/False and typed fill-in answers', () => {
 const app = harness(null,{seedValues:new Map([['smartprep-course','cis3050']])});
 const pool = sqlQuestions.filter(q=>q.chapter===1);
 assert.deepEqual([...new Set(pool.map(q=>q.type))].sort(),['fill','multiple-choice','true-false']);
 app.click('chapter',1);
 assert.match(app.root.innerHTML,new RegExp(`Practice all · ${pool.length} questions`));
 app.click('chapter-practice-all',1);
 const state = () => JSON.parse(app.values.get('smartprep-cis3050-v2'));
 const session = state().active;
 assert.deepEqual(session.items.map(item=>item.id).sort(),pool.map(q=>q.id).sort());
 for (const item of session.items) {
   const q = pool.find(q=>q.id===item.id);
   assert.ok(app.root.innerHTML.includes(escape(q.prompt.split('\n\n')[0])));
   if (q.type==='fill') {
     assert.match(app.root.innerHTML,/id="fill-answer"/);
     app.key('a'); // letter keys never pick a fill-in's internal choice
     assert.equal(JSON.parse(app.values.get('smartprep-cis3050-v2')).active.draft ?? null,null);
     app.type(`  ${q.accept.at(-1).toUpperCase()}. `);
   } else app.key(q.type==='true-false' ? q.choices[q.answer][0] : String(item.order.indexOf(q.answer)+1));
   app.key('Enter');
   assert.equal(state().latest[q.id].correct,true,q.id);
   assert.match(app.root.innerHTML,/Correct answer/);
   if (item!==session.items.at(-1)) app.click('next');
 }
 // Locked options and True/False keep their source order; graded by original index, not displayed letter.
 for (const item of state().active.items) {
   const q = pool.find(q=>q.id===item.id);
   if (q.lockOrder || q.type!=='multiple-choice') assert.deepEqual(item.order,q.choices.map((_,i)=>i),q.id);
 }
});

test('Oracle fill-in grading, I was right, answer-key notes, tables and badges', () => {
 const app = harness(null,{seedValues:new Map([['smartprep-course','cis3050']])});
 const state = () => JSON.parse(app.values.get('smartprep-cis3050-v2'));
 // A wrong typed answer is marked incorrect, then "I was right" fixes the saved outcome and history.
 app.click('retry-one','SQL3050v2-1-23');
 assert.match(app.root.innerHTML,/badge-converted">Converted</);
 app.type('transaction ctrl lang');
 app.click('next');
 assert.equal(state().latest['SQL3050v2-1-23'].correct,false);
 assert.match(app.root.innerHTML,/Incorrect/);
 assert.match(app.root.innerHTML,/data-action="fill-override"/);
 app.click('fill-override','SQL3050v2-1-23');
 assert.equal(state().latest['SQL3050v2-1-23'].correct,true);
 assert.equal(state().first['SQL3050v2-1-23'].correct,true);
 assert.deepEqual(state().attempts['SQL3050v2-1-23'].map(a=>a.correct),[true]);
 assert.match(app.root.innerHTML,/Marked correct by you/);
 assert.doesNotMatch(app.root.innerHTML,/data-action="fill-override"/);
 // Case-sensitive fill: INITCAP output must keep its capitalization.
 app.click('retry-one','SQL3050v2-6-05'); app.confirm();
 app.type('i am in cis-3050 class.');
 app.click('next');
 assert.equal(state().latest['SQL3050v2-6-05'].correct,false);
 app.click('retry-one','SQL3050v2-6-05'); app.confirm();
 app.type('I Am In Cis-3050 Class');
 app.click('next');
 assert.equal(state().latest['SQL3050v2-6-05'].correct,true);
 // Answer-key note shows only after answering.
 app.click('retry-one','SQL3050v2-3-14'); app.confirm();
 assert.doesNotMatch(app.root.innerHTML,/Answer-key note/);
 const noted = sqlQuestions.find(q=>q.id==='SQL3050v2-3-14');
 app.click('pick',noted.answer); app.click('next');
 assert.match(app.root.innerHTML,/<aside class="answer-key-note"[^>]*><h3>Answer-key note<\/h3>/);
 assert.match(app.root.innerHTML,/Home Assignment 10-2, #8/);
 // Table questions show the table above the question with NULL in gray italics.
 app.click('retry-one','SQL3050v2-8-28'); app.confirm();
 assert.match(app.root.innerHTML,/<details class="data-table card" open>/);
 assert.match(app.root.innerHTML,/<td class="null-cell">NULL<\/td>/);
 assert.match(app.root.innerHTML,/<pre class="prompt-sql"><code>SELECT stud_name FROM student WHERE stud_email IS NULL;<\/code><\/pre>/);
 assert.match(app.root.innerHTML,/badge-table">Table</);
 assert.ok(app.root.innerHTML.indexOf('data-table') < app.root.innerHTML.indexOf('<h1'));
});

test('Oracle study modes: chapters, professor, read the table, mixed exam and missed questions', () => {
 const app = harness(null,{seedValues:new Map([['smartprep-course','cis3050']])});
 const state = () => JSON.parse(app.values.get('smartprep-cis3050-v2'));
 const bankOf = id => sqlQuestions.find(q=>q.id===id);
 assert.match(app.root.innerHTML,/Study modes/);
 assert.equal((app.root.innerHTML.match(/name="sql-chapter"/g)||[]).length,8);
 assert.match(app.root.innerHTML,/Reset progress/);
 app.click('sql-chapters');
 assert.match(app.notice.textContent,/Pick at least one chapter/);
 app.check('sql-chapter',2); app.check('sql-chapter',5);
 app.click('sql-chapters');
 assert.ok(state().active.items.every(i=>[2,5].includes(bankOf(i.id).chapter)));
 assert.equal(state().active.label,'Chapters 2, 5');
 app.click('exit');
 app.click('sql-professor'); app.confirm();
 assert.ok(state().active.items.every(i=>bankOf(i.id).bankOrigin==='instructor'));
 app.click('exit');
 app.click('sql-table'); app.confirm();
 assert.ok(state().active.items.every(i=>bankOf(i.id).chapter===8));
 app.click('exit');
 app.click('sql-exam'); app.confirm();
 assert.equal(state().active.items.length,50);
 assert.equal(state().active.mock,true);
 app.click('exit');
 app.click('sql-missed');
 assert.match(app.notice.textContent,/No missed questions/);
 // Miss one question; it stays in Missed until answered correctly twice in a row.
 const q = sqlQuestions.find(q=>q.id==='SQL3050v2-4-01');
 const answer = correct => { app.click('retry-one',q.id); app.confirm(); app.click('pick',correct?q.answer:(q.answer+1)%4); app.click('next'); app.click('exit'); };
 answer(false); answer(true);
 app.click('sql-missed'); app.confirm();
 assert.deepEqual(state().active.items.map(i=>i.id),[q.id]);
 app.click('exit');
 answer(true);
 app.click('sql-missed'); app.confirm();
 assert.match(app.notice.textContent,/No missed questions/);
});

test('fill-in focus: flashcards, choices warm-up, typed practice with misses first, and a typed test', () => {
 const app = harness(null,{seedValues:new Map([['smartprep-course','cis3050']])});
 const state = () => JSON.parse(app.values.get('smartprep-cis3050-v2'));
 const fills = sqlQuestions.filter(q=>q.type==='fill');
 app.click('library');
 assert.match(app.root.innerHTML,/Fill-in-the-blank focus/);
 assert.match(app.root.innerHTML,/31 questions · chapters 1, 2, 5, 6, 7/);
 // Step 1: flashcards of fill-ins only, with the accepted variants on the back.
 app.click('fill-flashcards');
 assert.match(app.root.innerHTML,/Fill-in flashcards/);
 assert.match(app.root.innerHTML,/1 of 31/);
 assert.match(app.root.innerHTML,/data-action="library"[^>]*>Back to Today/);
 app.click('flash-reveal');
 assert.match(app.root.innerHTML,/id="flashcard-answer"/);
 app.click('flash-rate','review');
 assert.equal(Object.values(JSON.parse(app.values.get('smartprep-cis3050-v2.flash-ratings'))).filter(v=>v===false).length,1);
 // Step 2: choices copies have four options and do not touch the typed question's score.
 app.click('library');
 app.click('fill-choices');
 let s = state().active;
 assert.equal(s.label,'Fill-in · multiple choice');
 assert.equal(s.items.length,10);
 assert.ok(s.items.every(i=>i.id.endsWith('-choices') && i.order.length===4));
 assert.match(app.root.innerHTML,/Fill-in · choices/);
 const first = s.items[0].id;
 app.click('pick',1); app.click('next');
 assert.equal(state().latest[first].correct,false);
 assert.equal(state().latest[first.replace(/-choices$/,'')],undefined);
 app.click('exit');
 // Step 3: typed practice puts a typed miss first.
 const missed = fills.find(q=>q.id==='SQL3050v2-6-11');
 app.click('fill-practice'); app.confirm();
 s = state().active;
 assert.ok(s.items.every(i=>fills.some(q=>q.id===i.id)));
 app.click('exit');
 app.click('retry-one',missed.id); app.confirm(); app.type('5'); app.click('next'); app.click('exit');
 app.click('fill-practice'); app.confirm();
 assert.equal(state().active.items[0].id,missed.id);
 app.click('exit');
 app.click('fill-choices'); app.confirm();
 const front = state().active.items.slice(0,2).map(i=>i.id).sort();
 assert.deepEqual(front,[first,`${missed.id}-choices`].sort());
 app.click('exit');
 // Step 4: the test is every fill-in, typed, answers at the end.
 app.click('fill-test'); app.confirm();
 s = state().active;
 assert.equal(s.mock,true);
 assert.equal(s.items.length,31);
 assert.deepEqual(s.items.map(i=>i.id).sort(),fills.map(q=>q.id).sort());
 app.click('exit');
 app.click('library');
 assert.match(app.root.innerHTML,/1 to review/);
});

test('Oracle mock results let a typed answer be accepted with I was right', () => {
 const app = harness(null,{seedValues:new Map([['smartprep-course','cis3050']])});
 const state = () => JSON.parse(app.values.get('smartprep-cis3050-v2'));
 app.click('sql-exam');
 const s = state().active;
 const fillIndex = s.items.findIndex(i=>sqlQuestions.find(q=>q.id===i.id).type==='fill');
 assert.ok(fillIndex>=0);
 app.click('goto',fillIndex);
 app.type('definitely not it');
 app.click('submit'); app.confirm();
 const id = s.items[fillIndex].id;
 assert.equal(state().latest[id].correct,false);
 assert.match(app.root.innerHTML,/definitely not it/);
 const before = Number(app.root.innerHTML.match(/(\d+) of 50 correct/)[1]);
 app.click('fill-override',id);
 assert.equal(state().latest[id].correct,true);
 assert.equal(Number(app.root.innerHTML.match(/(\d+) of 50 correct/)[1]),before+1);
});

test('courses resume independent sessions and isolate mixed practice, review, backups and reset', async () => {
 const legacy = freshProgress();
 const co = extraQuestions.find(q => q.chapter === 7);
 legacy.active = createSession([co]);
 setDraft(legacy.active, co.answer);
 const coSave = JSON.stringify({version:3,...legacy});
 const values = new Map([
  ['smartprep-finals-v1',coSave],
  ['smartprep-finals-v1.backup-100','{}'],
  ['smartprep-cis3050-v2.backup-200','{}'],
 ]);
 const open = () => harness(null,{seedValues:values});
 let app = open();
 app.click('resume');
 assert.match(app.root.innerHTML, /Chapter 7/);
 app.click('exit');
 const original = values.get('smartprep-finals-v1');
 app.switchCourse('cis3050');
 assert.equal(app.reloads(),1);
 app = open();
 assert.match(app.root.innerHTML,/CIS 3050 · Oracle SQL/);
 app.click('settings');
 assert.match(app.root.innerHTML,/5–7 p.m./);
 assert.match(app.root.innerHTML,/smartprep-finals-v1.backup-200/);
 assert.doesNotMatch(app.root.innerHTML,/smartprep-finals-v1.backup-100/);
 await app.importFile(JSON.parse(coSave));
 assert.match(app.notice.textContent,/different course/);
 app.click('mixed');
 const sqlState = () => JSON.parse(values.get('smartprep-cis3050-v2'));
 assert.ok(sqlState().active.items.every(i => i.id.startsWith('SQL3050v2-')));
 const q = sqlQuestions.find(q => q.id === sqlState().active.items[0].id);
 app.click('pick',(q.answer+1)%q.choices.length);
 app.click('next');
 app.click('exit');
 const sqlActive = sqlState().active;
 app.switchCourse('cis4100');
 app = open();
 assert.deepEqual(app.state().active,legacy.active);
 assert.equal(values.get('smartprep-finals-v1'),original);
 app.switchCourse('cis3050');
 app = open();
 app.click('resume');
 assert.deepEqual(sqlState().active,sqlActive);
 app.click('exit');
 app.click('review-due');
 app.confirm();
 assert.deepEqual(sqlState().active.items.map(i=>i.id),[q.id]);
 app.click('reset');
 app.confirm();
 assert.equal(sqlState().active,null);
 assert.deepEqual(sqlState().latest,{});
 assert.equal(values.get('smartprep-finals-v1'),original);
});
test('offline file contains all local data and no runtime external dependencies',()=>{
 assert.ok(html.includes('C1-001'));assert.ok(html.includes('C11-'));assert.ok(!/<script[^>]+src=|<link[^>]+rel="stylesheet"/.test(html));assert.ok(!/\bimport\s*\{/.test(script));
});

test('practice completes with keyboard answers, preserves explanations, and starts a new session', () => {
 const app = harness();
 app.click('library');
 app.controls['#length'].value = '2';
 app.click('chapter-practice', 8);
 const session = app.state().active;
 const [first, second] = session.items;
 const correct = questions.find(q => q.id === first.id);
 const missed = questions.find(q => q.id === second.id);

 app.key(String(first.order.indexOf(correct.answer) + 1));
 app.key('Enter');
 assert.ok(app.root.innerHTML.includes(correct.explanation));
 app.click('next');
 const wrongChoice = (missed.answer + 1) % missed.choices.length;
 app.key(String(second.order.indexOf(wrongChoice) + 1));
 app.key('Enter');
 assert.ok(app.root.innerHTML.includes(missed.explanation));
 app.click('submit');
 app.confirm();

 const completed = app.state();
 assert.equal(completed.active, null);
 assert.equal(completed.history.at(-1).id, session.id);
 assert.ok(app.root.innerHTML.includes('Session results'));
 assert.equal(completed.latest[correct.id].correct, true);
 assert.equal(completed.latest[missed.id].correct, false);
 app.click('library');
 app.click('chapter-practice', 8);
 assert.notEqual(app.state().active.id, session.id);
 assert.deepEqual(app.state().latest, completed.latest);
});

test('reopened results prioritize the scored miss even after a correct unscored repeat', () => {
 const app = harness();
 app.click('library');
 app.controls['#length'].value = '2';
 app.click('chapter-practice', 7);
 const original = app.state().active;
 const missed = questions.find(q => q.id === original.items[0].id);

 app.click('pick', (missed.answer + 1) % missed.choices.length);
 app.click('next');
 app.click('next');
 assert.equal(app.state().active.followUp?.id, missed.id);
 app.click('pick', missed.answer);
 app.click('next');
 assert.match(app.root.innerHTML, /role="status">Correct on retry<\/h2>/);
 app.click('next');
 app.click('skip');
 app.confirm();
 assert.equal(app.state().latest[missed.id].correct, true);
 assert.match(app.root.innerHTML, /class="score-heading">0 of 2 correct</);
 assert.match(app.root.innerHTML, /class="score-breakdown muted">1 incorrect · 1 skipped</);
 assert.match(app.root.innerHTML, /You corrected 1 answer on retry\./);
 const reviewButton = /class="button primary large review-missed" data-action="retry"[^>]*>Review missed questions</;
 assert.match(app.root.innerHTML, reviewButton);

 const reloaded = harness(JSON.stringify(app.state()));
 reloaded.click('progress');
 reloaded.click('history', original.id);
 assert.match(reloaded.root.innerHTML, reviewButton);
 assert.match(reloaded.root.innerHTML, /You corrected 1 answer on retry\./);
 assert.match(reloaded.root.innerHTML, /class="score-heading">0 of 2 correct</);
 assert.match(reloaded.root.innerHTML, /class="score-breakdown muted">1 incorrect · 1 skipped</);
 reloaded.click('retry');
 assert.deepEqual(reloaded.state().active.items.map(item => item.id), [missed.id]);
 assert.deepEqual(reloaded.state().history, app.state().history);

 reloaded.click('pick', missed.answer);
 reloaded.click('next');
 reloaded.click('next');
 reloaded.confirm();
 assert.doesNotMatch(reloaded.root.innerHTML, /data-action="retry"/);
 assert.doesNotMatch(reloaded.root.innerHTML, /You corrected|0 fixed/);
 assert.match(reloaded.root.innerHTML, /data-action="mixed"[^>]*>Practice another 10</);
 assert.match(reloaded.root.innerHTML, /class="score-breakdown muted">All answers correct</);
});

test('results return to Today, the quiz bank, or the list that opened them', () => {
 const app = harness();
 app.click('library');
 app.click('mock');
 checkQuizAnswer(app, false);
 app.click('submit');
 app.confirm();
 const regular = app.state();
 assert.match(app.root.innerHTML, /<header class="results-header">.*data-action="library"[^>]*>Back to Today</);
 assert.match(app.root.innerHTML, /data-action="retry"[^>]*>Review missed questions</);
 app.click('library');
 assert.deepEqual(app.state(), regular);

 app.click('quizzes');
 app.click('quiz-scope', 12);
 app.click('quiz-practice');
 checkQuizAnswer(app, true);
 app.click('submit');
 app.confirm();
 const completed = app.state();
 const originalQuizId = completed.history.at(-1).id;
 assert.match(app.root.innerHTML, /<header class="results-header">.*data-action="quizzes"[^>]*>Back to quiz bank</);
 app.click('quizzes');
 assert.match(app.root.innerHTML, /34 questions ready to practice/);
 assert.deepEqual(app.state(), completed);

 const reloaded = harness(JSON.stringify(completed));
 reloaded.click('progress');
 reloaded.click('history', originalQuizId);
 assert.match(reloaded.root.innerHTML, /<header class="results-header">.*data-action="progress"[^>]*>Back to Progress</);
 reloaded.click('progress');
 assert.match(reloaded.root.innerHTML, /Recent sessions/);
 reloaded.click('history-list');
 reloaded.click('history', originalQuizId);
 assert.match(reloaded.root.innerHTML, /<header class="results-header">.*data-action="history-list"[^>]*>Back to History</);
 reloaded.click('history-list');
 assert.match(reloaded.root.innerHTML, /<h1 tabindex="-1">History<\/h1>/);
 assert.deepEqual(reloaded.state(), completed);
});

test('partial results distinguish scored misses, skips, and unanswered questions after reload', () => {
 const mock = harness();
 mock.click('library');
 mock.click('mock');
 checkQuizAnswer(mock, false);
 mock.click('submit');
 mock.confirm();
 assert.match(mock.root.innerHTML, /class="score-heading">0 of 20 correct</);
 assert.match(mock.root.innerHTML, /class="score-breakdown muted">1 incorrect · 19 unanswered</);

 const practice = harness();
 practice.click('library');
 practice.controls['#length'].value = '3';
 practice.click('chapter-practice', 7);
 checkQuizAnswer(practice, true);
 practice.click('next');
 practice.click('skip');
 practice.click('submit');
 practice.confirm();
 const summary = /class="score-breakdown muted">1 skipped · 1 unanswered</;
 assert.match(practice.root.innerHTML, summary);
 assert.doesNotMatch(practice.root.innerHTML, /All answers correct|data-action="retry"/);
 const saved = practice.state();
 const reloaded = harness(JSON.stringify(saved));
 reloaded.click('history', saved.history[0].id);
 assert.match(reloaded.root.innerHTML, /class="score-heading">1 of 3 correct</);
 assert.match(reloaded.root.innerHTML, summary);
});

const missPrompt = 'Take a moment to read why, then try the next one.';

function checkQuizAnswer(app, correct) {
 const active = app.state().active;
 const item = active.followUp || active.items[active.index];
 const question = questions.find(q => q.id === item.id);
 app.click('pick', correct ? question.answer : (question.answer + 1) % question.choices.length);
 app.click('next');
}

test('miss support appears once on the third scored miss across skips, retries, and reload', () => {
 let app = harness();
 app.click('library');
 app.controls['#length'].value = '8';
 app.click('chapter-practice', 7);

 for (let index = 0; index < 2; index++) {
  checkQuizAnswer(app, false);
  assert.ok(!app.root.innerHTML.includes(missPrompt));
  app.click('next');
 }
 app = harness(JSON.stringify(app.state()));
 app.click('resume');
 app.click('skip');
 assert.equal(app.state().active.followUp?.kind, 'repeat');
 checkQuizAnswer(app, true);
 assert.ok(!app.root.innerHTML.includes(missPrompt));
 app.click('next');

 checkQuizAnswer(app, false);
 assert.ok(app.root.innerHTML.includes(missPrompt));
 assert.match(app.root.innerHTML, /aria-describedby="miss-support"/);
 app = harness(JSON.stringify(app.state()));
 app.click('resume');
 assert.ok(!app.root.innerHTML.includes(missPrompt));
 app.click('next');

 for (const correct of [true, false, false, false]) {
  if (app.state().active.followUp) {
   checkQuizAnswer(app, false);
   assert.ok(!app.root.innerHTML.includes(missPrompt));
   app.click('next');
  }
  checkQuizAnswer(app, correct);
  assert.ok(!app.root.innerHTML.includes(missPrompt));
  if (app.state().active.index < 7) app.click('next');
 }
 assert.equal(app.state().active.missStreak, 3);
});

test('a scored correct answer breaks a run of misses and mocks never show miss support', () => {
 const practice = harness();
 practice.click('library');
 practice.controls['#length'].value = '5';
 practice.click('chapter-practice', 7);
 for (const correct of [false, false, true, false, false]) {
  if (practice.state().active.followUp) {
   checkQuizAnswer(practice, false);
   assert.ok(!practice.root.innerHTML.includes(missPrompt));
   practice.click('next');
  }
  checkQuizAnswer(practice, correct);
  assert.ok(!practice.root.innerHTML.includes(missPrompt));
  if (practice.state().active.index < 4) practice.click('next');
 }
 assert.equal(practice.state().active.missStreak, 2);

 const mock = harness();
 mock.click('library');
 mock.click('mock');
 for (let index = 0; index < 3; index++) {
  checkQuizAnswer(mock, false);
  assert.ok(!mock.root.innerHTML.includes(missPrompt));
 }
 mock.click('submit');
 mock.confirm();
 assert.ok(!mock.root.innerHTML.includes(missPrompt));
 assert.match(mock.root.innerHTML, /3 incorrect/);
});

test('quiz sound starts off, persists across reload, and respects feedback timing', async () => {
 const notes = [];
 let contexts = 0;
 class AudioContext {
  constructor() { contexts++; }
  state = 'running';
  currentTime = 0;
  createGain() {
   return { connect() {}, gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} } };
  }
  createOscillator() {
   return { frequency: {}, connect() {}, stop() {}, start() { notes.push(this.frequency.value); } };
  }
 }
 const app = harness(null, { AudioContext });
 app.click('settings');
 assert.match(app.root.innerHTML, /aria-checked="false" data-action="sound"/);
 app.click('chapter-practice', 8);
 assert.match(app.root.innerHTML, /aria-pressed="false">Sound off/);
 const first = questions.find(q => q.id === app.state().active.items[0].id);
 app.click('pick', first.answer);
 app.click('next');
 assert.equal(contexts, 0);

 app.click('sound');
 const storedPrefs = () => JSON.parse(app.values.get('smartprep-finals-v1.prefs'));
 assert.equal(storedPrefs().sound, true);
 const reloaded = harness(JSON.stringify(app.state()), { prefs: storedPrefs(), AudioContext });
 reloaded.click('resume');
 assert.match(reloaded.root.innerHTML, /aria-pressed="true">Sound on/);

 reloaded.click('next');
 const next = questions.find(q => q.id === reloaded.state().active.items[1].id);
 reloaded.click('pick', (next.answer + 1) % next.choices.length);
 reloaded.click('next');
 await new Promise(setImmediate);
 assert.deepEqual(notes, [392, 330]);
 assert.match(reloaded.root.innerHTML, /aria-expanded="true" aria-controls="why-panel"/);
 assert.ok(reloaded.root.innerHTML.includes(next.explanation));

 reloaded.click('mock');
 reloaded.confirm();
 const mock = questions.find(q => q.id === reloaded.state().active.items[0].id);
 reloaded.click('pick', mock.answer);
 reloaded.click('next');
 await new Promise(setImmediate);
 assert.deepEqual(notes, [392, 330]);
 reloaded.click('submit');
 reloaded.confirm();
 await new Promise(setImmediate);
 assert.deepEqual(notes, [392, 330, 440, 554, 659]);

 reloaded.click('settings');
 reloaded.click('sound');
 assert.match(reloaded.root.innerHTML, /aria-checked="false" data-action="sound"/);
 const muted = harness(null, { prefs: JSON.parse(reloaded.values.get('smartprep-finals-v1.prefs')) });
 muted.click('chapter-practice', 8);
 assert.match(muted.root.innerHTML, /aria-pressed="false">Sound off/);
});
test('actual app: Start, chapter, select, check, stable first result, continue, save and resume',()=>{
 const h=harness();assert.ok(h.root.innerHTML.includes('Start studying'));h.click('library');assert.ok(h.root.innerHTML.includes('class="page desk"'));h.click('chapter',7);h.click('chapter-practice',7);let s=h.state().active;assert.equal(s.items.length,10);const q=questions.find(q=>q.id===s.items[0].id);h.click('pick',q.answer);assert.ok(!h.root.innerHTML.includes(q.explanation));h.click('next');assert.ok(h.root.innerHTML.includes(q.explanation));assert.equal(h.state().first[q.id].correct,true);h.click('next');assert.equal(h.state().active.index,1);h.click('pick',0);h.click('exit');assert.ok(h.root.innerHTML.includes('Resume session'));
 const resumed=harness(h.values.get('smartprep-finals-v1'));resumed.click('library');resumed.click('resume');assert.equal(resumed.state().active.index,1);assert.equal(resumed.state().active.draft,0);assert.ok(resumed.root.innerHTML.includes('aria-pressed="true"'));
});
test('actual app: skip/revisit, T/F and MC keyboard selection, mock edit and deferred reveal',()=>{
 const h=harness();h.click('library');h.click('mock');let s=h.state().active;assert.equal(s.items.length,20);h.click('skip');assert.equal(h.state().active.items[0].skipped,true);h.click('goto',0);s=h.state().active;let q=questions.find(q=>q.id===s.items[0].id);h.key(q.type==='true-false'?'t':'a');h.click('next');h.click('previous');h.click('pick',(q.answer+1)%q.choices.length);h.click('next');assert.deepEqual(h.state().first,{});assert.ok(!h.root.innerHTML.includes('Correct answer'));assert.ok(h.root.innerHTML.includes('data-action="submit"'));h.click('submit');assert.ok(h.dialog.open);h.cancel();assert.ok(h.state().active);h.click('submit');h.confirm();assert.equal(h.state().active,null);assert.equal(h.state().history.length,1);assert.ok(h.root.innerHTML.includes('Session results'));assert.deepEqual(Object.keys(h.state().latest),[q.id]);h.click('retry');assert.equal(h.state().active.mock,false);assert.deepEqual(h.state().active.items.map(i=>i.id),[q.id]);
});
test('actual app: empty review is explained and replacement retains finished history',()=>{
 const h=harness();h.click('library');h.click('missed');assert.ok(h.notice.textContent.includes('No questions'));h.click('mixed');h.click('exit');h.click('mock');assert.ok(h.dialog.open);h.cancel();assert.equal(h.state().active.mock,false);h.click('mock');h.confirm();assert.equal(h.state().active.mock,true);assert.equal(h.state().history.length,1);assert.equal(h.state().history[0].reason,'ended early');
});
test('actual app: absolute deadline expires on reload including while confirmation is open',()=>{
 const h=harness();h.click('library');h.controls['#minutes'].value='5';h.click('mock');let p=h.state();p.active.deadline=Date.now()-1;p.active.started=p.active.deadline-300000;
 const expired=harness(JSON.stringify(p));assert.equal(expired.state().active,null);assert.ok(expired.root.innerHTML.includes('Timer expired'));assert.equal(expired.state().history[0].reason,'timer expired');
 const timed=harness();timed.click('library');timed.controls['#minutes'].value='5';timed.click('mock');timed.click('submit');assert.ok(timed.dialog.open);
 // Use an absolute future clock in this isolated process, then restore it immediately.
 const now=Date.now;try{Date.now=()=>now()+301000;timed.intervals[0]();}finally{Date.now=now;}
 assert.equal(timed.dialog.open,false);assert.equal(timed.state().history.length,1);assert.equal(timed.state().history[0].reason,'timer expired');
});
test('actual app: corrupt and blocked storage remain usable and original corruption stays intact',()=>{
 const corrupt=harness('{broken');assert.equal(corrupt.warning.hidden,false);corrupt.click('library');corrupt.click('mixed');corrupt.click('pick',0);corrupt.click('next');assert.ok(corrupt.root.innerHTML.includes('role="status"'));assert.equal(corrupt.values.get('smartprep-finals-v1'),'{broken');
 const blocked=harness(null,{blocked:true});assert.equal(blocked.warning.hidden,false);blocked.click('library');blocked.click('mock');blocked.click('submit');blocked.confirm();assert.ok(blocked.root.innerHTML.includes('Session results'));
});
test('actual app: backup import validates before replacement, cancellation preserves progress, reset is explicit',async()=>{
 const h=harness();h.click('library');h.click('mixed');const backup=h.state();h.click('exit');
 await h.importFile('{invalid');assert.ok(h.notice.textContent.includes('Import rejected'));assert.equal(h.state().active.id,backup.active.id);
 await h.importFile(backup);assert.ok(h.dialog.open);h.cancel();assert.equal(h.state().active.id,backup.active.id);
 const restored=structuredClone(backup);restored.active.label='Imported session';await h.importFile(restored);h.confirm();assert.equal(h.state().active.label,'Imported session');
 h.click('reset');h.cancel();assert.ok(h.state().active);h.click('reset');h.confirm();assert.equal(h.state().active,null);assert.deepEqual(h.state().history,[]);
});
test('actual app: flags persist globally, filter into a review session, and can be removed',()=>{
 const h=harness();h.click('library');h.click('chapter',7);h.click('chapter-practice',7);const id=h.state().active.items[0].id;h.click('flag');assert.deepEqual(h.state().flags,[id]);h.click('exit');h.click('flags');h.confirm();assert.deepEqual(h.state().active.items.map(i=>i.id),[id]);assert.ok(h.state().active.items[0].flag);h.click('flag');assert.deepEqual(h.state().flags,[]);
});

test('requested journey: fresh visit, Chapter 9, DMA topic, checked explanation, recommendation and corrected retry',()=>{
 const h=harness();h.click('library');h.click('chapter',9);h.click('study-extra');assert.ok(h.root.innerHTML.includes('9:DMA'));h.click('topic','9:DMA');
 const s=h.state().active;assert.ok(s.items.every(i=>questions.some(q=>q.id===i.id&&q.chapter===9&&q.topic==='DMA')));assert.equal(s.items.length,questions.filter(q=>q.chapter===9&&q.topic==='DMA').length);
 const q=questions.find(q=>q.id===s.items[0].id);h.click('pick',q.answer===0?1:0);h.click('next');assert.ok(h.root.innerHTML.includes(q.explanation));h.click('submit');h.confirm();assert.ok(h.root.innerHTML.includes('You missed 1 of 1 DMA questions'));assert.deepEqual(Object.keys(h.state().latest),[q.id]);
 h.click('retry');const retry=h.state().active;const first=questions.find(q=>q.id===retry.items[0].id);h.click('pick',first.answer);h.click('next');assert.equal(h.state().latest[first.id].correct,true);assert.equal(h.state().first[first.id].correct,false);assert.equal(h.state().history.length,1);
});
test('requested journey: mock flag and skip survive reload; edits stay deferred until submission',()=>{
 const h=harness();h.click('library');h.click('mock');h.click('flag');h.click('skip');const saved=h.state();
 const resumed=harness(JSON.stringify(saved));assert.ok(resumed.root.innerHTML.includes('Resume session'));resumed.click('resume');assert.equal(resumed.state().active.index,1);assert.deepEqual(resumed.state().active.items,saved.active.items);
 resumed.click('next-flagged');assert.equal(resumed.state().active.index,0);const q=questions.find(q=>q.id===saved.active.items[0].id);resumed.click('pick',(q.answer+1)%q.choices.length);resumed.click('next');resumed.click('previous');resumed.click('pick',q.answer);assert.ok(!resumed.root.innerHTML.includes(q.explanation));resumed.click('submit');resumed.confirm();assert.equal(resumed.state().latest[q.id].correct,true);assert.ok(resumed.root.innerHTML.includes(q.explanation));
});
test('requested journey: existing midterm data is retained but absent from all finals starting paths',()=>{
 const archive=archiveQuestions[0],p=freshProgress(),bank=new Map([...questions,...archiveQuestions].map(q=>[q.id,q]));
 p.active=createSession([archive]);setDraft(p.active,archive.answer);confirmCurrent(p.active);finishSession(p,bank);p.active=createSession([archive,questions[0]],{size:2});const original=structuredClone(p.active);
 const h=harness(JSON.stringify({version:2,...p}));assert.ok(h.root.innerHTML.includes('Start studying'));assert.ok(!h.root.innerHTML.includes('Resume session'));assert.deepEqual(h.state().archivedSessions,[original]);assert.equal(h.state().history.length,1);
 h.click('library');assert.ok(!h.root.innerHTML.includes('midterm'));assert.ok(!h.root.innerHTML.includes('Review missed'));h.click('chapters');assert.equal((h.root.innerHTML.match(/data-action="chapter"/g)||[]).length,6);
 h.click('mixed');assert.ok(h.state().active.items.every(i=>questions.some(q=>q.id===i.id)));assert.deepEqual(h.state().archivedSessions,[original]);
 h.click('exit');h.click('chapter',1);assert.ok(!h.root.innerHTML.includes('CHAPTER 1</p>'));h.click('missed');assert.ok(h.notice.textContent.includes('No questions'));
});

import {similarQuestion,startFollowUp,endFollowUp,score} from '../src/logic/session.js';
import { renderQuiz } from '../src/views/session.js';
import {studyStatus} from '../src/logic/finals.js';
import {backupPrefix,loadProgress as loadFrom} from '../src/logic/storage.js';
const allBank=new Map([...questions,...archiveQuestions].map(q=>[q.id,q]));
test('learner: audit case — one correct answer, end early, empty mock creates no misses',()=>{
 const h=harness();h.click('library');h.click('chapter',7);h.click('chapter-practice',7);const s=h.state().active,q=questions.find(q=>q.id===s.items[0].id);
 h.click('pick',q.answer);h.click('next');h.click('next');h.click('mock');h.confirm();h.click('submit');h.confirm();
 const p=h.state();assert.deepEqual(Object.keys(p.latest),[q.id]);assert.deepEqual(Object.keys(p.first),[q.id]);assert.equal(p.latest[q.id].correct,true);assert.equal(p.history.length,2);
 assert.match(h.root.innerHTML, /class="score-heading">0 of 20 correct</);assert.match(h.root.innerHTML, /class="score-breakdown muted">20 unanswered</);h.click('library');assert.ok(h.root.innerHTML.includes('· 0 to review ·'));assert.ok(!h.root.innerHTML.includes('data-action="retry-one"'));assert.match(h.root.innerHTML,/class="button primary large" data-action="today"/);
});
test('learner: legacy save — unanswered records stop counting, real answers are recovered from history',()=>{
 const dma=questions.filter(q=>q.chapter===9&&q.topic==='DMA'),[a,b]=dma,archive=archiveQuestions[0];
 const item=(q,checked,pick)=>({id:q.id,order:q.choices.map((_,i)=>i),pick:checked?pick:null,draft:null,checked,skipped:!checked,flag:false,recorded:checked});
 const s1={id:'old-1',label:'Old',mock:false,index:0,draft:null,started:1,finished:2,deadline:null,items:[item(a,true,a.answer)]};
 const s2={id:'old-2',label:'Old ended early',mock:false,index:0,draft:null,started:3,finished:5,deadline:null,items:[item(a,false),item(b,false)]};
 const legacy={version:2,active:null,archivedSessions:[],flags:[],retries:{total:1,correct:0},history:[s1,s2],
  first:{[a.id]:{correct:true,status:'answered',at:2},[b.id]:{correct:false,status:'skipped',at:5},[archive.id]:{correct:false,status:'unanswered',at:5}},
  latest:{[a.id]:{correct:false,status:'unanswered',at:5},[b.id]:{correct:false,status:'skipped',at:5},[archive.id]:{correct:false,status:'unanswered',at:5}}};
 const h=harness(JSON.stringify(legacy)),p=h.state();
 assert.equal(p.version,3);assert.deepEqual(p.latest,{[a.id]:{correct:true,status:'answered',at:2}});assert.deepEqual(p.first,{[a.id]:{correct:true,status:'answered',at:2}});assert.equal(p.history.length,2);
 assert.ok([...h.values.keys()].some(k=>k.startsWith(backupPrefix)));assert.ok(h.notice.textContent.includes('no longer count as misses'));
 const status=studyStatus(dma,p);assert.equal(status.correct,1);assert.equal(status.missed,0);assert.equal(status.unseen,dma.length-1);
 h.click('library');h.click('study-extra');assert.ok(h.root.innerHTML.includes('· 0 to review ·'));assert.ok(!h.root.innerHTML.includes(archive.id));
});
test('learner: wrong DMA answer shows its own rationale, a similar question, and returns to the same place',()=>{
 const c20=questions.find(q=>q.id==='C9-020'),others=questions.filter(q=>q.chapter===9&&q.topic!=='DMA').slice(0,3);
 const html=renderQuiz((()=>{const s=createSession([c20],{seed:'x'});setDraft(s,1);confirmCurrent(s);return s;})(),c20,{similar:{question:questions.find(q=>q.id==='C9-019')}});
 assert.ok(html.includes(c20.whyNot[1]));assert.ok(!html.includes(c20.whyNot[2]));assert.ok(html.includes('class="why-toggle" data-action="why" aria-expanded="false"'))&&assert.ok(html.includes(c20.explanation));assert.ok(html.includes('Try a similar one'));assert.ok(html.includes('Continue'));
 const s=createSession([c20,...others],{ordered:true});setDraft(s,1);confirmCurrent(s);
 const match=similarQuestion(c20,questions,s);assert.equal(match.match,'topic');assert.equal(match.question.topic,'DMA');assert.ok(!s.items.some(i=>i.id===match.question.id));
 const before=score(s,allBank);assert.ok(startFollowUp(s,match.question));setDraft(s,match.question.answer);assert.ok(confirmCurrent(s));assert.equal(s.index,0);assert.ok(endFollowUp(s,allBank));
 const after=score(s,allBank);assert.equal(after.total,before.total);assert.equal(after.correct,before.correct);assert.equal(s.index,0);assert.deepEqual(s.followUps,[{id:match.question.id,correct:true,from:0,kind:'similar'}]);
 const full=createSession(questions.filter(q=>q.topic==='DMA'),{});assert.equal(similarQuestion(c20,questions,full),null);
});
test('learner: every finals distractor has a one-sentence rationale and a concept',()=>{
 for(const q of extraQuestions){assert.ok(q.concept,q.id);const wrong=q.choices.map((_,i)=>i).filter(i=>i!==q.answer);assert.deepEqual(Object.keys(q.whyNot).map(Number).sort(),wrong,q.id);for(const i of wrong)assert.ok(q.whyNot[i].length>10&&q.whyNot[i].length<220,q.id);}
});
test('learner: damaged save is recovered record by record with the original preserved; failed writes retry',()=>{
 const good=questions[0],bad={version:3,active:null,archivedSessions:[],flags:[good.id,'C99-999'],retries:{total:0,correct:0},history:[{broken:true}],first:{[good.id]:{correct:true,status:'answered',at:1}},latest:{[good.id]:{correct:true,status:'answered',at:1},'C99-1':{}}};
 const values=new Map([['smartprep-finals-v1',JSON.stringify(bad)]]),store={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const r=loadFrom(allBank,store);assert.equal(r.status,'recovered');assert.equal(r.dropped,3);assert.deepEqual(r.progress.flags,[good.id]);assert.equal(r.progress.latest[good.id].correct,true);assert.equal(values.get(r.backup),JSON.stringify(bad));
 let fail=false;const h=harness();h.click('library');h.click('mixed');
 const saved=h.values.get('smartprep-finals-v1');
 h.values.set=(()=>{const real=Map.prototype.set.bind(h.values);return (k,v)=>{if(fail)throw Error('QuotaExceededError');return real(k,v);};})();
 fail=true;h.click('flag');assert.ok(h.root.innerHTML.length>0);const p1=JSON.parse(saved);assert.equal(JSON.parse(h.values.get('smartprep-finals-v1')).active.items[0].flag,p1.active.items[0].flag);
 fail=false;h.click('flag');assert.equal(JSON.parse(h.values.get('smartprep-finals-v1')).active.items[0].flag,false);assert.ok(h.notice.textContent.includes('Saved'));
});

test('original quiz journey: enter source bank, start, check, exit, reload and resume without changing old progress',()=>{
 const h=harness();h.click('library');assert.ok(h.root.innerHTML.includes('Sources &amp; recall'));h.click('quizzes');assert.ok(h.root.innerHTML.includes('129 questions ready'));h.click('quiz-scope',11);assert.ok(h.root.innerHTML.includes('20 questions ready'));h.click('quiz-practice');
 let s=h.state().active;assert.equal(s.items.length,10);assert.ok(s.items.every(i=>quizQuestions.some(q=>q.id===i.id&&q.chapter===11)));const q=quizQuestions.find(q=>q.id===s.items[0].id);assert.match(h.root.innerHTML,new RegExp(`(?:Original quiz|Adapted fill-in) · Question ${q.quizSource.question}`));h.click('pick',q.answer);h.click('next');assert.equal(h.state().latest[q.id].correct,true);assert.ok(!h.state().latest['C7-001']);h.click('exit');assert.ok(h.root.innerHTML.includes('Resume session'));
 const re=harness(JSON.stringify(h.state()),{prefs:JSON.parse(h.values.get('smartprep-finals-v1.prefs'))});assert.ok(re.root.innerHTML.includes('Resume session'));re.click('resume');assert.deepEqual(re.state().active.items,h.state().active.items);assert.equal(re.state().active.id,h.state().active.id);
});
test('original quiz mock remains editable/deferred and perfect/partial-success next actions keep the original quiz pool',()=>{
 const h=harness();h.click('quizzes');h.click('quiz-mock');const s=h.state().active;assert.equal(s.items.length,20);assert.ok(s.items.every(i=>quizQuestions.some(q=>q.id===i.id)));
 const q=quizQuestions.find(q=>q.id===s.items[0].id);h.click('pick',(q.answer+1)%q.choices.length);h.click('next');h.click('previous');h.click('pick',q.answer);assert.deepEqual(h.state().latest,{});h.click('submit');h.confirm();assert.equal(h.state().latest[q.id].correct,true);assert.equal(h.state().active,null);
 h.click('mixed');assert.ok(h.state().active.items.every(i=>quizQuestions.some(q=>q.id===i.id)));assert.equal(h.state().active.mock,false);
});
test('quiz misses and similar follow-ups cannot introduce extra-practice questions',()=>{
 const h=harness();h.click('quizzes');h.click('quiz-scope',8);h.click('quiz-practice');let s=h.state().active;const q=quizQuestions.find(q=>q.id===s.items[0].id);h.click('pick',(q.answer+1)%q.choices.length);h.click('next');h.click('similar');s=h.state().active;if(s.followUp){assert.ok(quizQuestions.some(q=>q.id===s.followUp.id));h.click('leave-follow');}
 h.click('submit');h.confirm();h.click('quizzes');assert.ok(h.root.innerHTML.includes('Review quiz misses'));h.click('quiz-missed');assert.deepEqual(h.state().active.items.map(i=>i.id),[q.id]);
 h.click('pick',q.answer);h.click('next');assert.equal(h.state().latest[q.id].correct,true);
});
test('ungraded recall uses original prompts, survives reveal/next and leaves an existing scored session untouched',()=>{
 const h=harness();h.click('mixed');const saved=h.state().active;h.click('exit');h.click('quizzes');h.click('quiz-recall');const card=quizRecall[0];assert.ok(h.root.innerHTML.includes(card.prompt));assert.ok(!h.root.innerHTML.includes('Model response</h2>'));h.click('quiz-reveal');assert.ok(h.root.innerHTML.includes('Model response</h2>'));assert.deepEqual(h.state().active,saved);h.click('quiz-card',1);assert.ok(!h.root.innerHTML.includes('Model response</h2>'));assert.deepEqual(h.state().active,saved);h.click('quizzes');h.click('extra');assert.ok(h.root.innerHTML.includes('class="page desk"'));
});


test('assignment practice is the default for Today, mixed, mocks and chapter practice',()=>{
 for(const action of ['today','mixed','mock','chapter-practice']){
  const h=harness(null,{prefs:{studySource:'quiz'}});h.click('library');
  assert.match(h.root.innerHTML, /Assignment practice/);
  h.click(action,8);const s=h.state().active;
  const originals=s.items.filter(i=>quizQuestions.some(q=>q.id===i.id));
  assert.ok(originals.length>s.items.length/2,action);
  assert.ok(s.items.every(i=>[...assignmentSeven,...quizQuestions].some(q=>q.id===i.id)),action);
  assert.equal(s.studySource,'assignments');
  if(action==='mock') {
   for(let chapter=7;chapter<=12;chapter++){
    const count=s.items.filter(i=>questions.find(q=>q.id===i.id).chapter===chapter).length;
    assert.ok(count===3||count===4,`Chapter ${chapter}: ${count}`);
   }
  }
  h.click('exit');assert.ok(h.root.innerHTML.includes('class="page desk"'));assert.ok(h.root.innerHTML.includes('Resume session'));
 }
});

test('extra practice preserves legacy sessions while assignment practice excludes supplemental questions', () => {
 const supplement = extraQuestions.find(q=>q.chapter===8);
 const legacy = freshProgress();
 legacy.active = createSession([supplement],{label:'Existing chapter practice'});
 setDraft(legacy.active, supplement.answer);
 const app = harness(JSON.stringify({version:3,...legacy}));
 app.click('chapter',8);
 assert.match(app.root.innerHTML,/35 Canvas items · 23 scored · 12 ungraded recall · 0 held/);
 assert.match(app.root.innerHTML,/Practice all · 23 questions/);
 assert.match(app.root.innerHTML,/Flashcards · 35 cards/);
 app.click('study-extra');
 assert.match(app.root.innerHTML,/Practice all · 55 questions/);
 assert.match(app.root.innerHTML,/Flashcards · 67 cards/);
 app.click('study-assignments');
 assert.deepEqual(app.state().active,legacy.active);
 app.click('resume');
 assert.ok(app.root.innerHTML.includes(escape(supplement.prompt)));
 app.click('exit');
 app.click('chapter-practice-all',8);
 app.confirm();
 assert.deepEqual(app.state().active.items.map(item=>item.id).sort(),quizQuestions.filter(q=>q.chapter===8).map(q=>q.id).sort());
 app.click('submit');
 app.confirm();
 assert.match(app.root.innerHTML,/Back to Today/);
});

test('Chapter 12 practice saves progress and the quiz-bank scope opens its recall cards', () => {
 const h = harness();
 h.click('library');
 h.click('chapters');
 h.click('chapter', 12);
 assert.match(h.root.innerHTML, /Networks and data communications/);
 h.click('chapter-practice', 12);
 const session = h.state().active;
 assert.ok(session.items.length > 0 && session.items.every(item => item.id.startsWith('Q12-')));
 const q = quizQuestions.find(question => question.id === session.items[0].id);
 h.click('pick', q.answer);
 h.click('next');
 assert.equal(h.state().latest[q.id].correct, true);

 const reloaded = harness(h.values.get('smartprep-finals-v1'), { prefs: { quizChapter: 12 } });
 reloaded.click('resume');
 assert.equal(reloaded.state().active.id, session.id);
 reloaded.click('exit');
 reloaded.click('quizzes');
 assert.match(reloaded.root.innerHTML, /34 questions ready/);
 assert.match(reloaded.root.innerHTML, /5 original fill-in and written prompts/);
 reloaded.click('quiz-recall');
 assert.match(reloaded.root.innerHTML, /Chapter 12 · Question 14/);
 reloaded.click('quiz-reveal');
 assert.match(reloaded.root.innerHTML, /Uniform Resource Locator/);
 assert.equal(reloaded.state().active.id, session.id);
});

test('chapter practice all ignores the length setting and the key preserves saved practice', () => {
 const app = harness();
 app.click('library');
 app.click('chapter', 12);
 assert.match(app.root.innerHTML, /Quick practice · 10 questions/);
 assert.match(app.root.innerHTML, /Practice all · 34 questions/);
 app.click('chapter-practice-all', 12);
 const expected = questions.filter(q => q.chapter === 12).map(q => q.id).sort();
 assert.deepEqual(app.state().active.items.map(item => item.id).sort(), expected);
 checkQuizAnswer(app, true);
 app.click('exit');
 app.click('chapter', 12);
 const saved = app.state();
 app.click('chapter-key', 12);
 assert.equal((app.root.innerHTML.match(/class="chapter-key-entry"/g) || []).length, 39);
 assert.equal((app.root.innerHTML.match(/Model response · Ungraded recall/g) || []).length, 5);
 assert.match(app.root.innerHTML, /Independently checked study answer/);
 assert.deepEqual(app.state(), saved);
 app.click('chapter', 12);
 assert.match(app.root.innerHTML, /Quick practice · 10 questions/);

 const reloaded = harness(JSON.stringify(saved));
 reloaded.click('resume');
 assert.deepEqual(reloaded.state().active, saved.active);

 const mock = harness();
 mock.click('library');
 mock.click('mock');
 mock.click('exit');
 mock.click('chapter', 12);
 const activeMock = mock.state().active;
 mock.click('chapter-key', 12);
 assert.doesNotMatch(mock.root.innerHTML, /class="chapter-key-entry"/);
 assert.match(mock.notice.textContent, /Submit or end your mock/);
 assert.deepEqual(mock.state().active, activeMock);
});

test('chapter flashcards hide answers, review only marked cards, and preserve the saved quiz', () => {
 const app = harness();
 app.click('library');
 app.click('chapter', 7);
 app.click('chapter-practice', 7);
 checkQuizAnswer(app, true);
 app.click('exit');
 const saved = app.state();

 for (const chapter of [7, 8, 12]) {
  const scored = chapter === 7 ? assignmentSeven : quizQuestions.filter(q => q.chapter === chapter);
  const recall = quizRecall.filter(q => q.chapter === chapter);
  const deck = [...scored, ...recall];
  app.click('chapter', chapter);
  assert.ok(app.root.innerHTML.includes(`Flashcards · ${deck.length} cards`));
  app.click('chapter-flashcards');
  app.key('ArrowRight');
  assert.match(app.root.innerHTML, /First pass · 2 of /);
  app.click('flash-move', '-1');
  assert.match(app.root.innerHTML, /First pass · 1 of /);
  const mark = [0, deck.length - 1];
  for (const [index, card] of deck.entries()) {
   assert.match(app.root.innerHTML, new RegExp(`First pass · ${index + 1} of ${deck.length}`));
   assert.ok(app.root.innerHTML.includes(escape(card.quizSource?.recallAnswer ? card.quizSource.originalPrompt : card.prompt)));
   assert.doesNotMatch(app.root.innerHTML, /id="flashcard-answer"|data-action="flash-rate"|data-action="pick"/);
   app.click('flash-reveal');
   assert.ok(app.root.innerHTML.includes(escape(card.explanation)));
   assert.match(app.root.innerHTML, /<details class="flashcard-details">/);
   if (chapter === 12 && index === 0) assert.match(app.root.innerHTML, /class="flashcard-answer-text" tabindex="-1">False<\/h2>/);
   app.click('flash-rate', mark.includes(index) ? 'review' : 'got-it');
  }
  assert.match(app.root.innerHTML, /Flashcard round complete/);
  app.click('flash-review');
  for (const [index, originalIndex] of mark.entries()) {
   assert.match(app.root.innerHTML, new RegExp(`Review round · ${index + 1} of 2`));
   assert.ok(app.root.innerHTML.includes(escape(deck[originalIndex].prompt)));
   app.click('flash-reveal');
   app.click('flash-rate', 'got-it');
  }
  assert.doesNotMatch(app.root.innerHTML, /data-action="flash-review"/);
  assert.deepEqual(app.state(), saved);
 }
 const reloaded = harness(JSON.stringify(saved));
 reloaded.click('resume');
 assert.deepEqual(reloaded.state().active, saved.active);
});

test('adaptive flashcards repeat misses and prioritize saved ratings without changing quiz saves', () => {
 const values = new Map();
 const app = harness(null, {seedValues:values});
 app.click('mixed');
 app.click('exit');
 const quizSave = values.get('smartprep-finals-v1');
 const deck = assignmentSeven;
 const ratingsKey = 'smartprep-finals-v1.flash-ratings';
 app.click('chapter', 7);
 assert.match(app.root.innerHTML, /Adaptive flashcards/);
 app.click('adaptive-flashcards');
 assert.doesNotMatch(app.root.innerHTML, /I got it wrong/);
 for (const [index, card] of deck.entries()) {
  assert.ok(app.root.innerHTML.includes(escape(card.prompt)));
  if (index === 2) {
   app.click('flash-move', 1);
   continue;
  }
  app.click('flash-reveal');
  assert.match(app.root.innerHTML, /I got it right/);
  assert.match(app.root.innerHTML, /I got it wrong/);
  app.click('flash-rate', index === 1 ? 'review' : 'got-it');
 }
 assert.match(app.root.innerHTML, new RegExp(`${deck.length - 2} right · 1 wrong`));
 assert.match(app.root.innerHTML, /Review 1 missed card/);
 app.click('flash-review');
 assert.match(app.root.innerHTML, /Review round · 1 of 1/);
 assert.ok(app.root.innerHTML.includes(escape(deck[1].prompt)));

 const reloaded = harness(null, {seedValues:values});
 reloaded.click('chapter', 7);
 reloaded.click('adaptive-flashcards');
 assert.ok(reloaded.root.innerHTML.includes(escape(deck[1].prompt)));
 reloaded.click('flash-reveal');
 reloaded.click('flash-rate', 'got-it');
 assert.ok(reloaded.root.innerHTML.includes(escape(deck[2].prompt)));

 const savedRatings = values.get(ratingsKey);
 reloaded.click('chapter', 7);
 reloaded.click('chapter-flashcards');
 assert.ok(reloaded.root.innerHTML.includes(escape(deck[0].prompt)));
 reloaded.click('flash-reveal');
 reloaded.click('flash-rate', 'review');
 assert.equal(values.get(ratingsKey), savedRatings);
 assert.equal(values.get('smartprep-finals-v1'), quizSave);
 assert.equal(JSON.parse(savedRatings)[deck[1].id], true);

 reloaded.switchCourse('cis3050');
 const sql = harness(null, {seedValues:values});
 sql.click('chapter', 1);
 sql.click('adaptive-flashcards');
 sql.click('flash-reveal');
 sql.click('flash-rate', 'review');
 const [firstSql] = sqlQuestions.filter(q => q.chapter === 1);
 assert.deepEqual(JSON.parse(values.get('smartprep-cis3050-v2.flash-ratings')), {[firstSql.id]:false});
 assert.equal(values.get(ratingsKey), savedRatings);
});
