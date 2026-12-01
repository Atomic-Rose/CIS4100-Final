import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {questions} from '../src/data/questions.js';

function strings(value) {
  if (typeof value === 'string') return [value];
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}
test('all finals prompts and teaching text stand alone; source locators remain separate', () => {
  const pointers=/\b(?:slides?|textbooks?|text book|course|chapters?|assignments?|deck|diagrams?|drawings?|figures?)\b/i;
  for (const q of questions) {
    for (const field of ['prompt','choices','explanation','whyNot']) {
      for (const text of strings(q[field])) assert.doesNotMatch(text,pointers,`${q.id}.${field} relies on a source: ${text}`);
    }
    assert.ok(q.reference.trim(), `${q.id} retains its optional provenance`);
  }
});
test('standalone wording preserves question identities, types, canonical indexes and correct choices', async () => {
  const manifest=JSON.parse(await readFile(new URL('./fixtures/finals-answers.json',import.meta.url),'utf8'));
  const bank=new Map(questions.map(q=>[q.id,q]));
  for (const saved of manifest) {
    const q=bank.get(saved.id);
    assert.ok(q);
    assert.equal(q.type,saved.type);
    assert.equal(q.answer,saved.answer);
    assert.equal(q.choices[q.answer],saved.correctChoice);
  }
});
test('formerly source-bound exercises state the assumptions needed to answer', () => {
  const bank=new Map(questions.map(q=>[q.id,q]));
  assert.match(bank.get('C7-017').prompt,/one memory location/);
  assert.match(bank.get('C7-017').prompt,/Before the next fetch/);
  assert.match(bank.get('C7-018').prompt,/increments PC by 1/);
  assert.match(bank.get('C9-014').prompt,/instruction boundaries/);
  assert.match(bank.get('C11-020').prompt,/7-bit.*0 reserved/);
  assert.match(bank.get('C11-023').prompt,/specified.*six peripherals/);
  assert.match(bank.get('C11-030').prompt,/10 gigabits.*decimal units.*overhead/);
  assert.match(bank.get('C7-009').prompt,/calculator performs arithmetic/);
});
