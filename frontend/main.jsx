import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { accents, accuracy, directions, exportCsv, readBackup, themeNames } from './domain.js';
import { Dialog, Icon, SelectField } from './ui.jsx';
import { Dictionary, Library } from './words.jsx';
import { markSeen, newRound, nextExercise, Practice } from './practice.jsx';

const storageKey = 'cards-v1';
const notes = {
  '0.19': [
    'После проверки правильный ответ показывается прямо на карточке под рисунком и словом.',
  ],
  '0.18': [
    'Интерфейс перенесён на React.',
    'Количество карточек меняется в меню кнопки «Начать занятие».',
  ],
};

function loadProgress() {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (!Array.isArray(stored)) {
    const { pausedWords, ...settings } = stored.settings;
    return { cards: stored.cards, settings };
  }
  return {
    cards: stored,
    settings: { theme: 'system', count: Math.max(1, Number(localStorage.getItem('count')) || 10) },
  };
}

function applyTheme({ theme, accent }) {
  const black = theme === 'black';
  const dark = black || theme === 'dark' || (theme === 'system' && Catalog.systemDark());
  const root = document.documentElement;
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.themeStyle = black ? 'black' : 'standard';
  root.dataset.accent = accent || 'green';
  Catalog.setBarTheme(dark, getComputedStyle(root).getPropertyValue('--page-background').trim());
}

function Home({ cards, settings, changeSettings, navigate, start }) {
  const [dialog, setDialog] = useState(false);
  const count = cards.filter(card => card.ru).length;
  const attempts = cards.reduce((sum, card) => sum + card.tries, 0);
  const correct = cards.reduce((sum, card) => sum + card.hits, 0);
  const direction = settings.direction || 'english';
  return <>
    <section className="hero">
      <div className="illustration"><Icon name="layers" /></div>
      <h2>Практика</h2>
      {!count && <p>Добавь первое слово для занятия</p>}
      {!!attempts && <p>Общая точность · {accuracy(correct, attempts)}</p>}
      {count ? <div className="practice-launch">
        <button onClick={start}>
          <strong>Начать занятие</strong>
          <span>{directions[direction]} · Карточек: {Math.min(settings.count, count)}</span>
        </button>
        <button onClick={() => setDialog(true)} aria-label="Настройки занятия" aria-haspopup="dialog">▾</button>
      </div> : <button onClick={() => navigate('Словарь')}>Выбрать слова →</button>}
    </section>
    {[['Словарь', 'Найти слово или выражение', 'book'], ['Мой список', 'Значений в списке: ' + cards.length, 'bookmark']]
      .map(([name, description, symbol]) => <button key={name} className="menu-link" onClick={() => navigate(name)}>
        <Icon name={symbol} /><span><strong>{name}</strong><small>{description}</small></span><span>›</span>
      </button>)}
    {dialog && <LessonSettings settings={settings} direction={direction} changeSettings={changeSettings} onClose={() => setDialog(false)} />}
  </>;
}

function LessonSettings({ settings, direction, changeSettings, onClose }) {
  const amount = useRef(null);
  function commitCount() {
    const count = amount.current.valueAsNumber;
    if (Number.isSafeInteger(count) && count >= 1) changeSettings({ count });
    else amount.current.value = settings.count;
  }
  return <Dialog title="Настройки занятия" onClose={onClose}>
    {close => <>
      <h3>Режим практики</h3>
      <div className="practice-modes">
        {Object.entries(directions).map(([id, name]) => <button key={id}
          aria-pressed={id === direction} autoFocus={id === direction}
          onClick={() => changeSettings({ direction: id })}>{name}</button>)}
      </div>
      <label>Карточек за занятие
        <input ref={amount} type="number" min="1" step="1" inputMode="numeric"
          defaultValue={settings.count} onBlur={commitCount}
          onKeyDown={event => { if (event.key === 'Enter') { commitCount(); close(); } }} />
      </label>
      <button onClick={() => { commitCount(); close(); }}>Закрыть</button>
    </>}
  </Dialog>;
}

function Settings({ progress, changeSettings, showDialog }) {
  const { cards, settings } = progress;
  const version = Catalog.appVersion();
  return <>
    <SelectField name="Тема приложения" options={themeNames} value={settings.theme} onChange={theme => changeSettings({ theme })} />
    <SelectField name="Цвет акцента" options={accents} value={settings.accent || 'green'} onChange={accent => changeSettings({ accent })} />
    <h2>Перенос прогресса</h2>
    <p>Резервная копия сохраняет список, результаты и настройки.</p>
    <button onClick={() => Catalog.exportFile('json', JSON.stringify({ app: 'WordPractice', version: 1, settings, cards }))}>
      Сохранить копию JSON
    </button>
    <button onClick={() => Catalog.importFile()}>Восстановить из файла</button>
    <h2>Таблица слов</h2>
    <button onClick={() => exportCsv(cards)}>Выгрузить CSV</button>
    <h2>Обновления</h2>
    {version && <button className="version-link" onClick={() => showDialog({ title: 'Что нового в версии ' + version, entries: notes[version] })}>
      Версия {version} · Что нового
    </button>}
    <button onClick={() => Catalog.checkUpdates()}>Проверить обновления</button>
  </>;
}

