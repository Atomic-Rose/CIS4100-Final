import { currentItem } from '../logic/session.js';

export function bindStudyControls({
  root, banner, dialog, bank, onAction, pick, step, setWhy,
  getScreen, getSession, isExplanationOpen,
}) {
  let dragStart = null;
  let suppressClick = false;

  function dispatchClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action, value } = button.dataset;
    if (action === 'why' && suppressClick) {
      suppressClick = false;
      return;
    }
    onAction(action, value, button);
  }

  root.addEventListener('click', dispatchClick);
  banner.addEventListener('click', dispatchClick);

  // Drag up to open the explanation, down to close it.
  root.addEventListener('pointerdown', event => {
    if (event.target.closest?.('.sheet-handle')) dragStart = event.clientY;
  });
  root.addEventListener('pointerup', event => {
    if (dragStart === null) return;
    const distance = event.clientY - dragStart;
    dragStart = null;
    if (Math.abs(distance) <= 12) return;
    suppressClick = true;
    setWhy(distance < 0);
    setTimeout(() => { suppressClick = false; }, 400);
  });

  document.addEventListener('keydown', event => {
    if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.repeat || event.target.closest('input,select,textarea,[contenteditable]')) return;

    const screen = getScreen();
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
    const keys = bank.get(item.id).type === 'true-false' ? 'tf' : 'abcd';
    const position = /^[1-4]$/.test(key) ? Number(key) - 1 : keys.indexOf(key);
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
    } else if (key === 'w' && root.querySelector('.sheet')) {
      event.preventDefault();
      setWhy(!isExplanationOpen());
    }
  });
}
