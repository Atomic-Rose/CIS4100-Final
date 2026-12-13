import { createQuizAudio } from './ui/quiz-audio.js';
import { bindStudyControls } from './ui/study-controls.js';
import { chapters as finalsChapters } from './data/chapters.js';
import { questions as finalsQuestions } from './data/questions.js';
import { archiveQuestions } from './data/archive.js';
import { quizCatalog as cisQuizCatalog, quizQuestions as cisQuizQuestions, quizRecall as cisQuizRecall, quizChapterNumbers as cisQuizChapterNumbers } from './data/quiz-bank.js';
import { renderQuizzes, renderQuizRecall, renderSqlRecallLibrary } from './views/quizzes.js';
import { createSession, confirmCurrent, setDraft, clearDraft, navigate, score, recommend, recordItem, finishSession, currentItem, similarQuestion, startFollowUp, endFollowUp, queueRepeat, nextRepeat, acceptFill, shuffle } from './logic/session.js';
import { gradeFill, stillMissed } from './logic/fill.js';
import { dueList, reviewSummary, weakDrillPool, stagesFor } from './logic/review.js';
import { loadProgress, saveProgress, freshProgress, validateProgress, importLegacy, listBackups, adoptUnreadable, key } from './logic/storage.js';
import { renderStart, renderShell } from './views/shell.js';
import { renderLibrary, renderHistory, renderProgress } from './views/dashboard.js';
import { renderChapters, renderChapter, renderChapterKey, chapterStudyCards, renderFlashcards } from './views/chapters.js';
import { renderQuiz, renderResults } from './views/session.js';
import { renderReview, renderMissSheet } from './views/review.js';
import { renderSettings } from './views/settings.js';
import { todayPlan, pickPlan, snapshot, examAt } from './logic/dashboard.js';
import { isFinals as isComputerFinal, isFinalsSession as isComputerSession, parkArchiveSession, scopeProgress as scopeComputerProgress, resetFinalsProgress } from './logic/finals.js';
import { courses, selectedCourseKey } from './data/courses.js';
import { sqlChapters, sqlQuestions, sqlRecall, sqlFillQuestions, sqlFillChoiceQuestions } from './data/oracle-sql.js';
import { otherAccepted } from './views/question-parts.js';
import { practiceSqlFiles } from './data/sql-practice-schema.js';
import { sqlWriting } from './data/sql-writing.js';
import { courseStorage } from './logic/course-storage.js';

let selected;
try { selected = localStorage.getItem(selectedCourseKey); } catch {}
const course = courses.find(item => item.id === selected) ?? courses[0];
const sql = course.id === 'cis3050';
const storage = courseStorage(course.id);
const chapters = sql ? sqlChapters : finalsChapters;
const allQuestions = sql ? sqlQuestions : [...finalsQuestions, ...cisQuizQuestions];
const assignmentQuestions = sql ? sqlQuestions : [
  ...finalsQuestions.filter(q => q.chapter === 7 && /\bAssignment 7\.\d+/.test(q.reference)),
  ...cisQuizQuestions,
];
let questions = assignmentQuestions;
const quizQuestions = sql ? [] : cisQuizQuestions;
const quizRecall = sql ? sqlRecall : cisQuizRecall;
const quizCatalog = sql ? [] : cisQuizCatalog;
const quizChapterNumbers = sql ? chapters.map(ch => ch.number) : cisQuizChapterNumbers;
// CIS 3050 also knows the fill-in "choices" warm-up copies; they are never part of readiness or review.
const fillQuestions = sql ? sqlFillQuestions : [], fillChoiceQuestions = sql ? sqlFillChoiceQuestions : [];
const bank = new Map((sql ? [...allQuestions, ...fillChoiceQuestions] : [...allQuestions, ...archiveQuestions]).map(q => [q.id, q]));
const isFinals = q => sql ? q && bank.has(q.id) : isComputerFinal(q);
const isFinalsSession = (session, index) => sql
  ? !!session?.items.length && session.items.every(item => index.has(item.id))
  : isComputerSession(session, index);
