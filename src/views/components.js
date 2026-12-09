import { finalExamDate } from '../data/chapters.js';
// The final's date as words, e.g. "December 11" or "Friday, December 11".
export const examWords = (opts, date = finalExamDate) => new Date(`${date}T12:00:00`).toLocaleDateString(undefined, opts);

export function escape(text) {
  return String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
export function action(label, name, style = 'quiet', value = '', extra = '') {
  return `<button type="button" class="button ${style}" data-action="${name}" data-value="${escape(value)}"${extra ? ` ${extra}` : ''}>${escape(label)}</button>`;
}
export function studyPoolAction(extraPractice) {
  return extraPractice ? action('Back to assignment practice','study-assignments','outline')
    : action('Extra practice','study-extra','outline');
}
export const address = n => `0x${n.toString(16).toUpperCase().padStart(2, '0')}`;
export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
const paths = {
  today: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>',
  chapters: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  review: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  mock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/>',
  history: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="M20 6 9 17l-5-5"/>', flag: '<path d="M5 21V4h11l-1.5 4L16 12H5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
};
export const icon = (name, size = 20, extra = '') => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra ? ` ${extra}` : ''}>${paths[name]}</svg>`;
export const mark = (size = 28) => `<svg width="${size}" height="${size}" viewBox="0 0 28 28" aria-hidden="true" class="mark"><rect x="2" y="2" width="11" height="11" rx="3" class="m1"/><rect x="15" y="2" width="11" height="11" rx="3" class="m2"/><rect x="2" y="15" width="11" height="11" rx="3" class="m3"/><rect x="15" y="15" width="11" height="11" rx="3" class="m4"/></svg>`;
export const bar = (c, cls = '') => `<span class="bar ${cls}" aria-hidden="true"><span class="bar-correct" style="width:${(c.correct / c.total * 100).toFixed(1)}%"></span><span class="bar-review" style="width:${(c.review / c.total * 100).toFixed(1)}%"></span></span>`;
export const summary = c => c.correct + c.review === 0 ? `Not started · ${plural(c.total, 'question')}` : [c.correct && `${c.correct} correct`, c.review && `${c.review} to review`, c.unseen && `${c.unseen} unseen`].filter(Boolean).join(' · ');
export function ring(c, size = 132) {
  if (size < 100) {
    const r = size / 2 - 5, circ = 2 * Math.PI * r, mid = size / 2, a = c.correct / c.total * circ, b = c.review / c.total * circ;
    return `<svg class="ring ring-small" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${mid}" cy="${mid}" r="${r}" class="ring-track"/>${c.correct ? `<circle cx="${mid}" cy="${mid}" r="${r}" class="ring-correct" stroke-dasharray="${a.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${mid} ${mid})"/>` : ''}${c.review ? `<circle cx="${mid}" cy="${mid}" r="${r}" class="ring-review" stroke-dasharray="${b.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-a).toFixed(1)}" transform="rotate(-90 ${mid} ${mid})"/>` : ''}</svg>`;
  }
  const r = size * .394, circ = 2 * Math.PI * r, mid = size / 2, a = c.correct / c.total * circ, b = c.review / c.total * circ;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Readiness ${c.readiness} percent: ${c.correct} correct, ${c.review} to review, ${c.unseen} unseen of ${c.total} questions">
    <circle cx="${mid}" cy="${mid}" r="${r.toFixed(1)}" class="ring-track"/>${c.correct ? `<circle cx="${mid}" cy="${mid}" r="${r.toFixed(1)}" class="ring-correct" stroke-dasharray="${a.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${mid} ${mid})"/>` : ''}
    ${c.review ? `<circle cx="${mid}" cy="${mid}" r="${r.toFixed(1)}" class="ring-review" stroke-dasharray="${b.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-a).toFixed(1)}" transform="rotate(-90 ${mid} ${mid})"/>` : ''}
    <text x="${mid}" y="${mid + 2}" text-anchor="middle" class="ring-value">${c.readiness}%</text><text x="${mid}" y="${mid + 22}" text-anchor="middle" class="ring-label">ready</text></svg>`;
}
export const legend = c => `<ul class="legend-list"><li><span class="swatch s-correct" aria-hidden="true"></span><span><strong>${c.correct}</strong> correct</span></li><li><span class="swatch s-review" aria-hidden="true"></span><span><strong>${c.review}</strong> to review</span></li><li><span class="swatch s-unseen" aria-hidden="true"></span><span><strong>${c.unseen}</strong> unseen</span></li></ul>`;
export const themeSwitch = theme => `<div class="theme-switch" role="group" aria-label="Appearance">${[['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button type="button" data-action="theme" data-value="${v}" aria-pressed="${theme === v}">${l}</button>`).join('')}</div>`;
