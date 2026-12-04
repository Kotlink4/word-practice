import React, { useState } from 'react';
import { directions } from './domain.js';
import { outcomes } from './practice-log.js';

const pageSize = 25;

export function PracticeJournal({ sessions }) {
  const [limit, setLimit] = useState(pageSize);
  if (!sessions.length) return <p>Здесь появятся новые занятия и ответы.</p>;
  return <>
    {sessions.slice(-limit).reverse().map(session => <article key={session.id}>
      <details>
        <summary>{new Date(session.startedAt).toLocaleString('ru-RU')} · {session.attempts.length} из {session.planned}</summary>
        <p>{directions[session.direction]}{session.retry && ' · Повтор ошибок'}</p>
        <p>{session.endedAt ? 'Завершено' : 'Не завершено'}</p>
        {session.attempts.length > 0 && <ol className="journal-answers">
          {session.attempts.map((entry, index) => <li key={index}>
            <p><b>{entry.prompt}</b> · {outcomes[entry.outcome]}</p>
            {entry.cue && <p>{entry.cue}</p>}
            <p>Ответ: {entry.typed || '—'}</p>
            <p>Допустимые ответы: {entry.expected.join('; ')}</p>
          </li>)}
        </ol>}
      </details>
    </article>)}
    {sessions.length > limit && <button onClick={() => setLimit(limit + pageSize)}>Показать ещё</button>}
  </>;
}
