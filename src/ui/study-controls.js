import { currentItem } from '../logic/session.js';

export function bindStudyControls({
  root, banner, dialog, bank, onAction, pick, step, setWhy,
  getScreen, getSession, isExplanationOpen,
}) {
  function dispatchClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action, value } = button.dataset;
    onAction(action, value, button);
  }

  root.addEventListener('click', dispatchClick);
  banner.addEventListener('click', dispatchClick);

  document.addEventListener('keydown', event => {
    // Enter in the fill-in box checks (practice) or saves (mock) the typed answer.
    if (event.key === 'Enter' && !dialog.open && event.target?.id === 'fill-answer' && getScreen() === 'quiz') {
      event.preventDefault();
      step('next');
      return;
    }
    if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.repeat || event.target.closest('input,select,textarea,[contenteditable]')) return;

    const screen = getScreen();
    if (screen === 'flashcards' && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      onAction('flash-move', event.key === 'ArrowLeft' ? '-1' : '1');
      return;
    }
    if (screen === 'chapter' && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      const current = event.target.closest('[data-nav]');
      if (!current) return;
      const items = [...root.querySelectorAll('[data-nav]')];
      const next = items[items.indexOf(current) + (event.key === 'ArrowDown' ? 1 : -1)];
      if (next) {
        event.preventDefault();
        next.focus();
      }
    }
    if (screen !== 'quiz') return;

    const session = getSession();
    const item = currentItem(session);
    const key = event.key.toLowerCase();
    const type = bank.get(item.id).type, keys = type === 'true-false' ? 'tf' : 'abcd';
    // Fill-in answers are typed; letter and number keys must never select its internal choices.
    const position = type === 'fill' ? -1 : /^[1-4]$/.test(key) ? Number(key) - 1 : keys.indexOf(key);
    if (position >= 0 && position < item.order.length) {
      event.preventDefault();
      pick(item.order[position]);
    } else if (key === 'enter' && !event.target.closest('button,summary,a')) {
      event.preventDefault();
      step('next');
    } else if (key === 's' && !item.checked && !session.followUp) {
      event.preventDefault();
      step('skip');
    } else if (key === 'p' && session.index > 0 && !session.followUp) {
      event.preventDefault();
      step('previous');
    } else if (key === 'r' && !session.followUp) {
      event.preventDefault();
      root.querySelector('[data-action="flag"]')?.click();
    } else if (key === 'w' && root.querySelector('.feedback')) {
      event.preventDefault();
      setWhy(!isExplanationOpen(), true);
    }
  });
}
