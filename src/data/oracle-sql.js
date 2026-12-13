// CIS 3050 scored bank, loaded from CIS3050_QUESTION_BANK_v2.json (via the generated oracle-sql-bank.js).
// The app grades by choice index into the original choices, so shuffled options never change grading.
// A fill-in question is stored as two internal choices: 0 = an accepted answer (shown as the key), 1 = not accepted.
// The typed text is graded into that pick, so scoring, saving and review work the same as for choice questions.
import { sqlBankData } from './oracle-sql-bank.js';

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
