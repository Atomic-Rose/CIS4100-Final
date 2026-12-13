import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { sqlQuestions, sqlChapters, sqlTables, sqlFillQuestions, sqlFillChoiceQuestions, fillWrongAnswers } from '../src/data/oracle-sql.js';
import { fillDistractors } from '../src/data/fill-choices.js';
import { gradeFill, normalizeFill, stillMissed } from '../src/logic/fill.js';
import { createSession, setDraft, confirmCurrent, score } from '../src/logic/session.js';
import { promptBlocks, renderPrompt } from '../src/views/question-parts.js';

const raw = JSON.parse(await readFile(new URL('../src/data/CIS3050_QUESTION_BANK_v2.json', import.meta.url), 'utf8'));
const byId = id => sqlQuestions.find(q => q.id === id);

test('v2 bank loads all 187 questions in 8 chapters with valid answers', () => {
  assert.equal(sqlQuestions.length, 187);
  assert.equal(sqlChapters.length, 8);
  assert.deepEqual(Object.keys(sqlTables).sort(), ['EMPLOYEE', 'STUDENT']);
  const counts = type => sqlQuestions.filter(q => q.type === type).length;
  assert.deepEqual([counts('multiple-choice'), counts('true-false'), counts('fill')], [127, 29, 31]);
  for (const q of sqlQuestions) {
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length, q.id);
    if (q.type === 'fill') assert.ok(q.accept.length && q.accept.includes(q.choices[0]), q.id);
    if (q.table) assert.ok(q.dataTable?.rows.length, q.id);
  }
  // The letter in the JSON and the app's index point at the same choice text.
  for (const r of raw.questions.filter(r => r.type !== 'fill'))
    assert.equal(byId(r.id).choices[byId(r.id).answer], r.choices[r.answer.charCodeAt(0) - 65]);
});

test('fill grading trims, ignores trailing periods and case, accepts and for a comma, and honors case_sensitive', () => {
  const tcl = byId('SQL3050v2-1-23');
  for (const typed of ['TCL', ' tcl ', 'tcl.', 'Transaction   Control Language', '"TCL"']) assert.equal(gradeFill(tcl, typed), true, typed);
  for (const typed of ['DCL', 'TC L']) assert.equal(gradeFill(tcl, typed), false, typed);
  assert.equal(gradeFill(tcl, '   '), null);
  const two = byId('SQL3050v2-6-09');
  for (const typed of ['greatest, least', 'Greatest and Least', 'greatest,least', 'least , greatest']) assert.equal(gradeFill(two, typed), true, typed);
  const initcap = byId('SQL3050v2-6-05');
  assert.equal(initcap.caseSensitive, true);
  assert.equal(gradeFill(initcap, 'I Am In Cis-3050 Class.'), true);
  assert.equal(gradeFill(initcap, 'I Am In Cis-3050 Class'), true);
  assert.equal(gradeFill(initcap, 'I AM IN CIS-3050 CLASS.'), false);
  assert.equal(gradeFill(byId('SQL3050v2-6-06'), 'World'), false);
  assert.equal(normalizeFill('ORDER BY and GROUP BY'), normalizeFill('order by, group by'));
});

test('missed questions stay until answered correctly twice in a row', () => {
  const a = correct => ({ at: 1, correct });
  assert.equal(stillMissed([]), false);
  assert.equal(stillMissed([a(true)]), false);
  assert.equal(stillMissed([a(false)]), true);
  assert.equal(stillMissed([a(false), a(true)]), true);
  assert.equal(stillMissed([a(false), a(true), a(true)]), false);
  assert.equal(stillMissed([a(false), a(true), a(false), a(true)]), true);
});

test('shuffling never moves locked or True/False options and grading follows the choice text', () => {
  for (let seed = 0; seed < 20; seed++) {
    const session = createSession(sqlQuestions, { seed: `s${seed}`, ordered: true });
    for (const item of session.items) {
      const q = byId(item.id);
      if (q.type !== 'multiple-choice' || q.lockOrder) assert.deepEqual(item.order, q.choices.map((_, i) => i), q.id);
    }
  }
  const q = sqlQuestions.find(q => q.type === 'multiple-choice' && !q.lockOrder);
  const session = createSession([q], { seed: 'shuffled' });
  setDraft(session, q.answer); confirmCurrent(session);
  assert.equal(score(session, new Map([[q.id, q]])).correct, 1);
});

test('prompt SQL blocks render as code with line breaks; prose blocks stay prose', () => {
  const sqlBlocks = sqlQuestions.flatMap(q => promptBlocks(q.prompt).slice(1).filter(b => b.sql).map(b => b.text));
  assert.ok(sqlBlocks.length >= 60);
  assert.ok(sqlBlocks.includes('DELETE FROM Customer\nWHERE zip = 91006;'));
  assert.ok(sqlBlocks.includes("1) WHERE emp_name LIKE '_a%n'\n2) WHERE emp_name LIKE '_a%' AND emp_name LIKE '%n'"));
  const prose = sqlQuestions.flatMap(q => promptBlocks(q.prompt).slice(1).filter(b => !b.sql).map(b => b.text));
  assert.deepEqual(prose.sort(), ['David, Randy, Robert, Sara, Anne', 'David, Talin, Sara, Fay, Randy, Marty', 'Robert, Roy, Jack, Sara, Fay, Anne', 'how many rows are left in STUDENT?', 'which students are in department 40?'].sort());
  // A one-block prompt that starts with a keyword is still the question heading.
  assert.match(renderPrompt('DELETE is an example of ______ commands.'), /^<h1 tabindex="-1">DELETE is an example/);
  assert.match(renderPrompt(byId('SQL3050v2-3-10').prompt), /<pre class="prompt-sql"><code>UPDATE Product\nSET Unit_Price = 775\nWHERE Product_ID = 7<\/code><\/pre>/);
});

test('every fill-in has a four-option choices copy whose wrong answers are never accepted', () => {
  assert.equal(sqlFillQuestions.length, 31);
  assert.equal(sqlFillChoiceQuestions.length, sqlFillQuestions.length);
  assert.deepEqual(Object.keys(fillDistractors).sort(), sqlFillQuestions.map(q => q.id).sort());
  for (const q of sqlFillQuestions) {
    const copy = sqlFillChoiceQuestions.find(c => c.fillOf === q.id);
    assert.equal(copy.id, `${q.id}-choices`);
    assert.equal(copy.type, 'multiple-choice');
    assert.equal(copy.choices[copy.answer], q.choices[0]);
    // The hand-picked list is used as written: nothing was dropped as a duplicate or an accepted answer.
    assert.deepEqual(copy.choices.slice(1), fillDistractors[q.id], q.id);
    for (const wrong of copy.choices.slice(1)) assert.equal(gradeFill(q, wrong), false, `${q.id}: "${wrong}" would be accepted`);
  }
  // Without a hand-picked list, wrong answers are borrowed from other fill-ins and still never accepted.
  const q = sqlFillQuestions.find(f => f.id === 'SQL3050v2-7-14'), borrowed = fillWrongAnswers({ ...q, id: 'no-list' });
  assert.equal(borrowed.length, 3);
  assert.ok(borrowed.every(text => gradeFill(q, text) === false));
});
