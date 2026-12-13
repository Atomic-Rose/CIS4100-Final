// CIS 3050 scored bank, loaded from CIS3050_QUESTION_BANK_v2.json (via the generated oracle-sql-bank.js).
// The app grades by choice index into the original choices, so shuffled options never change grading.
// A fill-in question is stored as two internal choices: 0 = an accepted answer (shown as the key), 1 = not accepted.
// The typed text is graded into that pick, so scoring, saving and review work the same as for choice questions.
import { sqlBankData } from './oracle-sql-bank.js';
import { fillDistractors } from './fill-choices.js';
import { normalizeFill } from '../logic/fill.js';

export const sqlTables = sqlBankData.tables;
export const sqlChapters = Object.entries(sqlBankData.chapters)
  .map(([number, title]) => ({ number: Number(number), title, subtitle: '' }));

export const formatLabels = { mc: 'Multiple choice', tf: 'True/False', fill: 'Fill in the blank' };
export const originLabels = { instructor: 'Professor', converted: 'Converted', table: 'Table' };
const originNotes = {
  instructor: 'Professor’s own question (word for word)',
  converted: 'Write-the-query item turned into a recognition question',
  table: 'Read the table / predict the output',
};

function toAppQuestion(q) {
  const base = {
    id: q.id, chapter: q.chapter, topic: formatLabels[q.type], prompt: q.prompt, explanation: q.explanation,
    note: q.note || null, source: q.source, origin: q.origin, bankOrigin: q.origin,
    reference: `${q.source} · ${originNotes[q.origin]}`,
    table: q.table || null, dataTable: q.table ? { name: q.table, ...sqlTables[q.table] } : null,
  };
  if (q.type === 'fill') {
    const accept = [...new Set([q.answer, ...q.accept].map(String))];
    return { ...base, type: 'fill', choices: [q.answer, 'Answer not accepted'], answer: 0, accept, caseSensitive: q.case_sensitive === true };
  }
  return { ...base, type: q.type === 'tf' ? 'true-false' : 'multiple-choice', choices: q.choices,
    answer: q.answer.charCodeAt(0) - 65, lockOrder: q.lock_choice_order === true };
}

export const sqlQuestions = sqlBankData.questions.map(toAppQuestion);
// Ungraded short recall from the earlier bank is retired; the Write SQL drills stay as a separate mode.
export const sqlRecall = [];

// Fill-in focus: the typed questions, and each one again as a four-option "choices" warm-up.
// The warm-up copies have their own ids, so practising with choices never changes a fill-in's own score.
export const sqlFillQuestions = sqlQuestions.filter(q => q.type === 'fill');
export const fillChoiceId = id => `${id}-choices`;
export function fillWrongAnswers(q, fills = sqlFillQuestions) {
  const norm = text => normalizeFill(text, q.caseSensitive);
  const taken = new Set(q.accept.map(norm)), out = [];
  const add = text => { const n = norm(text); if (n && !taken.has(n)) { taken.add(n); out.push(String(text)); } };
  for (const text of fillDistractors[q.id] ?? []) add(text);
  // No hand-picked list: borrow other fill-in answers, same chapter first.
  const borrow = [...fills.filter(f => f.chapter === q.chapter), ...fills.filter(f => f.chapter !== q.chapter)];
  for (const f of borrow) if (out.length < 3 && f.id !== q.id) add(f.choices[0]);
  return out.slice(0, 3);
}
export const sqlFillChoiceQuestions = sqlFillQuestions.map(q => ({
  ...q, id: fillChoiceId(q.id), fillOf: q.id, type: 'multiple-choice', topic: 'Fill-in · choices',
  choices: [q.choices[0], ...fillWrongAnswers(q)], answer: 0, lockOrder: false,
}));
