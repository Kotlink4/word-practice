function validDate(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

export function readPracticeLog(log = []) {
  if (!Array.isArray(log)) throw Error('Invalid practice log');
  const ids = new Set();
  return log.map(session => {
    if (!session || typeof session.id !== 'string' || !session.id || ids.has(session.id) ||
        !validDate(session.startedAt) || (session.endedAt !== null && !validDate(session.endedAt)) ||
        !['english', 'russian', 'mixed'].includes(session.direction) ||
        typeof session.retry !== 'boolean' || !Number.isSafeInteger(session.planned) || session.planned < 1 ||
        !Array.isArray(session.attempts) || session.attempts.length > session.planned ||
        (session.endedAt !== null) !== (session.attempts.length === session.planned)) {
      throw Error('Invalid practice session');
    }
    ids.add(session.id);
    const attempts = session.attempts.map(entry => {
      if (!entry || !validDate(entry.at) || !['english', 'russian'].includes(entry.answerLanguage) ||
          ![entry.word, entry.prompt, entry.cue, entry.typed].every(field => typeof field === 'string') ||
          !Array.isArray(entry.expected) || !entry.expected.length ||
          !entry.expected.every(field => typeof field === 'string') ||
          !['correct', 'accepted', 'incorrect', 'skipped'].includes(entry.outcome) ||
          (entry.outcome === 'skipped') !== (entry.typed === '')) throw Error('Invalid practice answer');
      const { at, answerLanguage, word, prompt, cue, typed, expected, outcome } = entry;
      return { at, answerLanguage, word, prompt, cue, typed, expected, outcome };
    });
    const { id, startedAt, endedAt, direction, retry, planned } = session;
    return { id, startedAt, endedAt, direction, retry, planned, attempts };
  });
}

export const outcomes = {
  correct: 'Верно',
  accepted: 'Засчитано вручную',
  incorrect: 'Ошибка',
  skipped: 'Пропуск',
};