function App() {
  const [progress, setProgress] = useState(loadProgress);
  const latest = useRef(progress);
  const [screen, setScreen] = useState('Главная');
  const [dialog, setDialog] = useState(null);
  const [session, setSession] = useState(null);
  function persist(next) {
    localStorage.setItem(storageKey, JSON.stringify(next));
    latest.current = next;
    setProgress(next);
  }
  function changeSettings(patch) {
    const current = latest.current;
    const changed = Object.entries(patch).some(([field, value]) => current.settings[field] !== value);
    if (changed) persist({ ...current, settings: { ...current.settings, ...patch } });
  }
  function changeCards(cards) { persist({ ...latest.current, cards }); }
  function navigate(name) {
    if (screen === 'Главная') history.pushState({ detail: true }, '');
    setScreen(name);
    window.scrollTo(0, 0);
  }
  useLayoutEffect(() => applyTheme(progress.settings), [progress.settings.theme, progress.settings.accent]);
  useEffect(() => {
    const back = () => {
      setDialog(null);
      setSession(null);
      setScreen('Главная');
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', back);
    window.showResults = () => {};
    window.transferMessage = title => setDialog({ title });
    window.previewBackup = payload => {
      try { setDialog({ title: 'Восстановить копию?', restore: readBackup(payload) }); }
      catch { setDialog({ title: 'Файл повреждён или версия копии не поддерживается' }); }
    };
    return () => window.removeEventListener('popstate', back);
  }, []);
  function showExercise(round, step) {
    const current = latest.current;
    const exercise = nextExercise(round, current.settings);
    if (exercise) persist({ ...current, settings: markSeen(round, exercise, current.settings) });
    setSession({ round, exercise, step });
  }
  function start() {
    const current = latest.current;
    showExercise(newRound(current.cards, current.settings), 0);
    navigate('Практика');
  }
  function record(correct, miss) {
    const { round, exercise } = session;
    // Keep the live round pool in sync with persisted scores for weighted selection.
    if (!round.retries) {
      const current = latest.current;
      const cards = current.cards.map(card => card.key === exercise.card.key ?
        { ...card, hits: card.hits + Number(correct), tries: card.tries + 1 } : card);
      changeCards(cards);
      round.available = cards.filter(card => card.ru);
    }
    if (!correct) round.misses.push(miss);
  }
  const home = screen === 'Главная';
  const back = () => history.back();
  return <>
    <header>
      <h1 id="title">{home ? 'Словарь EN' : screen}</h1>
      <button id="head-action" className="icon-button" aria-label={home ? 'Настройки' : 'Главное меню'}
        onClick={home ? () => navigate('Настройки') : back}>
        <Icon name={home ? 'settings' : 'back'} />
      </button>
    </header>
    {screen === 'Практика' && session ? <Practice key={session.step} {...session} record={record} back={back}
      advance={() => showExercise({ ...session.round, index: session.round.index + 1 }, session.step + 1)}
      retry={() => {
        const retries = session.round.misses.map(miss => miss.exercise);
        showExercise({ ...session.round, retries, length: retries.length, index: 0, misses: [] }, session.step + 1);
      }} /> :
      <section key={screen} id="content" data-navigation={home ? 'back' : 'forward'}>
        {home && <Home {...progress} changeSettings={changeSettings} navigate={navigate} start={start} />}
        {screen === 'Словарь' && <Dictionary cards={progress.cards} changeCards={changeCards} />}
        {screen === 'Мой список' && <Library cards={progress.cards} changeCards={changeCards} />}
        {screen === 'Настройки' && <Settings progress={progress} changeSettings={changeSettings} showDialog={setDialog} />}
      </section>}
    {screen === 'Настройки' && <footer>
      Словарь WikDict · Karl Bartel<br />Wiktionary contributors · DBnary<br />
      WikDict · www.wikdict.com/page/download<br />
      CC BY-SA 4.0 · creativecommons.org/licenses/by-sa/4.0/<br />
      Nunito · SIL Open Font License 1.1<br />Иконки Lucide · ISC / MIT<br />
      Mulberry Symbols · Steve Lee · CC BY-SA 4.0 · mulberrysymbols.org
    </footer>}
    {dialog && <Dialog key={dialog.title} title={dialog.title} onClose={() => setDialog(null)}>
      {close => <>
        {dialog.restore ? <>
          <p>Сейчас значений: {progress.cards.length}. В копии: {dialog.restore.cards.length}.
            Текущий список, статистика и настройки будут заменены.</p>
          <button onClick={close}>Отмена</button>
          <button onClick={() => {
            try {
              persist(dialog.restore);
              setDialog({ title: 'Копия восстановлена' });
            } catch {
              setDialog({ title: 'Не хватает места для восстановления копии' });
            }
          }}>Восстановить</button>
        </> : <>
          {dialog.entries && <ul>{dialog.entries.map(entry => <li key={entry}>{entry}</li>)}</ul>}
          <button onClick={close}>Закрыть</button>
        </>}
      </>}
    </Dialog>}
  </>;
}

createRoot(document.querySelector('main')).render(<App />);
