import React, { useRef, useState } from 'react';
import { accuracy, chooseCard, contextFor, difference, displayTranslation, normalize,
  pictureFor, repeatGap, russianAnswer } from './domain.js';
import { Icon } from './ui.jsx';

const sounds = Object.fromEntries(['correct', 'incorrect'].map(name => [name, new Audio(name + '.wav')]));

export function newRound(cards, settings) {
  const available = cards.filter(card => card.ru);
  return {
    available, direction: settings.direction || 'english', mixedStartsRussian: Math.random() < .5,
    length: Math.min(available.length, settings.count), used: new Set(), index: 0, misses: [],
  };
}

export function nextExercise(round, settings) {
  if (round.retries) return round.retries[round.index];
  if (round.index >= round.length) return undefined;
  const card = chooseCard(round.available, settings.recentWords || [], round.used);
  return {
    card,
    russian: round.direction === 'russian' ||
      (round.direction === 'mixed' && (round.index % 2 === 0) === round.mixedStartsRussian),
  };
}

export function markSeen(round, exercise, settings) {
  round.used.add(exercise.card.key);
  return { ...settings, recentWords: [...(settings.recentWords || []), normalize(exercise.card.en)].slice(-repeatGap) };
}

function Illustration({ card }) {
  const [failed, setFailed] = useState(false);
  const file = pictureFor(card);
  return <div className="illustration">
    {file && !failed ? <img src={file} alt="" onError={() => setFailed(true)} /> : <Icon name="image" />}
  </div>;
}

function Mistake({ miss }) {
  const actual = Array.from(miss.normalizeAnswer(miss.typed));
  const closest = miss.answers.map(text => difference(actual, Array.from(miss.normalizeAnswer(text))))
    .reduce((best, item) => item.size < best.size ? item : best);
  return <article>
    <strong>{miss.prompt}</strong>
    <p>{miss.typed ? 'Твой ответ · ' + miss.typed : 'Ответ пропущен'}</p>
    <p>Подходит · {miss.answers.join(', ')}</p>
    {miss.typed && <p>Где ошибка · {closest.prefix}<mark>{closest.changed || 'пропуск'}</mark>
      {closest.suffix}{closest.replacement ? ' → ' + closest.replacement : ''}</p>}
  </article>;
}

export function Practice({ round, exercise, record, advance, retry, back }) {
  const [typed, setTyped] = useState('');
  const [phase, setPhase] = useState('question');
  const locked = useRef(false);
  const input = useRef(null);
  if (!exercise) {
    const correct = round.length - round.misses.length;
    return <section id="content" className="practice" data-navigation="forward">
      <h2>Занятие завершено</h2>
      <p>Точность · {accuracy(correct, round.length)} ({correct} из {round.length})</p>
      {!!round.misses.length && <>
        <details className="mistake-report">
          <summary>Ошибки ({round.misses.length})</summary>
          {round.misses.map((miss, i) => <Mistake key={i} miss={miss} />)}
        </details>
        <button onClick={retry}>Повторить ошибки</button>
      </>}
      <button onClick={back}>На главную</button>
    </section>;
  }
  const { card, russian } = exercise;
  const translation = displayTranslation(card);
  const prompt = russian ? card.en : translation;
  const cue = russian ? card.sense : contextFor(card);
  const answers = russian ? (card.custom ? [card.ru] :
    translation.replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1').split(', ').filter(Boolean)) : [card.en];
  if (!answers.length) answers.push(card.ru);
  const normalizeAnswer = russian ? russianAnswer : normalize;
  function answer(value) {
    if (locked.current) return;
    locked.current = true;
    const correct = value !== '' && answers.some(expected => normalizeAnswer(value) === normalizeAnswer(expected));
    record(correct, { exercise, prompt, typed: value, answers, normalizeAnswer });
    const result = correct ? 'correct' : 'incorrect';
    setPhase(result);
    for (const clip of Object.values(sounds)) clip.pause();
    sounds[result].currentTime = 0;
    sounds[result].play().catch(() => {});
    Catalog.answerHaptic();
    input.current?.blur();
  }
  function check() {
    if (typed.trim()) answer(typed.trim());
    else input.current?.focus();
  }
  return <section id="content" className="practice" data-phase={phase}>
    <small>{round.index + 1} из {round.length}</small>
    <progress max={round.length} value={round.index + 1} aria-label="Ход занятия" />
    <h2>{russian ? 'Как это по-русски?' : 'Как это по-английски?'}</h2>
    <div className="word-card">
      <Illustration card={card} />
      <strong>{prompt}</strong>
      <p className="feedback" aria-live="polite">
        {phase === 'correct' ? '✓ Верно! ' + answers.find(expected => normalizeAnswer(expected) === normalizeAnswer(typed)) :
          phase === 'incorrect' ? '✗ Правильный ответ: ' + answers.join(', ') : ''}
      </p>
    </div>
    {cue && <p className="practice-context">{cue}</p>}
    <label>{russian ? 'Ответ на русском' : 'Ответ на английском'}
      <input ref={input} value={typed} onChange={event => setTyped(event.target.value)} disabled={phase !== 'question'}
        placeholder="Напиши слово" autoCapitalize="none" spellCheck={false}
        onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) check(); }} />
    </label>
    {phase === 'question' ? <>
      <button onClick={check}>Проверить</button>
      <button className="quiet" onClick={() => answer('')}>Не помню</button>
    </> : <button onClick={advance}>Дальше</button>}
  </section>;
}