const scopeProgress = (progress, index) => sql ? progress : scopeComputerProgress(progress, index);
const root = document.querySelector('#main'), banner = document.querySelector('#storage-status');
const dialog = document.querySelector('#confirm-dialog'), notice = document.querySelector('#notice');
const loaded = loadProgress(bank, storage);
let flashRound;
const flashRatingsKey = `${key}.flash-ratings`;
const flashRatings = new Map();
try {
  const saved = JSON.parse(storage.getItem(flashRatingsKey) || '{}');
  for (const [id, correct] of Object.entries(saved)) {
    if (typeof correct === 'boolean') flashRatings.set(id, correct);
  }
} catch {}
let progress = loaded.progress, screen = 'start', currentChapter = chapters[0].number, result, recommendation, resultLabel, resultSession, resultBackAction, pending, originFocus, lastQuestionKey = '';
// Storage state. canWrite=false means writing could destroy something we could not read (or storage is blocked).
let storageStatus = loaded.status, canWrite = loaded.writable, writeFailed = false, dirty = false, retryTimer = null;
const prefsKey = `${key}.prefs`;
let prefs = { length: 10, mockLength: 20, minutes: 0, keyHints: true, celebrate: true, vibrate: false, sound: false };
let lastSavedAt = null, whyOpen = false, toastTimer = null;
try { prefs = { ...prefs, ...JSON.parse(storage.getItem(prefsKey) || '{}') }; } catch {}
const audio = createQuizAudio();
audio.setEnabled(prefs.sound === true);
let quizChapter = quizChapterNumbers.includes(Number(prefs.quizChapter)) ? Number(prefs.quizChapter) : 0;
const quizChapters = chapters.filter(ch=>quizChapterNumbers.includes(ch.number));
const isQuizSession = session => !!session?.items?.length && session.items.every(i=>bank.get(i.id)?.origin==='quiz');
const sessionSource = session => session.studySource ?? (isQuizSession(session) ? 'quiz' : 'extra');
const sessionPool = session => ({ quiz: quizQuestions, assignments: assignmentQuestions, fill: fillQuestions, 'fill-choices': fillChoiceQuestions })[sessionSource(session)] ?? allQuestions;
const scopedQuiz = () => quizQuestions.filter(q=>!quizChapter||q.chapter===quizChapter);
const scopedRecall = () => sql ? sqlWriting : quizRecall.filter(q=>!quizChapter||q.chapter===quizChapter);
const recallItem = () => scopedRecall().find(q=>q.id===prefs.quizCard?.id) || scopedRecall()[0];
prefs.examDate = course.examDate; // fixed by the course, not a user setting
prefs.examTime = course.examTime;
const parkedArchive = !sql && parkArchiveSession(progress, bank);
const answeredIds = () => new Set(Object.entries(progress.latest).filter(([,r]) => r.status === 'answered').map(([id]) => id));
// CIS 3050 study modes.
const missedPool = () => questions.filter(q => stillMissed(progress.attempts?.[q.id]));
const pickedChapters = () => (Array.isArray(prefs.sqlChapters) ? prefs.sqlChapters : []).filter(n => chapters.some(c => c.number === n));
// Fill-in focus: questions you still miss first, then ones not tried yet, then the rest (each group shuffled).
// For the choices warm-up, a miss on either the typed question or its choices copy counts.
function missesFirst(pool) {
  const missed = q => stillMissed(progress.attempts?.[q.id]) || (q.fillOf && stillMissed(progress.attempts?.[q.fillOf]));
  const tried = q => progress.latest[q.id]?.status === 'answered';
  const mixed = shuffle(pool);
  return [...mixed.filter(missed), ...mixed.filter(q => !missed(q) && !tried(q)), ...mixed.filter(q => !missed(q) && tried(q))];
}
function fillStats() {
  const latest = q => progress.latest[q.id];
  const correct = fillQuestions.filter(q => latest(q)?.status === 'answered' && latest(q).correct).length;
  const review = fillQuestions.filter(q => stillMissed(progress.attempts?.[q.id]) || latest(q)?.status === 'answered' && !latest(q).correct).length;
  return { total: fillQuestions.length, correct, review, unseen: fillQuestions.length - correct - review,
    chapters: [...new Set(fillQuestions.map(q => q.chapter))].sort((a, b) => a - b),
    choicesDone: fillChoiceQuestions.filter(q => latest(q)?.status === 'answered' && latest(q).correct).length };
}
let fillSaveTimer = null;
// Typing in a fill-in box grades the text into the item's internal pick (0 accepted, 1 not) so Check/Save work as usual.
function fillInput(value) {
  const s = progress.active; if (screen !== 'quiz' || !s) return;
  const item = currentItem(s), q = bank.get(item.id);
  if (q?.type !== 'fill' || item.checked && (s.followUp || !s.mock)) return;
  item.typed = String(value).slice(0, 200);
  const graded = gradeFill(q, item.typed);
  if (graded === null) clearDraft(s); else setDraft(s, graded ? q.answer : 1);
  const next = root.querySelector('[data-action="next"]'); if (next && !s.mock) next.disabled = graded === null;
  if (!s.followUp) updateCurrentStatus();
  clearTimeout(fillSaveTimer); fillSaveTimer = setTimeout(save, 400);
}

