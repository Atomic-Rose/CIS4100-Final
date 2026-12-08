import { examWords, escape, action, icon, mark, themeSwitch } from './components.js';
import { courses } from '../data/courses.js';

function courseSelector(course) {
  return `<label class="course-select"><span class="visually-hidden">Course</span><select id="course-selector">${courses.map(item =>
    `<option value="${item.id}"${item.id === course.id ? ' selected' : ''}>${escape(item.label)}</option>`).join('')}</select></label>`;
}

// App shell: a top tab bar on desktop that becomes a bottom tab bar on phones. Session screens (welcome, quiz) render without it.
export function renderShell(active, content, { reviewCount = 0, course = courses[0] } = {}) {
  const item = (key, label, act, iconName, extra = '') => `<li><button type="button" class="nav-item${active === key ? ' is-active' : ''}" data-action="${act}"${active === key ? ' aria-current="page"' : ''}>${icon(iconName, 22)}<span class="nav-label">${label}</span>${extra}</button></li>`;
  const badge = reviewCount ? `<span class="badge mono"><span class="visually-hidden">, </span>${reviewCount}<span class="visually-hidden"> to review</span></span>` : '';
  return `<div class="shell"><header class="topbar"><div class="topbar-inner"><span class="brand">${mark(26)}<span class="brand-text"><strong>Final review</strong></span></span>${courseSelector(course)}
    <nav class="tabs" aria-label="Main"><ul class="nav-list">${item('today', 'Today', 'library', 'today')}${item('chapters', 'Chapters', 'chapters', 'chapters')}${item('progress', 'Progress', 'progress', 'history')}${item('review', 'Review', 'review-list', 'review', badge)}${item('settings', 'Settings', 'settings', 'settings')}</ul></nav></div></header>
    <div class="content">${content}</div></div>`;
}

// Welcome (first visit): one line of context, one action, and a plain list of what the final covers.
export function renderStart(progress = {}, chapters = [], questions = [], { theme = 'system', course = courses[0] } = {}) {
  const resume = progress.active;
  const covered = chapters.length ? `<section class="card covered" aria-labelledby="covered-title"><div class="covered-head"><h2 id="covered-title">What’s covered</h2><span class="mono muted small">${questions.length} questions</span></div>
      <ol class="plain covered-list">${chapters.map((c, i) => `<li style="--i:${i}"><span class="mono covered-num" aria-hidden="true">${String(c.number).padStart(2, '0')}</span><span class="covered-text"><strong><span class="visually-hidden">Chapter ${c.number}: </span>${escape(c.title)}</strong><span class="muted small">${escape(c.subtitle || '')}</span></span><span class="mono muted small covered-count">${questions.filter(q => q.chapter === c.number).length}</span></li>`).join('')}</ol></section>` : '';
  return `<section class="welcome"><header class="welcome-top"><span class="brand">${mark()}<strong>Final review</strong></span>${courseSelector(course)}${themeSwitch(theme)}</header>
    <div class="welcome-body"><div class="invite"><h1 tabindex="-1">Ready for your final?</h1><p class="lede">${escape(course.label)} · Final on ${escape(examWords({ month: 'long', day: 'numeric' }, course.examDate))}</p>
      <div class="actions">${action(resume ? 'Resume session' : 'Start studying', resume ? 'resume' : 'library', 'primary large')}${resume ? action('Open Today', 'library', 'link') : ''}</div></div>
      ${covered}</div></section>`;
}
