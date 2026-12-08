import { examWords, escape, action, icon } from './components.js';

// Settings as grouped rows: one line per setting, value on the right, changes apply instantly (main.js shows a toast with Undo).
export function renderSettings({ progress, questions, storage, prefs, backups = [], archived = 0, canVibrate = false, course = null }) {
  const select = (id, label, value, options) => `<li class="set-row"><label for="${id}">${label}</label><span class="set-control"><select id="${id}" data-pref>${options.map(([v, t]) => `<option value="${v}"${String(v) === String(value) ? ' selected' : ''}>${t}</option>`).join('')}</select></span></li>`;
  const toggle = (key, label) => { const on = key === 'vibrate' ? prefs.vibrate === true : prefs[key] !== false; return `<li class="set-row"><button type="button" class="switch-row" role="switch" aria-checked="${on}" data-action="toggle-pref" data-value="${key}"><span class="set-text"><span>${label}</span></span><span class="switch" aria-hidden="true"><span></span></span></button></li>`; };
  const theme = prefs.theme || 'system';
  const swatch = (v, name) => `<button type="button" class="theme-card" role="radio" aria-checked="${theme === v}" data-action="theme" data-value="${v}"><span class="theme-preview tp-${v}" aria-hidden="true"><span class="tp-card"></span><span class="tp-line tp-accent"></span><span class="tp-line"></span><span class="tp-button"></span></span><span>${name}</span></button>`;
  const when = t => new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  return `<div class="page settings"><header class="page-head"><div><h1 tabindex="-1">Settings</h1></div></header>
    <section class="card save-health save-${storage.tone}" aria-label="Saving"><span class="health-dot" aria-hidden="true"></span><span class="set-text"><strong>${escape(storage.title || storage.summary)}</strong><span class="muted small">${escape(storage.line || '')}</span></span></section>
    ${storage.tone === 'ok' ? '' : `<p class="muted small save-detail">${escape(storage.summary)}</p>`}
    <section class="set-group" aria-labelledby="g-study"><h2 id="g-study">Study</h2><ul class="plain card set-list">
      ${select('length', 'Practice length', prefs.length, [[10, '10 questions'], [20, '20 questions'], [40, '40 questions'], ['all', 'All available']])}
      ${select('mock-length', 'Mock length', prefs.mockLength, [[20, '20 questions'], [40, '40 questions'], ['all', 'All available']])}
      ${select('minutes', 'Mock timer', prefs.minutes, [[0, 'Off'], [15, '15 minutes'], [30, '30 minutes'], [60, '60 minutes']])}
      <li class="set-row"><span class="set-label">Final exam</span><span class="muted">${escape(examWords({ weekday: 'long', month: 'long', day: 'numeric' }, course?.examDate))}${course?.examTime ? ` · ${escape(course.examTime)}` : ''}</span></li></ul></section>
    <section class="set-group" aria-labelledby="g-look"><h2 id="g-look">Appearance</h2><div class="card theme-picker" role="radiogroup" aria-labelledby="g-look">${swatch('system', 'Auto')}${swatch('light', 'Light')}${swatch('dark', 'Dark')}</div></section>
    <section class="set-group" aria-labelledby="g-answer"><h2 id="g-answer">While answering</h2><ul class="plain card set-list">
      <li class="set-row"><button type="button" class="switch-row" role="switch" aria-checked="${prefs.sound === true}" data-action="sound"><span class="set-text"><span>Quiz sound</span></span><span class="switch" aria-hidden="true"><span></span></span></button></li>
      ${toggle('keyHints', 'Show keyboard hints')}${toggle('celebrate', 'Celebrate correct answers')}${canVibrate ? toggle('vibrate', 'Vibrate on check') : ''}</ul></section>
    <section class="set-group" aria-labelledby="g-data"><h2 id="g-data">Your data</h2><div class="card data-card">
      <div class="data-row"><span class="set-text"><strong>Backup</strong><span class="muted small">Save your progress to a file, or restore one.</span></span>
        <span class="data-actions">${action('Export', 'export', 'outline')}<label class="button outline file-button">Import<input id="import-progress" class="file-input" type="file" accept=".json,application/json"></label></span></div>
      ${storage.retry ? `<div class="data-row"><span class="set-text"><strong>Saving paused</strong><span class="muted small">Recent answers are only in memory.</span></span>${action('Try again', 'retry-storage', 'outline')}</div>` : ''}
      ${storage.adopt ? `<div class="data-row"><span class="set-text"><strong>Unreadable save</strong><span class="muted small">Kept untouched until you start a new one.</span></span>${action('Start new save…', 'adopt', 'outline')}</div>` : ''}
      ${backups.length ? `<details class="data-row copies"><summary><span class="set-text"><strong>Earlier save copies</strong><span class="muted small">${backups.length} kept automatically</span></span><span class="chev-down" aria-hidden="true">${icon('chevron', 16)}</span></summary>
        <ul class="plain copy-list">${backups.map(b => `<li><span>${escape(when(b.at))}<span class="muted small"> · ${Math.max(1, Math.round(b.size / 1024))} KB</span></span>${action('Export', 'export-backup', 'link', b.name, `aria-label="Export copy from ${escape(when(b.at))}"`)}</li>`).join('')}</ul></details>` : ''}
      ${archived ? `<div class="data-row"><span class="set-text"><strong>Midterm archive</strong><span class="muted small">${archived} earlier ${archived === 1 ? 'session is' : 'sessions are'} kept in your backups.</span></span></div>` : ''}
    </div></section>
    <section class="set-group" aria-labelledby="g-reset"><h2 id="g-reset">Reset</h2><div class="card data-card"><div class="data-row"><span class="set-text"><strong>Reset finals progress</strong><span class="muted small">Clears answers, sessions and flags for the selected course in this browser.</span></span>${action('Reset…', 'reset', 'danger')}</div></div></section></div>`;
}