function savedAgo() {
  if (!lastSavedAt) return 'nothing changed yet this visit';
  const s = Math.round((Date.now() - lastSavedAt) / 1000);
  return s < 45 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : new Date(lastSavedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
function storageInfo() {
  const info = baseStorageInfo();
  if (info.tone === 'ok') return { ...info, title: 'Saving automatically', line: lastSavedAt ? `Last saved ${savedAgo()} · this browser` : 'Up to date · this browser' };
  return { ...info, title: storageStatus === 'blocked' || storageStatus === 'unreadable' ? 'Not saving · in memory only' : 'Save failed · retrying', line: 'Export to keep this visit’s progress' };
}
function baseStorageInfo() {
  const exportNote = 'Export saves a JSON backup you can import later.';
  if (storageStatus === 'blocked') return { tone: 'warn', summary: 'Not saving. This browser is blocking storage for this page, so progress from this visit is in memory only and will be lost when the page closes or reloads.', detail: exportNote, retry: true, banner: 'Progress is not being saved: this browser is blocking storage for this page. Export before you close or reload.' };
  if (storageStatus === 'unreadable') return { tone: 'warn', summary: 'Not saving. Your saved progress could not be read, so it has been left untouched. Progress from this visit is in memory only.', detail: `Start a new save keeps a copy of the unreadable data under Preserved copies. ${exportNote}`, adopt: true, banner: 'Your saved progress could not be read and has been left untouched. This visit is in memory only. Export to keep it.' };
  if (writeFailed) return { tone: 'warn', summary: 'Your latest progress could not be saved. Retrying automatically; until it works, recent answers are in memory only.', detail: exportNote, retry: true, banner: 'Your latest answer could not be saved. Retrying; until then it is in memory only. Export to keep it.' };
  const recovered = storageStatus === 'recovered' ? `Recovered your progress: ${loaded.dropped} damaged ${loaded.dropped === 1 ? 'record' : 'records'} could not be read. The original save is kept under Preserved copies. ` : '';
  return { tone: 'ok', summary: `${recovered}Saving automatically to this browser.`, detail: 'The offline file and the local server each keep their own save. Use Export and Import to move progress between them.' };
}
function renderBanner() {
  const info = storageInfo();
  banner.hidden = !info.banner;
  if (info.banner) banner.innerHTML = `<span>${info.banner}</span><span class="banner-actions"><button type="button" class="button text small" data-action="export">Export progress</button><button type="button" class="button text small" data-action="settings">Settings</button></span>`;
}
function save() {
  dirty = true;
  if (canWrite) {
    if (saveProgress(progress, storage)) { dirty = false; lastSavedAt = Date.now(); if (writeFailed) { writeFailed = false; say('Saved. Your progress is back in this browser.'); } }
    else { writeFailed = true; clearTimeout(retryTimer); retryTimer = setTimeout(() => { if (writeFailed) save(); }, 4000); }
  }
  renderBanner();
}
// Toast: a short status message at the bottom of the screen, optionally with Undo. It hides itself after a few seconds.
function say(message, { undo = null, duration = 5000 } = {}) {
  notice.textContent = message; notice.hidden = false;
  if (undo && document.createElement && notice.append) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'toast-undo'; button.textContent = 'Undo';
    button.addEventListener('click', () => { undo(); notice.hidden = true; }); notice.append(button);
  }
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { notice.hidden = true; }, duration);
}
// Update the explanation in place so the question and footer keep their position.
function setWhy(open, read = false) {
  const panel = root.querySelector('#why-panel');
  const toggle = root.querySelector('.why-toggle');
  if (!panel || !toggle) return;
  whyOpen = open;
  panel.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  if (read) {
    const target = open ? panel : toggle;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
}
function ask(title, message, label, callback) {
  originFocus = document.activeElement;
  document.querySelector('#confirm-title').textContent = title;
  document.querySelector('#confirm-message').textContent = message;
  document.querySelector('#confirm-ok').textContent = label;
  pending = callback; dialog.showModal();
}
dialog.addEventListener('close',()=>{
  const callback = pending; pending = null;
  if (dialog.returnValue==='confirm') callback?.();
  else if (originFocus?.isConnected) originFocus.focus();
  dialog.returnValue='';
});
// Theme: 'system' follows the device; 'light'/'dark' are stored per browser.
function applyTheme() { const html=document.documentElement; if(html?.dataset){ if(prefs.theme==='light'||prefs.theme==='dark') html.dataset.theme=prefs.theme; else delete html.dataset.theme; } }
function savePrefs() { try{storage.setItem(prefsKey,JSON.stringify(prefs));}catch{} }
const scoreOf = session => score(session, bank).correct;
const shellFor = { library:'today', chapters:'chapters', chapter:'chapters', 'chapter-key':'chapters', flashcards:'chapters', progress:'progress', history:'progress', results:'progress', review:'review', sheet:'review', settings:'settings' };
const chapterRecall = () => quizRecall.filter(q => q.chapter === currentChapter);
function render(focus='heading', { showMissPrompt = false } = {}) {
  document.body.dataset.screen=screen;
  const scoped=scopeProgress(progress,bank), session=progress.active;
  const wrap=html=>renderShell(screen==='flashcards'&&flashRound?.deck?'today':shellFor[screen],html,{reviewCount:reviewSummary(questions,scoped,Date.now(),examAt(course.examDate)).due,theme:prefs.theme||'system',course});
  if(screen==='start') root.innerHTML=renderStart(scoped,chapters,questions,{theme:prefs.theme||'system',course});
  const extraPractice = !sql && questions === allQuestions;
  if(screen==='library') root.innerHTML=wrap(renderLibrary(chapters,questions,scoped,{prefs,examAt:examAt(course.examDate),quizCount:quizQuestions.length,sql,extraPractice,
    sqlModes:sql?{missed:missedPool().length,professor:questions.filter(q=>q.bankOrigin==='instructor').length,table:questions.filter(q=>q.chapter===8).length,picked:pickedChapters(),fill:fillStats()}:null}));
  if(screen==='chapters') root.innerHTML=wrap(renderChapters(chapters,questions,scoped,{quizCount:quizQuestions.length,sql,extraPractice}));
  if(screen==='quizzes') root.innerHTML=sql ? wrap(renderSqlRecallLibrary(sqlWriting)) : renderQuizzes(quizCatalog,quizQuestions,quizRecall,scoped,quizChapter);
  if(screen==='quiz-recall') { const item=recallItem(), pool=scopedRecall(); root.innerHTML=renderQuizRecall(item,pool.indexOf(item),pool.length,prefs.quizCard?.id===item.id?prefs.quizCard:{}, {sql}); }
  if(screen==='chapter') {
    const total = quizCatalog.filter(q=>q.chapter===currentChapter).length;
    const scored = quizQuestions.filter(q=>q.chapter===currentChapter).length;
    root.innerHTML=wrap(renderChapter(chapters.find(c=>c.number===currentChapter),questions,scoped,{
      quickSize:options().size,recallCount:chapterRecall().length,sql,extraPractice,
      quizCoverage:total ? {total,scored} : null,
    }));
  }
  if(screen==='chapter-key') {
    const chapter = chapters.find(c=>c.number===currentChapter);
    root.innerHTML=wrap(renderChapterKey(chapter,questions.filter(q=>q.chapter===currentChapter),chapterRecall()));
  }
  if(screen==='flashcards') root.innerHTML=wrap(renderFlashcards(chapters.find(c=>c.number===currentChapter),flashRound));
  if(screen==='history') root.innerHTML=wrap(renderHistory(scoped, scoreOf));
  if(screen==='progress') root.innerHTML=wrap(renderProgress(chapters,questions,scoped,{prefs,scoreOf}));
  if(screen==='review') root.innerHTML=wrap(renderReview(questions,scoped,{examAt:examAt(course.examDate)}));
  if(screen==='sheet') root.innerHTML=wrap(renderMissSheet(chapters,questions,scoped,{examAt:examAt(course.examDate),course}));
  if(screen==='settings') root.innerHTML=wrap(renderSettings({progress:scoped,questions,storage:storageInfo(),prefs,course,backups:listBackups(storage),archived:(progress.archivedSessions||[]).length,canVibrate:canVibrate()}));
  if(screen==='quiz') {
    const item=currentItem(session), q=bank.get(item.id), questionKey=`${session.id}:${session.index}:${session.followUp?.id||''}`;
    const similar=!session.mock&&!session.followUp&&item.checked&&item.pick!==q.answer?similarQuestion(q,sessionPool(session),session,answeredIds()):null;
    const fresh=questionKey!==lastQuestionKey; if(fresh||!item.checked) whyOpen=false;
    if(focus==='feedback' && (sql || item.pick!==q.answer)) whyOpen=true;
    root.innerHTML=renderQuiz(session,q,{bank,similar,fresh,animateFeedback:focus==='feedback',whyOpen,prefs,showMissPrompt,tableOpen:prefs.tableOpen!==false});lastQuestionKey=questionKey;
    // On a mouse/keyboard device, put the cursor in a fresh fill-in box (phones keep the table visible instead).
    if(focus==='heading' && q.type==='fill' && !item.checked && globalThis.matchMedia?.('(pointer: fine)').matches) root.querySelector('#fill-answer')?.focus({preventScroll:true});
  }
  if(screen==='results') {
    const quiz=sessionSource(resultSession)==='quiz', pool=sessionPool(resultSession);
    const html=renderResults(result,recommendation,resultLabel,{progress:scoped,chapters:quiz?quizChapters:chapters,questions:pool,session:resultSession,backAction:resultBackAction,sql});
    root.innerHTML=quiz?html:wrap(html);
  }
  if(focus==='feedback') { root.querySelector('.feedback')?.focus({preventScroll:true}); }
  else if(focus==='none') {}
  else if(/^[[#]/.test(focus)) { root.querySelector(focus)?.focus(); }
  else if(screen==='quiz' && document.activeElement?.id==='fill-answer') window.scrollTo(0,0);
  else { window.scrollTo(0,0); root.querySelector('h1')?.focus({preventScroll:true}); }
  tick();
}
function show(target) { screen=target; notice.hidden=true; render(); }
function startFlashRound(cards, adaptive, review = false, deck = null) {
  flashRound = { cards, adaptive, index:0, revealed:false, marked:new Set(), rated:new Set(), review, deck };
  show('flashcards');
}
function moveFlashcard(offset) {
  if (screen !== 'flashcards') return;
  const index = flashRound.index + offset;
  if (index < 0 || index > flashRound.cards.length || !flashRound.cards[flashRound.index]) return;
  flashRound.index = index;
  flashRound.revealed = false;
  if (flashRound.cards[index]) render('#flashcard-prompt');
  else show('flashcards');
}
function options(mock=false) {
  const length=root.querySelector(mock?'#mock-length':'#length')?.value ?? (mock?prefs.mockLength:prefs.length);
  return {size:length==='all'?allQuestions.length:Number(length || (mock?20:10)), minutes:mock?Number(root.querySelector('#minutes')?.value ?? prefs.minutes ?? 0):0};
}
function start(pool, settings={}) {
  pool=pool.filter(isFinals);
  const session=createSession(pool,{seen:answeredIds(),...settings});
  if(!session) { say('No questions match this selection yet. Choose a different topic or complete a session first.'); return; }
  if(!sql) session.studySource = settings.studySource ?? (questions === assignmentQuestions ? 'assignments' : 'extra');
  else if(settings.studySource) session.studySource = settings.studySource;
  for(const item of session.items)item.flag=progress.flags.includes(item.id);
  const begin=()=>{
    // Start the optional clock when the session actually opens, after replacement confirmation.
    const duration=session.deadline===null?null:session.deadline-session.started;
    session.started=Date.now();session.deadline=duration===null?null:session.started+duration;
    session.items[0].shown=true;session.before={...snapshot(sessionPool(session)===quizQuestions?quizChapters:chapters,sessionPool(session),scopeProgress(progress,bank)),stages:stagesFor(session.items.map(i=>i.id),progress,Date.now(),examAt(course.examDate))};progress.active=session;save();show('quiz');
  };
  if(progress.active) ask('End this session and start another?','The current session will be saved in history. Questions you did not answer stay unseen on your map; they are not counted as misses.','End & start',()=>{finishSession(progress,bank,'ended early');begin();});
  else begin();
}
function showResult(sc,label,session,backAction) {
  result=sc; resultLabel=label; resultSession=session;
  const originalQuiz = sessionSource(session) === 'quiz';
  resultBackAction = backAction ?? (originalQuiz ? 'quizzes' : 'library');
  recommendation=recommend(result.entries,sessionPool(session),answeredIds());
  show('results');
}
function finish(reason='submitted') {
  const label=progress.active.label;
  const sc=finishSession(progress,bank,reason); void audio.play('complete'); save(); showResult(sc,reason==='timer expired'?`${label} · Timer expired`:label,progress.history.at(-1));
}
function submit() {
  const s=progress.active;
  if(s.followUp) endFollowUp(s,bank);
  if(s.mock) confirmCurrent(s);
  save(); const sc=score(s,bank);
  ask(s.mock?'Submit this mock?':'End this session?',`${sc.total-sc.unanswered} answered, ${sc.unanswered} unanswered (${sc.skipped} skipped). Unanswered questions are not scored as correct, and they stay unseen on your map.`,s.mock?'Submit mock':'End session',()=>finish());
}
function pick(choice) {
  if(!setDraft(progress.active,choice)) return;
  void audio.prepare();
  for(const button of root.querySelectorAll('[data-action="pick"]')) button.setAttribute('aria-pressed',String(Number(button.dataset.value)===choice));
  const next=root.querySelector('[data-action="next"]'); if(next) next.disabled=false;
  updateCurrentStatus();save();
}
// Optional haptic tick after checking (browsers without the Vibration API, such as iOS Safari, ignore it).
// Desktop Chrome exposes navigator.vibrate but has no motor, so also require a touch screen.
const canVibrate=()=>typeof navigator.vibrate==='function'&&matchMedia('(pointer: coarse)').matches;
function answerFeedback(item) {
  const correct = item.pick === bank.get(item.id).answer;
  void audio.play(correct ? 'correct' : 'incorrect');
  if (prefs.vibrate && canVibrate()) {
    try { navigator.vibrate(correct ? 15 : [25, 60, 25]); } catch {}
  }
}
// Start the next due second look, if any. Returns true when one started (and rendered, unless told not to).
function startNextRepeat(s,quiet=false){const r=nextRepeat(s);if(!r||s.followUp)return false;startFollowUp(s,bank.get(r.id),Math.random,'repeat');if(!quiet){save();render();}return true;}
function updateCurrentStatus() {
  const s=progress.active,item=s.items[s.index];
  const status=root.querySelector(`[data-action="goto"][data-value="${s.index}"] small`);
  if(status)status.textContent=`${item.checked?'Saved':item.skipped?'Skipped':item.draft!==null?'Selected':'Unanswered'}${item.flag?' · Flagged':''}`;
}
function step(action) {
  const s=progress.active;
  if(s.followUp) {
    const f=s.followUp;
    if(action!=='next') return;
    if(!f.checked) { if(confirmCurrent(s)) { recordItem(progress,s,f,bank);answerFeedback(f);save();render('feedback'); } return; }
    const wasRepeat=f.kind==='repeat';endFollowUp(s,bank);
    if(wasRepeat&&s.items[s.index].checked&&s.index===s.items.length-1){if(startNextRepeat(s))return;save();render('none');submit();return;}
    save();render();if(!wasRepeat)say(`Back to question ${s.index+1} of ${s.items.length}.`);return;
  }
  const item=s.items[s.index];
  if(action==='previous') { navigate(s,s.index-1);save();render();return; }
  if(action==='skip') {
    if(item.checked) return;
    item.skipped=true;item.draft=null;s.draft=null;
  } else if(!s.mock&&!item.checked) {
    if (confirmCurrent(s)) {
      const correct = item.pick === bank.get(item.id).answer;
      recordItem(progress,s,item,bank);
      if (!correct) queueRepeat(s,item.id);
      // Track actual check order, including when a learner goes back to a skipped question.
      s.missStreak = correct ? 0 : (s.missStreak ?? 0) + 1;
      const showMissPrompt = s.missStreak === 3 && !s.missPromptShown;
      if (showMissPrompt) s.missPromptShown = true;
      answerFeedback(item);
      save();
      render('feedback', { showMissPrompt });
    }
    return;
  } else if(s.mock) confirmCurrent(s);
  if(s.index===s.items.length-1) {if(!s.mock&&startNextRepeat(s))return;save();render('none');submit();return;}
  navigate(s,s.index+1);if(!s.mock)startNextRepeat(s,true);save();render();
}
function download(text, name, type = 'application/json') {
  const blob=new Blob([text],{type}), url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function copySqlQuery(which) {
  if (!sql || screen !== 'quiz-recall') return;
  const field = root.querySelector(which === 'model' ? '#sql-copy-model' : '#quiz-recall-draft');
  if (!field) return;
  if (!field.value.trim()) {
    say('Write a query before copying.');
    field.focus();
    return;
  }
  try {
    await navigator.clipboard.writeText(field.value);
    if (field.isConnected) say('Query copied.');
  } catch {
    if (!field.isConnected) return;
    field.hidden = false;
    field.focus();
    field.select();
    say('Query selected. Use your device’s Copy command.');
  }
}
function exportProgress() { download(JSON.stringify({version:3,course:course.id,...progress},null,2),`${course.id}-progress.json`); say('Progress exported. Keep the JSON file as your backup.'); }
// Explicit replacement (import, reset, new save) never destroys an unreadable save: it is copied aside first.
function makeWritable() {
  if (canWrite) return true;
  if (storageStatus === 'unreadable') { const copy = adoptUnreadable(storage); if (!copy) return false; }
  else if (storageStatus === 'blocked') return false;
  canWrite = true; storageStatus = 'ok'; return true;
}
async function importProgress(file,legacy) {
  if(!file) return;
  try {
    if(file.size>12000000) throw new Error('Backup exceeds 12 MB.');
    const raw = JSON.parse(await file.text());
    if ((raw?.course ?? 'cis4100') !== course.id || (legacy && sql)) throw new Error('This backup is for a different course.');
    const candidate = legacy ? importLegacy(raw,bank) : validateProgress(raw,bank);
    ask('Replace current progress?',`${candidate.history.length} completed sessions${candidate.active?' and a resumable session':''} will be imported. Export current progress first if you want to keep it.`,'Replace progress',()=>{
      progress=candidate;if(!sql) parkArchiveSession(progress,bank);
      if(!makeWritable()) say('Imported for this visit only: storage is not available, so the import is in memory.');
      save();show('library');if(canWrite)say('Progress imported.');
    });
  } catch(error) {say(`Import rejected; current progress was kept. ${error.message}`,{duration:10000});}
}
root.addEventListener('input',event=>{
  if (event.target.id === 'fill-answer') { fillInput(event.target.value); return; }
  if (event.target.id !== 'quiz-recall-draft') return;
  const {id} = recallItem(), draft = event.target.value.slice(0,4000);
  prefs.quizCard = {id, open:prefs.quizCard?.open === true, draft};
  if (sql) (prefs.sqlDrafts ??= {})[id] = draft;
  savePrefs();
});
// Remember whether the data table above a question is collapsed (toggle events do not bubble, so capture).
root.addEventListener('toggle',event=>{ if(event.target?.classList?.contains('data-table')){ prefs.tableOpen=event.target.open; savePrefs(); } },true);
root.addEventListener('change',event=>{
  const target=event.target;
  if (target.id === 'course-selector') {
    const next = target.value;
    target.value = course.id;
    if (next === course.id || !courses.some(item => item.id === next)) return;
    if (dirty) { say('Export or save your current progress before switching courses.'); return; }
    try { localStorage.setItem(selectedCourseKey, next); }
    catch { say('Browser storage is unavailable. Your current course is still open.'); return; }
    window.location.reload();
    return;
  }
  if(target.id==='import-progress'||target.id==='import-legacy') importProgress(target.files[0],target.id==='import-legacy');
  if(target.name==='sql-chapter') {
    const n=Number(target.value), picked=new Set(pickedChapters());
    if(target.checked) picked.add(n); else picked.delete(n);
    prefs.sqlChapters=[...picked].sort((a,b)=>a-b); savePrefs();
    const go=root.querySelector('[data-action="sql-chapters"]'); if(go) go.textContent=prefs.sqlChapters.length?`Practice ${prefs.sqlChapters.length===1?'chapter':'chapters'} ${prefs.sqlChapters.join(', ')}`:'Practice selected chapters';
  }
  if(target.dataset&&'pref' in target.dataset) {
    const name={length:'length','mock-length':'mockLength',minutes:'minutes'}[target.id];
    if(name){prefs[name]=target.value==='all'?'all':Number(target.value);savePrefs();say('Default saved.');}
  }
});
function onAction(action, value, button) {
  const s=progress.active;
  switch(action) {
    case 'library':show('library');break;
    case 'quizzes':prefs.studySource='quiz';savePrefs();show('quizzes');break;
    case 'extra':prefs.studySource='extra';savePrefs();show('library');break;
    case 'study-extra':
    case 'study-assignments':
      if (!sql) { questions = action === 'study-extra' ? allQuestions : assignmentQuestions; render(); }
      break;
    case 'quiz-scope':quizChapter=quizChapterNumbers.includes(Number(value))?Number(value):0;prefs.quizChapter=quizChapter;savePrefs();show('quizzes');break;
    case 'quiz-practice':start(scopedQuiz(),{...options(),studySource:'quiz',label:quizChapter?`Original quiz ${quizChapter}`:'Original quizzes 8–12'});break;
    case 'quiz-mock':start(scopedQuiz(),{...options(true),studySource:'quiz',mock:true,label:'Original quiz mock'});break;
    case 'quiz-missed':start(scopedQuiz().filter(q=>progress.latest[q.id]?.status==='answered'&&!progress.latest[q.id].correct),{...options(),studySource:'quiz',label:'Original quiz misses'});break;
    case 'quiz-recall': {
      if (sql && s?.mock) { say('Submit or end your mock before opening Write SQL.'); break; }
      const item = recallItem();
      if (!item) { say('No recall cards in this chapter.'); break; }
      if (prefs.quizCard?.id!==item.id) prefs.quizCard={id:item.id,open:false,draft:sql ? prefs.sqlDrafts?.[item.id] ?? '' : ''};
      savePrefs();
      show('quiz-recall');
      break;
    }
    case 'quiz-reveal':prefs.quizCard={id:recallItem().id,draft:prefs.quizCard?.draft||'',open:true};savePrefs();render(sql ? '#sql-model' : 'none');break;
    case 'quiz-card': {
      const pool = scopedRecall(), next = pool[pool.indexOf(recallItem()) + Number(value)];
      if (!next) break;
      prefs.quizCard = {id:next.id, open:false, draft:sql ? prefs.sqlDrafts?.[next.id] ?? '' : ''};
      savePrefs();
      show('quiz-recall');
      break;
    }
    case 'sql-copy': void copySqlQuery(value); break;
    case 'sql-download': {
      if (sql && (value === 'setup' || value === 'reset')) {
        const file = practiceSqlFiles[value];
        download(file.text, file.name, 'text/plain');
      }
      break;
    }
    case 'settings':show('settings');break;
    case 'exit':save();show('library');break;
    case 'resume':if(isFinalsSession(progress.active,bank)){prefs.studySource=isQuizSession(progress.active)?'quiz':'extra';savePrefs();lastQuestionKey='';show('quiz');}else show('library');break;
    case 'chapter':if(chapters.some(c=>c.number===Number(value))){currentChapter=Number(value);show('chapter');}break;
    case 'chapters':show('chapters');break;
    case 'chapter-key':
      if (s?.mock) say('Submit or end your mock before opening a chapter answer key.');
      else show('chapter-key');
      break;
    case 'chapter-flashcards':
    case 'adaptive-flashcards': {
      if (s?.mock) {
        say('Submit or end your mock before opening flashcards.');
        break;
      }
      const cards = chapterStudyCards(questions.filter(q=>q.chapter===currentChapter),chapterRecall());
      const adaptive = action === 'adaptive-flashcards';
      if (adaptive) {
        const priority = card => flashRatings.get(card.id) === false ? 0 : flashRatings.has(card.id) ? 2 : 1;
        cards.sort((a, b) => priority(a) - priority(b));
      }
      startFlashRound(cards, adaptive);
      break;
    }
    case 'fill-flashcards': {
      if (!sql || !fillQuestions.length) break;
      if (s?.mock) { say('Submit or end your mock before opening flashcards.'); break; }
      // Cards rated wrong come first, then unrated, then ones you got right; typed misses count as wrong too.
      const priority = q => flashRatings.get(q.id) === false || stillMissed(progress.attempts?.[q.id]) ? 0 : flashRatings.has(q.id) ? 2 : 1;
      const cards = shuffle(fillQuestions).sort((a, b) => priority(a) - priority(b))
        .map(q => ({ ...q, answerText: q.choices[0], answerLabel: 'Answer', alsoAccepted: otherAccepted(q) }));
      startFlashRound(cards, true, false, { eyebrow: 'Fill-in-the-blank focus · Step 1', title: 'Fill-in flashcards', back: ['Back to Today', 'library'] });
      break;
    }
    case 'fill-choices':start(missesFirst(fillChoiceQuestions),{...options(),ordered:true,studySource:'fill-choices',label:'Fill-in · multiple choice'});break;
    case 'fill-practice':start(missesFirst(fillQuestions),{...options(),ordered:true,studySource:'fill',label:'Fill-in · type it'});break;
    case 'fill-test':start(shuffle(fillQuestions),{mock:true,ordered:true,size:fillQuestions.length,studySource:'fill',label:'Fill-in test'});break;
    case 'flash-reveal':
      if (screen==='flashcards' && flashRound.cards[flashRound.index]) {
        flashRound.revealed = true;
        render('#flashcard-answer');
      }
      break;
    case 'flash-rate':
      if (screen==='flashcards' && flashRound.revealed && ['got-it','review'].includes(value)) {
        const correct = value === 'got-it';
        if (correct) flashRound.marked.delete(flashRound.index);
        else flashRound.marked.add(flashRound.index);
        if (flashRound.adaptive) {
          flashRound.rated.add(flashRound.index);
          const card = flashRound.cards[flashRound.index];
          flashRatings.set(card.id, correct);
          try { storage.setItem(flashRatingsKey, JSON.stringify(Object.fromEntries(flashRatings))); }
          catch {
            moveFlashcard(1);
            say('Your flashcard ratings are available for this visit. Browser storage is unavailable.');
            break;
          }
        }
        moveFlashcard(1);
      }
      break;
    case 'flash-move':
      if (value==='-1' || value==='1') moveFlashcard(Number(value));
      break;
    case 'flash-review':
      if (screen==='flashcards' && flashRound.index===flashRound.cards.length && flashRound.marked.size) {
        const cards = flashRound.cards.filter((_, index) => flashRound.marked.has(index));
        startFlashRound(cards, flashRound.adaptive, true, flashRound.deck);
      }
      break;
    case 'history-list':show('history');break;
    case 'progress':show('progress');break;
    case 'review-list':show('review');break;
    case 'theme':{const before=prefs.theme||'system',next=['light','dark'].includes(value)?value:'system';if(before===next)break;
      const applyChoice=v=>{prefs.theme=v;savePrefs();applyTheme();render(`[data-action="theme"][data-value="${v}"]`);};
      applyChoice(next);say(`Appearance: ${{system:'Auto',light:'Light',dark:'Dark'}[next]} · saved`,{undo:()=>applyChoice(before)});break;}
    case 'toggle-pref':{if(!['keyHints','celebrate','vibrate'].includes(value))break;const was=value==='vibrate'?prefs.vibrate===true:prefs[value]!==false;
      const set=v=>{prefs[value]=v;savePrefs();render(`[data-action="toggle-pref"][data-value="${value}"]`);};
      set(!was);say(`${button?.querySelector?.('.set-text span')?.textContent||'Setting'} ${!was?'on':'off'} · saved`,{undo:()=>set(was)});break;}
    case 'sound': {
      prefs.sound = prefs.sound !== true;
      audio.setEnabled(prefs.sound);
      void audio.prepare();
      savePrefs();
      if (screen === 'quiz') {
        button.setAttribute('aria-pressed', String(prefs.sound));
        button.textContent = prefs.sound ? 'Sound on' : 'Sound off';
      } else {
        render('[data-action="sound"]');
      }
      break;
    }
    case 'read-why':setWhy(true, true);break;
    case 'why':setWhy(!whyOpen);break;
    case 'today':{const plan=todayPlan(chapters,questions,scopeProgress(progress,bank),10,examAt(course.examDate));const pool=pickPlan(plan);if(pool.length)start(pool,{label:'Today’s session',size:pool.length,ordered:true});else start(questions,{...options(),label:'Mixed practice'});break;}
    case 'conf':{const item=currentItem(s);if(!item||item.checked)break;item.conf=item.conf===value?undefined:value;if(!item.conf)delete item.conf;save();render(`[data-action="conf"][data-value="${value}"]`);break;}
    case 'review-due':{const due=dueList(questions,scopeProgress(progress,bank),Date.now(),examAt(course.examDate)).map(d=>d.question);if(due.length)start(due,{label:'Smart review',size:Math.min(20,due.length),ordered:true});else say('Nothing is due right now.');break;}
    case 'drill':{const {pool}=weakDrillPool(questions,scopeProgress(progress,bank),Date.now(),examAt(course.examDate));if(pool.length)start(pool,{label:'Weak-spot drill',size:pool.length,ordered:true});else say('No weak spots yet. Miss a question first.');break;}
    case 'print-sheet':show('sheet');break;
    case 'print-now':window.print?.();break;
    case 'retry-one':{const q=bank.get(value);if(q&&isFinals(q))start([q],{label:`Retry · ${q.topic}`});break;}
    case 'chapter-practice':start(questions.filter(q=>q.chapter===Number(value)),{...options(),label:`Chapter ${value} practice`});break;
    case 'chapter-practice-all':start(questions.filter(q=>q.chapter===Number(value)),{label:`Chapter ${value} · Practice all`});break;
    case 'chapter-missed':start(questions.filter(q=>q.chapter===Number(value)&&progress.latest[q.id]?.status==='answered'&&!progress.latest[q.id].correct),{...options(),label:`Chapter ${value} · to review`});break;
    case 'topic':{const colon=value.indexOf(':'),chapter=Number(value.slice(0,colon)),topic=value.slice(colon+1);start(questions.filter(q=>q.chapter===chapter&&q.topic===topic),{...options(),label:`Ch ${chapter} · ${topic}`});break;}
    case 'mixed': {
      const source=screen==='results' ? sessionSource(resultSession) : undefined;
      start(source ? sessionPool(resultSession) : questions,{...options(),studySource:source,label:source==='quiz'?'Original quiz practice':'Mixed practice'});
      break;
    }
    case 'mock':start(questions,{...options(true),label:sql?'Oracle SQL objective mock':'Mock test',mock:true});break;
    case 'missed':start(questions.filter(q=>progress.latest[q.id]?.status==='answered'&&!progress.latest[q.id].correct),{...options(),label:'To review'});break;
    case 'flags':start(questions.filter(q=>progress.flags.includes(q.id)),{...options(),label:'Flagged questions'});break;
    case 'retry':start(result.entries.filter(e=>e.status==='answered'&&!e.correct).map(e=>e.question),{label:'Retry missed',studySource:sessionSource(resultSession)});break;
    case 'follow-up':start(recommendation.pool,{label:`Ch ${recommendation.chapter} · ${recommendation.topic}`,size:5,studySource:sessionSource(resultSession)});break;
    case 'concept':start(recommendation.conceptPool,{label:`Ch ${recommendation.chapter} · fresh on the idea you missed`,size:3,studySource:sessionSource(resultSession)});break;
    case 'similar':{const item=s.items[s.index],match=similarQuestion(bank.get(item.id),sessionPool(s),s,answeredIds());if(match&&startFollowUp(s,match.question)){save();render();}break;}
    case 'leave-follow':endFollowUp(s,bank);save();render();break;
    case 'pick':pick(Number(value));break;
    case 'fill-override': {
      if (screen==='quiz' && s) {
        const item=currentItem(s);
        if (item.id===value && acceptFill(progress,s,item,bank)) { save(); render('feedback'); say('Marked correct. Your score and review history were updated.'); }
      } else if (screen==='results' && resultSession) {
        const item=resultSession.items.find(i=>i.id===value);
        if (item && acceptFill(progress,null,item,bank)) { save(); result=score(resultSession,bank); recommendation=recommend(result.entries,sessionPool(resultSession),answeredIds()); render('none'); say('Marked correct. Your score and review history were updated.'); }
      }
      break;
    }
    case 'sql-chapters': {
      const picked=pickedChapters();
      if (!picked.length) { say('Pick at least one chapter first.'); break; }
      start(questions.filter(q=>picked.includes(q.chapter)),{...options(),label:picked.length===1?`Chapter ${picked[0]} practice`:`Chapters ${picked.join(', ')}`});
      break;
    }
    case 'sql-professor':start(questions.filter(q=>q.bankOrigin==='instructor'),{...options(),label:'Professor’s questions'});break;
    case 'sql-table':start(questions.filter(q=>q.chapter===8),{...options(),label:'Read the table'});break;
    case 'sql-exam':start(shuffle(questions),{label:'Mixed exam',mock:true,ordered:true,size:Math.min(50,questions.length)});break;
    case 'sql-missed': {
      const pool=missedPool();
      if (!pool.length) { say('No missed questions right now. A question you get wrong stays here until you answer it correctly twice in a row.'); break; }
      start(pool,{label:'Missed questions',size:pool.length});
      break;
    }
    case 'flag':{const item=s.items[s.index];item.flag=!item.flag;progress.flags=progress.flags.filter(id=>id!==item.id);if(item.flag)progress.flags.push(item.id);save();render('[data-action="flag"]');break;}
    case 'next-unanswered':case 'next-flagged':{
      if(s.mock)confirmCurrent(s);
      const candidates=Array.from({length:s.items.length},(_,n)=>(s.index+n+1)%s.items.length);
      const index=candidates.find(n=>action==='next-flagged'?s.items[n].flag:!s.items[n].checked);
      if(index===undefined){save();say(action==='next-flagged'?'No flagged questions.':'All questions have saved answers.');break;}
      navigate(s,index);save();render();root.querySelector('.navigator').open=true;break;
    }
    case 'goto':navigate(s,Number(value));save();render();root.querySelector('.navigator').open=true;break;
    case 'previous':case 'skip':case 'next':step(action);break;
    case 'submit':submit();break;
    case 'history': {
      const old = scopeProgress(progress,bank).history.find(s=>s.id===value);
      if (old) showResult(score(old,bank),old.label,old,screen==='history'?'history-list':'progress');
      break;
    }
    case 'export':exportProgress();break;
    case 'export-backup':{try{if(!value.startsWith(`${key}.backup-`))break;const text=storage.getItem(value);if(text){let payload=text;try{const raw=JSON.parse(text);if(raw && typeof raw==='object' && !Array.isArray(raw))payload=JSON.stringify({...raw,course:course.id});}catch{}download(payload,`${value.replace(/[^\w.-]/g,'_')}.json`);say('Copy exported.');}}catch{say('That copy could not be read.');}break;}
    case 'retry-storage':
      if(storageStatus==='blocked'){try{storage.getItem(key);say('Storage is available again. Export this visit first if you need it, then reload to load your saved progress.');}catch{say('Storage is still blocked for this page.');}}
      else{save();if(!writeFailed)say('Saved.');}
      if(screen==='settings')render('none');break;
    case 'adopt':ask('Start a new save?','The unreadable data is copied to Preserved copies first. Then progress from this visit becomes your saved progress.','Start new save',()=>{if(makeWritable()){save();say('New save started. The unreadable data is kept as a copy.');}else say('A copy of the unreadable data could not be made, so nothing was changed.');render('none');});break;
    case 'reset':ask('Reset finals progress?',`This clears answers, sessions, and flags for ${course.code}. Export a backup first to keep this course’s progress.`,'Reset finals',()=>{progress=sql?freshProgress():resetFinalsProgress(progress,bank);makeWritable();save();show('library');say('Finals progress reset.');});break;
  }
}
bindStudyControls({
  root, banner, dialog, bank, onAction, pick, step, setWhy,
  getScreen: () => screen,
  getSession: () => progress.active,
  isExplanationOpen: () => whyOpen,
});
function tick() {
  const s=progress.active;if(!s?.deadline||!isFinalsSession(s,bank)) return;
  const remaining=Math.max(0,Math.ceil((s.deadline-Date.now())/1000));
  const timer=root.querySelector('#timer');if(timer) timer.textContent=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')} remaining`;
  if(remaining===0) {
    if(dialog.open){pending=null;dialog.close('expired');}
    finish('timer expired');
  }
}
setInterval(tick,1000);document.addEventListener('visibilitychange',()=>{tick();if(writeFailed)save();});
window.addEventListener?.('beforeunload',event=>{if(dirty&&(!canWrite||writeFailed)){event.preventDefault();event.returnValue='';}});
// Persist migrations and recoveries right away (the original payload was copied aside by loadProgress when needed).
if(parkedArchive||loaded.migrated||storageStatus==='recovered')save();
applyTheme();
// First visit opens on the welcome screen; anyone with finals progress lands on Today.
{const scoped=scopeProgress(progress,bank);if(sql||scoped.active||Object.keys(scoped.latest).length)screen='library';}
renderBanner();render();
if(loaded.migrated&&loaded.status==='ok')say('Your saved progress was updated: unanswered and skipped questions no longer count as misses. Session history is unchanged.');
if(storageStatus==='recovered')say(storageInfo().summary);
