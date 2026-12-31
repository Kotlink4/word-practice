import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { accents, accuracy, directions, exportCsv, readBackup, russianAnswer, themeNames } from './domain.js';
import { Dialog, Icon, SelectField } from './ui.jsx';
import { Dictionary, Library } from './words.jsx';
import { markSeen, newRound, nextExercise, Practice } from './practice.jsx';
import { UpdateHistory } from './update-history.jsx';
import { PracticeJournal } from './journal.jsx';
import { cardsInFolder, withFolders } from './folders.js';
import { FolderSelect } from './folders.jsx';

const storageKey = 'cards-v1';
const homeScreen = 'Главная';
const historyScreen = 'История обновлений';
const journalScreen = 'Журнал практики';

function loadProgress() {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (!Array.isArray(stored)) {
    const { pausedWords, ...settings } = stored.settings;
    return { cards: stored.cards, settings, folders: stored.folders ?? [], practiceLog: stored.practiceLog ?? [] };
  }
  return {
    cards: stored,
    folders: [],
    practiceLog: [],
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

function Home({ cards, folders, settings, changeSettings, navigate, start }) {
  const [dialog, setDialog] = useState(false);
  const active = folders.find(folder => folder.id === settings.folderId);
  const count = cardsInFolder(cards, active?.id).filter(card => card.ru).length;
  const hasCards = cards.some(card => card.ru);
  const attempts = cards.reduce((sum, card) => sum + card.tries, 0);
  const correct = cards.reduce((sum, card) => sum + card.hits, 0);
  const direction = settings.direction || 'english';
  return <>
    <section className="hero">
      <div className="illustration"><Icon name="layers" /></div>
      <h2>Практика</h2>
      {!count && <p>{active ? 'В этой папке нет карточек с переводом.' : 'Добавь первое слово для занятия'}</p>}
      {!!attempts && <p>Общая точность · {accuracy(correct, attempts)}</p>}
      {(hasCards || folders.length > 0) && <div className="practice-launch">
        <button onClick={start} disabled={!count}>
          <strong>Начать занятие</strong>
          <span>{directions[direction]} · Карточек: {Math.min(settings.count, count)}</span>
          {active && <span>{active.name}</span>}
        </button>
        <button onClick={() => setDialog(true)} aria-label="Настройки занятия" aria-haspopup="dialog">▾</button>
      </div>}
      {!hasCards && <button onClick={() => navigate('Словарь')}>Выбрать слова →</button>}
    </section>
    {[['Словарь', 'Найти слово или выражение', 'book'], ['Мой список', 'Значений в списке: ' + cards.length, 'bookmark'],
      [journalScreen, 'Занятия и ответы', 'layers']]
      .map(([name, description, symbol]) => <button key={name} className="menu-link" onClick={() => navigate(name)}>
        <Icon name={symbol} /><span><strong>{name}</strong><small>{description}</small></span><span>›</span>
      </button>)}
    {dialog && <LessonSettings settings={settings} direction={direction} folders={folders}
      activeFolder={active?.id} changeSettings={changeSettings} onClose={() => setDialog(false)} />}
  </>;
}

function LessonSettings({ settings, direction, folders, activeFolder, changeSettings, onClose }) {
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
      <FolderSelect label="Слова для практики" folders={folders} value={activeFolder}
        onChange={folderId => changeSettings({ folderId })} />
      <label>Карточек за занятие
        <input ref={amount} type="number" min="1" step="1" inputMode="numeric"
          defaultValue={settings.count} onBlur={commitCount}
          onKeyDown={event => { if (event.key === 'Enter') { commitCount(); close(); } }} />
      </label>
      <button onClick={() => { commitCount(); close(); }}>Закрыть</button>
    </>}
  </Dialog>;
}

function Settings({ progress, changeSettings, openHistory }) {
  const version = Catalog.appVersion();
  return <>
    <SelectField name="Тема приложения" options={themeNames} value={progress.settings.theme} onChange={theme => changeSettings({ theme })} />
    <SelectField name="Цвет акцента" options={accents} value={progress.settings.accent || 'green'} onChange={accent => changeSettings({ accent })} />
    <h2>Перенос прогресса</h2>
    <p>Резервная копия сохраняет список, папки, журнал занятий, статистику и настройки.</p>
    <button onClick={() => Catalog.exportFile('json', JSON.stringify({ app: 'WordPractice', version: 1, ...progress }))}>
      Сохранить копию JSON
    </button>
    <button onClick={() => Catalog.importFile()}>Восстановить из файла</button>
    <h2>Список слов и журнал</h2>
    <button onClick={() => exportCsv(progress.cards, progress.practiceLog, progress.folders)}>Выгрузить CSV</button>
    <h2>Обновления</h2>
    <button className="version-link" onClick={openHistory}>
      {version ? 'Версия ' + version + ' · История обновлений' : historyScreen}
    </button>
    <button onClick={() => Catalog.checkUpdates()}>Проверить обновления</button>
  </>;
}

function App() {
  const [progress, setProgress] = useState(loadProgress);
  const latest = useRef(progress);
  const [screen, setScreen] = useState(homeScreen);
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
  function saveFolder(name, folderId) {
    const current = latest.current;
    const id = folderId ?? Array.from(crypto.getRandomValues(new Uint32Array(4)),
      n => n.toString(16).padStart(8, '0')).join('');
    const folders = folderId ? current.folders.map(folder => folder.id === id ? { id, name } : folder) :
      [...current.folders, { id, name }];
    persist({ ...current, folders });
    return id;
  }
  function deleteFolder(id) {
    const current = latest.current;
    const cards = current.cards.map(card => card.folderIds?.includes(id) ?
      withFolders(card, card.folderIds.filter(folderId => folderId !== id)) : card);
    const folders = current.folders.filter(folder => folder.id !== id);
    const settings = { ...current.settings, folderId: current.settings.folderId === id ? '' : current.settings.folderId };
    persist({ ...current, cards, folders, settings });
  }
  function navigate(name) {
    history.pushState({ screen: name }, '');
    setScreen(name);
    window.scrollTo(0, 0);
  }
  useLayoutEffect(() => applyTheme(progress.settings), [progress.settings.theme, progress.settings.accent]);
  useEffect(() => {
    const back = event => {
      setDialog(null);
      setSession(null);
      setScreen(event.state?.screen ?? homeScreen);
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
  function savePractice(next) {
    try { persist(next); return true; }
    catch {
      setDialog({ title: 'Не удалось сохранить занятие. Проверьте свободное место.' });
      return false;
    }
  }
  function showExercise(round, step, opening) {
    const current = latest.current;
    const exercise = nextExercise(round, current.settings);
    if (exercise) {
      const trackedRound = { ...round, used: new Set(round.used) };
      const settings = markSeen(trackedRound, exercise, current.settings);
      const practiceLog = opening ? [...current.practiceLog, opening] : current.practiceLog;
      if (!savePractice({ ...current, settings, practiceLog })) return false;
      round = trackedRound;
    }
    setSession({ round, exercise, step });
    return true;
  }
  function beginRound(round, step) {
    if (!round.length) return false;
    const id = Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8, '0')).join('');
    const opening = {
      id, startedAt: new Date().toISOString(), endedAt: null, direction: round.direction,
      retry: !!round.retries, planned: round.length, attempts: [],
    };
    return showExercise({ ...round, journalId: id }, step, opening);
  }
  function start() {
    const current = latest.current;
    const folderId = current.folders.find(folder => folder.id === current.settings.folderId)?.id;
    const round = newRound(cardsInFolder(current.cards, folderId), current.settings);
    if (beginRound({ ...round, folderId }, 0)) navigate('Практика');
  }
  function record(correct, miss) {
    const { round, exercise } = session;
    const current = latest.current;
    const cards = round.retries ? current.cards : current.cards.map(card => card.key === exercise.card.key ?
      { ...card, hits: card.hits + Number(correct), tries: card.tries + 1 } : card);
    const entry = {
      at: new Date().toISOString(), word: exercise.card.en, prompt: miss.prompt, cue: miss.cue,
      answerLanguage: exercise.russian ? 'russian' : 'english', typed: miss.typed,
      expected: miss.answers, outcome: correct ? 'correct' : miss.typed ? 'incorrect' : 'skipped',
    };
    const practiceLog = current.practiceLog.map(item => item.id === round.journalId ? {
      ...item, attempts: [...item.attempts, entry], endedAt: round.index + 1 === round.length ? entry.at : null,
    } : item);
    if (!savePractice({ ...current, cards, practiceLog })) return false;
    round.available = cardsInFolder(cards, round.folderId).filter(card => card.ru);
    if (!correct) round.misses.push(miss);
    return true;
  }
  function acceptVariant(text) {
    const { round, exercise } = session;
    const current = latest.current;
    const journal = current.practiceLog.find(item => item.id === round.journalId);
    if (journal?.attempts[round.index]?.outcome !== 'incorrect') return false;
    const cards = current.cards.map(card => {
      if (card.key !== exercise.card.key) return card;
      const variants = card.russianVariants ?? [];
      return {
        ...card, hits: card.hits + Number(!round.retries),
        russianVariants: variants.some(item => russianAnswer(item) === russianAnswer(text)) ? variants : [...variants, text],
      };
    });
    const practiceLog = current.practiceLog.map(item => item.id === round.journalId ? {
      ...item, attempts: item.attempts.map((entry, i) => i === round.index ?
        { ...entry, expected: [...entry.expected, text], outcome: 'accepted' } : entry),
    } : item);
    if (!savePractice({ ...current, cards, practiceLog })) return false;
    round.available = cardsInFolder(cards, round.folderId).filter(card => card.ru);
    round.misses.pop();
    return true;
  }
  const home = screen === homeScreen;
  const back = () => history.back();
  const backLabel = screen === historyScreen ? 'Назад в настройки' : 'Главное меню';
  return <>
    <header>
      <h1 id="title">{home ? 'Словарь EN' : screen}</h1>
      <button id="head-action" className="icon-button" aria-label={home ? 'Настройки' : backLabel}
        onClick={home ? () => navigate('Настройки') : back}>
        <Icon name={home ? 'settings' : 'back'} />
      </button>
    </header>
    {screen === 'Практика' && session ? <Practice key={session.step} {...session} record={record} acceptVariant={acceptVariant} back={back}
      advance={() => showExercise({ ...session.round, index: session.round.index + 1 }, session.step + 1)}
      retry={() => {
        const retries = session.round.misses.map(miss => miss.exercise);
        beginRound({ ...session.round, retries, length: retries.length, index: 0, misses: [] }, session.step + 1);
      }} /> :
      <section key={screen} id="content" data-navigation={home ? 'back' : 'forward'}>
        {home && <Home {...progress} changeSettings={changeSettings} navigate={navigate} start={start} />}
        {screen === 'Словарь' && <Dictionary cards={progress.cards} folders={progress.folders} changeCards={changeCards} />}
        {screen === 'Мой список' && <Library cards={progress.cards} folders={progress.folders} changeCards={changeCards}
          saveFolder={saveFolder} deleteFolder={deleteFolder} />}
        {screen === 'Настройки' && <Settings progress={progress} changeSettings={changeSettings} openHistory={() => navigate(historyScreen)} />}
        {screen === historyScreen && <UpdateHistory />}
        {screen === journalScreen && <PracticeJournal sessions={progress.practiceLog} />}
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
            Текущий список, папки, статистика и настройки будут заменены.</p>
          {dialog.restore.practiceLog && <p>Журнал будет заменён. Занятий в копии: {dialog.restore.practiceLog.length}.</p>}
          <button onClick={close}>Отмена</button>
          <button onClick={() => {
            try {
              persist({ practiceLog: latest.current.practiceLog, ...dialog.restore });
              setDialog({ title: 'Копия восстановлена' });
            } catch {
              setDialog({ title: 'Не хватает места для восстановления копии' });
            }
          }}>Восстановить</button>
        </> : <button onClick={close}>Закрыть</button>}
      </>}
    </Dialog>}
  </>;
}

createRoot(document.querySelector('main')).render(<App />);
