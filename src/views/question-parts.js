import { escape, action, icon } from './components.js';
import { normalizeFill } from '../logic/fill.js';

// A prompt block (blocks are separated by a blank line) is SQL when every line starts with an SQL keyword,
// optionally numbered like "1) SELECT ...". SQL keeps its line breaks in a monospace block.
const sqlLine = /^(\d+\)\s*)?(SELECT|UPDATE|DELETE|INSERT|ALTER|CREATE|DROP|TRUNCATE|WHERE|FROM|SET|ORDER|GROUP|COMMIT|ROLLBACK|RENAME|DESC|DESCRIBE)\b/i;
export const isSqlBlock = block => block.split('\n').every(line => sqlLine.test(line.trim()));
export function promptBlocks(prompt) {
  return String(prompt).split(/\n\s*\n/).map(text => text.trim()).filter(Boolean).map(text => ({ text, sql: isSqlBlock(text) }));
}
// The first block is always the question text (some start with a keyword, e.g. "DELETE is an example of...").
// Later blocks are SQL code or more prose.
export function renderPrompt(prompt) {
  const blocks = promptBlocks(prompt);
  const first = blocks.shift()?.text ?? '';
  return `<h1 tabindex="-1">${escape(first)}</h1>${blocks.map(b => b.sql
    ? `<pre class="prompt-sql"><code>${escape(b.text)}</code></pre>`
    : `<p class="prompt-more">${escape(b.text)}</p>`).join('')}`;
}
// Plain-text prompt for one-line contexts (lists, review rows): SQL line breaks become spaces.
export const promptLine = prompt => String(prompt).replace(/\s*\n\s*/g, ' ');

export function renderDataTable(table, { open = true } = {}) {
  if (!table) return '';
  const cell = value => value === null || value === undefined ? '<td class="null-cell">NULL</td>' : `<td>${escape(value)}</td>`;
  return `<details class="data-table card"${open ? ' open' : ''}><summary><span><span class="mono">${escape(table.name)}</span><span class="muted small"> · ${table.rows.length} rows</span></span><span class="when-open muted small">Hide table</span><span class="when-closed muted small">Show table</span>${icon('chevron', 16)}</summary>
    <div class="data-table-scroll" role="region" aria-label="${escape(table.title || table.name)}" tabindex="0"><table><caption class="muted small">${escape(table.title || table.name)}</caption>
      <thead><tr>${table.columns.map(c => `<th scope="col">${escape(c)}</th>`).join('')}</tr></thead>
      <tbody>${table.rows.map(row => `<tr>${row.map(cell).join('')}</tr>`).join('')}</tbody></table></div></details>`;
}

const originBadges = { instructor: ['Professor', 'badge-professor'], converted: ['Converted', 'badge-converted'], table: ['Table', 'badge-table'] };
export function originBadge(question) {
  const badge = originBadges[question.bankOrigin];
  return badge ? `<span class="chip origin-badge ${badge[1]}">${badge[0]}</span>` : '';
}

export const answerKeyNote = note => note ? `<aside class="answer-key-note" aria-label="Answer-key note"><h3>Answer-key note</h3><p>${escape(note)}</p></aside>` : '';

// Typed answer box. In practice it locks after checking; in a mock it stays editable until submission.
export function renderFill(question, item, { feedback = false, locked = false, mock = false } = {}) {
  const typed = item.typed ?? '';
  const right = feedback && item.pick === question.answer;
  const others = otherAccepted(question);
  const result = feedback ? `<div class="fill-result ${right ? 'is-right' : 'is-wrong'}">
      <p><span class="answer-status">${icon(right ? 'check' : 'close', 15)}${right ? item.override ? 'Marked correct by you' : 'Correct' : 'Incorrect'}</span></p>
      <dl class="answer-comparison"><div><dt>Your answer</dt><dd>${typed ? escape(typed) : '<span class="muted">No answer</span>'}</dd></div><div><dt>Correct answer</dt><dd>${escape(question.choices[0])}</dd></div></dl>
      ${others.length ? `<p class="muted small">Also accepted: ${others.map(escape).join(' · ')}</p>` : ''}
      ${!right && !mock ? `<div class="actions">${action('I was right', 'fill-override', 'outline', item.id, 'aria-describedby="override-help"')}<span id="override-help" class="muted small">Use this if your answer means the same thing and the list missed it.</span></div>` : ''}
    </div>` : '';
  return `<div class="fill-answer"><label for="fill-answer" class="fill-label">Your answer${question.caseSensitive ? ' <span class="muted small">(capitalization counts)</span>' : ''}</label>
    <input id="fill-answer" class="fill-input mono" type="text" value="${escape(typed)}" maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false"${locked ? ' readonly aria-readonly="true"' : ''}>
    ${result}</div>`;
}

// Accepted answers that grade differently from the key (skips case, spacing and "and"/comma variants).
export function otherAccepted(question) {
  const seen = new Set([normalizeFill(question.choices[0], question.caseSensitive)]);
  return question.accept.filter(a => { const n = normalizeFill(a, question.caseSensitive); return !seen.has(n) && seen.add(n); });
}
