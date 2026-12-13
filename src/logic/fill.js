// Fill-in-the-blank grading: trim, collapse spaces, ignore a trailing period and wrapping quotes,
// treat "x and y" like "x, y" for two-blank answers, and ignore case unless the question says case matters.
export function normalizeFill(text, caseSensitive = false) {
  let value = String(text ?? '').replace(/\s+/g, ' ').trim();
  const quoted = value.match(/^(['"])(.*)\1$/);
  if (quoted) value = quoted[2].trim();
  value = value.replace(/\.+$/, '').trim();
  value = value.replace(/\s*,\s*/g, ', ').replace(/\s+and\s+/gi, ', ');
  return caseSensitive ? value : value.toLowerCase();
}

export function gradeFill(question, text) {
  const typed = normalizeFill(text, question.caseSensitive);
  if (!typed) return null;
  return question.accept.some(answer => normalizeFill(answer, question.caseSensitive) === typed);
}

// "Missed questions" mode: wrong at least once and not answered correctly twice in a row since the last miss.
export function stillMissed(attempts = []) {
  const lastMiss = attempts.findLastIndex(a => !a.correct);
  return lastMiss >= 0 && attempts.length - 1 - lastMiss < 2;
}
