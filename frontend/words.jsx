import React, { Fragment, useEffect, useState } from 'react';
import { groups, displayTranslation, contextFor, russianAnswer } from './domain.js';
import { Dialog, Icon } from './ui.jsx';

let searchId = 0;

export function Dictionary({ cards, changeCards }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  useEffect(() => {
    const id = ++searchId;
    window.showResults = (resultId, rows, failed) => {
      if (resultId !== id) return;
      const byKey = new Map(rows.map(([en, translations, sense]) => {
        const ru = translations.split(' | ').join(', ');
        const key = JSON.stringify([en, ru, sense]);
        return [key, { key, en, ru, sense, hits: 0, tries: 0 }];
      }));
      setResults({ failed, items: [...byKey.values()] });
    };
    const timer = setTimeout(() => Catalog.search(query.trim().toLowerCase(), id), 220);
    return () => {
      clearTimeout(timer);
      window.showResults = () => {};
    };
  }, [query]);
  return <>
    <input type="search" value={query} placeholder="Слово или выражение"
      aria-label="Поиск на русском или английском"
      onChange={event => {
        if (event.target.value === query) return;
        setResults(null);
        setQuery(event.target.value);
      }} />
    <div id="results">
      {!results ? 'Поиск…' : results.failed ? 'Не удалось открыть словарь.' :
        !results.items.length ? 'Совпадений нет.' :
          <WordGroups items={results.items} cards={cards} changeCards={changeCards} />}
    </div>
  </>;
}

export function Library({ cards, changeCards }) {
  const [editing, setEditing] = useState(null);
  const [variantsFor, setVariantsFor] = useState(null);
  function saveWord(en, ru, original) {
    const key = JSON.stringify([en, ru, 'custom']);
    if (key === original?.key) return;
    const next = cards.filter(card => card.key !== original?.key);
    if (!next.some(card => card.key === key)) {
      next.push({ key, en, ru, sense: '', custom: true, hits: original?.hits ?? 0, tries: original?.tries ?? 0 });
    }
    changeCards(next);
  }
  return <>
    <button onClick={() => setEditing({})}>Добавить своё слово</button>
    <p>Слов и выражений: {groups(cards).size} · Значений: {cards.length}</p>
    <WordGroups items={cards} cards={cards} changeCards={changeCards} edit={setEditing} editVariants={setVariantsFor} />
    {editing && <EditWord original={editing.key ? editing : null} onClose={() => setEditing(null)} saveWord={saveWord} />}
    {variantsFor && <EditVariants card={variantsFor} onClose={() => setVariantsFor(null)} onSave={russianVariants =>
      changeCards(cards.map(card => card.key === variantsFor.key ? { ...card, russianVariants } : card))} />}
  </>;
}

function EditVariants({ card, onClose, onSave }) {
  const [lines, setLines] = useState((card.russianVariants ?? []).join('\n'));
  return <Dialog title={'Русские варианты · ' + card.en} onClose={onClose}>
    {close => <>
      <p>{displayTranslation(card)}</p>
      <label>Допустимые ответы для этого значения, по одному на строку
        <textarea value={lines} rows={4} onChange={event => setLines(event.target.value)} />
      </label>
      <button onClick={close}>Отмена</button>
      <button onClick={() => {
        const unique = new Map();
        for (const text of lines.split('\n').map(line => line.trim())) {
          const key = russianAnswer(text);
          if (key && !unique.has(key)) unique.set(key, text);
        }
        onSave([...unique.values()]);
        close();
      }}>Сохранить</button>
    </>}
  </Dialog>;
}

function EditWord({ original, onClose, saveWord }) {
  const [english, setEnglish] = useState(original?.en ?? '');
  const [russian, setRussian] = useState(original?.ru ?? '');
  return <Dialog title={original ? 'Добавить перевод' : 'Своё слово'} onClose={onClose}>
    {close => <>
      <label>Английское слово или выражение
        <input value={english} disabled={!!original} onChange={event => setEnglish(event.target.value)} />
      </label>
      <label>Перевод (можно позже)
        <input value={russian} onChange={event => setRussian(event.target.value)} />
      </label>
      <button onClick={close}>Отмена</button>
      <button onClick={() => {
        const en = english.trim(), ru = russian.trim();
        if (!en || (original && !ru)) return;
        saveWord(en, ru, original);
        close();
      }}>Сохранить</button>
    </>}
  </Dialog>;
}

function WordGroups({ items, cards, changeCards, edit, editVariants }) {
  const [pending, setPending] = useState(null);
  const selected = new Map(cards.map(card => [card.key, card]));
  function add(meanings) {
    changeCards([...cards, ...meanings.filter(card => !selected.has(card.key))]);
  }
  function remove(meanings) {
    const keys = new Set(meanings.map(card => card.key));
    changeCards(cards.filter(card => !keys.has(card.key)));
  }
  function requestRemoval(meanings, message) {
    if (edit || meanings.some(card => selected.get(card.key)?.tries > 0)) setPending({ meanings, message });
    else remove(meanings);
  }
  return <>
    {[...groups(items)].map(([en, meanings]) => {
      const complete = meanings.every(card => selected.has(card.key));
      const removing = edit || complete;
      const translations = new Map();
      for (const card of meanings) {
        const text = displayTranslation(card);
        if (!translations.has(text)) translations.set(text, []);
        translations.get(text).push(card);
      }
      return <article className="word-group" key={en}>
        <details>
          <summary><strong>{en}</strong><span>{meanings.length}</span></summary>
          {[...translations].map(([translation, variants]) => <Fragment key={translation}>
            {variants.length > 1 && <p className="shared-translation">{translation}</p>}
            {variants.map(card => {
              const exists = selected.has(card.key);
              const cue = contextFor(card);
              return <div className="meaning" key={card.key}>
                {variants.length === 1 && <p>{translation || 'Перевод пока не добавлен'}</p>}
                {(cue || variants.length > 1) && <p className="meaning-context">{cue || card.sense || 'Без уточнения'}</p>}
                {edit && !card.ru && <button onClick={() => edit(card)}>Добавить перевод</button>}
                {editVariants && !!card.ru && <button onClick={() => editVariants(card)}>Русские варианты</button>}
                {edit && <small>Верно: {card.hits} из {card.tries}</small>}
                <button className="meaning-action" aria-label={(exists ? 'Удалить' : 'Добавить') + ' значение «' + card.ru + '»'}
                  onClick={() => exists ? requestRemoval([card], 'Удалить значение «' + card.ru + '» и его статистику?') : add([card])}>
                  <Icon name={exists ? 'minus' : 'plus'} />
                </button>
              </div>;
            })}
          </Fragment>)}
        </details>
        <button className="group-action" aria-label={(removing ? 'Удалить' : 'Добавить') + ' все значения «' + en + '»'}
          onClick={() => removing ? requestRemoval(meanings, 'Удалить «' + en + '» со всеми выбранными значениями и их статистикой?') : add(meanings)}>
          <Icon name={edit ? 'x' : complete ? 'minus' : 'plus'} />
        </button>
      </article>;
    })}
    {pending && <Dialog title="Удалить из списка?" onClose={() => setPending(null)}>
      {close => <>
        <p>{pending.message}</p>
        <button onClick={close}>Отмена</button>
        <button onClick={() => { remove(pending.meanings); close(); }}>Удалить</button>
      </>}
    </Dialog>}
  </>;
}
