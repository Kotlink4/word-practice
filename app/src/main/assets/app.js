'use strict';
const content = document.querySelector('#content');
const stored = JSON.parse(localStorage.getItem('cards-v1') || '[]');
let cards = Array.isArray(stored) ? stored : stored.cards;
let preferences = Array.isArray(stored)
  ? {theme:'system', count:Math.max(1, Number(localStorage.getItem('count')) || 10)}
  : stored.settings;
const accents = {green:'Зелёный', blue:'Синий', violet:'Фиолетовый', amber:'Янтарный', pink:'Розовый'};
const directions = {english:'С русского на английский', russian:'С английского на русский', mixed:'Смешанный'};
delete preferences.pausedWords;
function practiceCards() {
  return cards.filter(c => c.ru);
}
function applyTheme() {
  const dark = preferences.theme === 'dark' || preferences.theme === 'black' ||
    (preferences.theme === 'system' && Catalog.systemDark());
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.themeStyle = preferences.theme === 'black' ? 'black' : 'standard';
  document.documentElement.dataset.accent = preferences.accent || 'green';
  const background = getComputedStyle(document.documentElement).getPropertyValue('--page-background').trim();
  Catalog.setBarTheme(dark, background);
}
applyTheme();
let request = 0, timer, round = [], misses = [], index = 0, retry = false;
let roundDirection, mixedStartsRussian;
function el(tag, text, parent = content) {
  const item = document.createElement(tag);
  if (text !== undefined) item.textContent = text;
  parent.appendChild(item);
  return item;
}
function button(label, fn, parent) {
  const b = el('button', label, parent);
  b.onclick = fn;
  return b;
}
function save() { localStorage.setItem('cards-v1', JSON.stringify({cards, settings:preferences})); }
let screen;
function icon(name, parent) {
  const ns = 'http://www.w3.org/2000/svg';
  const shape = document.createElementNS(ns,'svg');
  shape.setAttribute('class','icon');
  shape.setAttribute('viewBox','0 0 24 24');
  shape.setAttribute('aria-hidden','true');
  const use = document.createElementNS(ns,'use');
  use.setAttribute('href','#icon-'+name);
  shape.appendChild(use);
  parent.appendChild(shape);
}
function tab(name) {
  ++request;
  clearTimeout(timer);
  if (screen === 'Главная' && name !== 'Главная') history.pushState({detail:true}, '');
  screen=name;
  content.replaceChildren();
  content.className = '';
  content.removeAttribute('data-phase');
  const home = name === 'Главная';
  content.dataset.navigation = home ? 'back' : 'forward';
  document.querySelector('#title').textContent = home ? 'Словарь EN' : name;
  const action = document.querySelector('#head-action');
  action.replaceChildren();
  icon(home ? 'settings' : 'back', action);
  action.setAttribute('aria-label', home ? 'Настройки' : 'Главное меню');
  action.onclick = home ? () => tab('Настройки') : () => history.back();
  document.querySelector('footer').hidden = name !== 'Настройки';
  if (home) mainMenu();
  if (name === 'Словарь') catalog();
  if (name === 'Мой список') library();
  if (name === 'Практика') startRound();
  if (name === 'Настройки') settings();
  window.scrollTo(0,0);
}
function mainMenu() {
  const available = practiceCards().length;
  const hero = el('section',undefined);
  hero.className='hero';
  const art = el('div',undefined,hero);
  art.className='illustration';
  icon('layers',art);
  el('h2','Практика',hero);
  el('p',available ? 'Карточек за занятие: ' + Math.min(preferences.count,available) : 'Добавь первое слово для занятия',hero);
  const attempts = cards.reduce((sum, card) => sum + card.tries, 0);
  if (attempts) {
    const correct = cards.reduce((sum, card) => sum + card.hits, 0);
    el('p', 'Общая точность · ' + accuracy(correct, attempts), hero);
  }
  if (available) practiceLaunch(hero);
  else button('Выбрать слова →', () => tab('Словарь'), hero);
  for(const [name,desc,symbol] of [['Словарь','Найти слово или выражение','book'],['Мой список','Значений в списке: '+cards.length,'bookmark']]) {
    const link=button('',()=>tab(name));
    link.className='menu-link';
    icon(symbol,link);
    const label=el('span',undefined,link);
    el('strong',name,label);
    el('small',desc,label);
    el('span','›',link);
  }
}
function practiceLaunch(hero) {
  const control = el('div', undefined, hero);
  control.className = 'practice-launch';
  const start = button('', () => tab('Практика'), control);
  el('strong', 'Начать занятие', start);
  const current = el('span', launchSummary(), start);
  const picker = button('▾', () => {
    const dialog = modal('Настройки занятия');
    el('h3', 'Режим практики', dialog);
    const choices = el('div', undefined, dialog);
    choices.className = 'practice-modes';
    const selected = preferences.direction || 'english';
    for (const [value, name] of Object.entries(directions)) {
      const option = button(name, () => {
        preferences.direction = value;
        save();
        for (const candidate of choices.querySelectorAll('button')) candidate.setAttribute('aria-pressed', String(candidate === option));
        current.textContent = launchSummary();
      }, choices);
      option.setAttribute('aria-pressed', String(value === selected));
      if (value === selected) option.autofocus = true;
    }
    const countLabel = el('label', 'Карточек за занятие', dialog);
    const amount = el('input', undefined, countLabel);
    amount.type = 'number'; amount.min = '1'; amount.step = '1'; amount.inputMode = 'numeric';
    amount.value = String(preferences.count);
    amount.setAttribute('aria-label', 'Количество карточек для практики');
    amount.onchange = () => {
      const count = Number(amount.value);
      if (Number.isSafeInteger(count) && count >= 1) {
        preferences.count = count;
        save();
        current.textContent = launchSummary();
      }
      amount.value = String(preferences.count);
    };
    button('Закрыть', () => dialog.close(), dialog);
    dialog.showModal();
  }, control);
  picker.setAttribute('aria-label', 'Выбрать режим практики');
  picker.setAttribute('aria-haspopup', 'dialog');
}
function launchSummary() {
  const available = practiceCards().length;
  return directions[preferences.direction || 'english'] + ' · ' + Math.min(preferences.count, available) + ' слов';
}
window.addEventListener('popstate',()=>tab('Главная'));
function catalog() {
  const input = el('input');
  input.type = 'search';
  input.placeholder = 'Слово или выражение';
  input.setAttribute('aria-label','Поиск на русском или английском');
  const results = el('div');
  results.id = 'results';
  const search = () => {
    const id = ++request;
    clearTimeout(timer);
    results.textContent = 'Поиск…';
    timer = setTimeout(() => Catalog.search(input.value.trim().toLowerCase(), id), 220);
  };
  input.oninput = search;
  search();
}
function groups(items) {
  const result = new Map();
  for (const item of items) {
    if (!result.has(item.en)) result.set(item.en, []);
    result.get(item.en).push(item);
  }
  return result;
}
function confirmRemoval(message, action) {
  const dialog = el('dialog', undefined, document.body);
  el('p', message, dialog);
  button('Отмена', () => dialog.close(), dialog);
  button('Удалить', () => { dialog.close(); action(); }, dialog);
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
}
function meaningAction(row, symbol, label, action) {
  const b = button('', action, row);
  b.className = 'meaning-action';
  b.setAttribute('aria-label', label);
  icon(symbol, b);
  return b;
}
function renderGroup(parent, en, meanings, personal, expanded = false) {
  const box = el('article', undefined, parent);
  box.className = 'word-group';
  const draw = (open) => {
    box.replaceChildren();
    const details = el('details', undefined, box);
    details.open = open;
    const summary = el('summary', undefined, details);
    el('strong', en, summary);
    el('span', String(meanings.length), summary);
    const selected = new Set(cards.map(c => c.key));
    function add(items) {
      cards.push(...items.filter(c => !selected.has(c.key)));
      save();
      draw(details.open);
    }
    function remove(items) {
      const keys = new Set(items.map(c => c.key));
      cards = cards.filter(c => !keys.has(c.key));
      save();
      if (personal) {
        content.replaceChildren();
        library(en);
      } else {
        draw(details.open);
      }
    }
    function removeFromDictionary(items) {
      const keys = new Set(items.map(item => item.key));
      if (cards.some(card => keys.has(card.key) && card.tries > 0)) {
        confirmRemoval('Удалить выбранные значения «' + en + '» и их статистику?', () => remove(items));
      } else {
        remove(items);
      }
    }
    const complete = meanings.every(c => selected.has(c.key));
    const label = personal || complete ? 'Удалить все значения' : 'Добавить все значения';
    const groupAction = button('', () => {
      if (personal) confirmRemoval('Удалить «' + en + '» со всеми выбранными значениями и их статистикой?', () => remove(meanings));
      else if (complete) removeFromDictionary(meanings);
      else add(meanings);
    }, box);
    groupAction.className = 'group-action';
    groupAction.setAttribute('aria-label', label + ' «' + en + '»');
    icon(personal ? 'x' : complete ? 'minus' : 'plus', groupAction);
    const displayedTranslations = new Map();
    for (const item of meanings) {
      const label = displayTranslation(item);
      if (!displayedTranslations.has(label)) displayedTranslations.set(label, []);
      displayedTranslations.get(label).push(item);
    }
    for (const [translation, items] of displayedTranslations) {
      if (items.length > 1) el('p', translation, details).className = 'shared-translation';
      for (const item of items) {
        const row = el('div', undefined, details);
        row.className = 'meaning';
        if (items.length === 1) el('p', translation || 'Перевод пока не добавлен', row);
        const cue = contextFor(item);
        if (cue || items.length > 1) {
          el('p', cue || item.sense || 'Без уточнения', row).className = 'meaning-context';
        }
        if (personal && !item.ru) button('Добавить перевод', () => customWord(item), row);
        if (personal) {
          el('small', 'Верно: ' + item.hits + ' из ' + item.tries, row);
          meaningAction(row, 'minus', 'Удалить значение «' + item.ru + '»', () => confirmRemoval('Удалить значение «' + item.ru + '» и его статистику?', () => remove([item])));
        } else {
          const exists = selected.has(item.key);
          const label = (exists ? 'Удалить' : 'Добавить') + ' значение «' + item.ru + '»';
          meaningAction(row, exists ? 'minus' : 'plus', label, () => {
            if (exists) removeFromDictionary([item]);
            else add([item]);
          });
        }
      }
    }
  };
  draw(expanded);
}
function showResults(id, rows, failed) {
  if (request !== id) return;
  const results = document.querySelector('#results');
  results.replaceChildren();
  if (failed || !rows.length) results.textContent = failed ? 'Не удалось открыть словарь.' : 'Совпадений нет.';
  const items = rows.map(([en, translations, sense]) => {
    const ru = translations.split(' | ').join(', ');
    return {key:JSON.stringify([en, ru, sense]), en, ru, sense, hits:0, tries:0};
  });
  for (const [en, meanings] of groups(items)) renderGroup(results, en, meanings, false);
}
function library(expanded) {
  button('Добавить своё слово', customWord);
  const byWord = groups(cards);
  el('p', 'Слов и выражений: ' + byWord.size + ' · Значений: ' + cards.length);
  for (const [en, meanings] of byWord) renderGroup(content, en, meanings, true, en === expanded);
}
const repeatGap = 10;
const usedInRound = new Set();

function chooseCard(available, recent, used) {
  // A word outside the last ten is always eligible. In a smaller pool,
  // fall back to the least recently seen word.
  const positions = new Map(recent.map((word, i) => [word, i]));
  let oldest = Infinity;
  let candidates = [];
  for (const card of available) {
    const position = positions.get(normalize(card.en)) ?? -1;
    if (position < oldest) { oldest = position; candidates = []; }
    if (position === oldest) candidates.push(card);
  }
  const unseen = candidates.filter(c => !used.has(c.key));
  let bestRank = Infinity, chosen;
  for (const card of unseen.length ? unseen : candidates) {
    const weight = 2 - (card.hits + 1) / (card.tries + 2);
    const rank = -Math.log(1 - Math.random()) / weight;
    if (rank < bestRank) { chosen = card; bestRank = rank; }
  }
  return chosen;
}
function startRound() {
  const available = practiceCards();
  round = new Array(Math.min(available.length, preferences.count));
  roundDirection = preferences.direction || 'english';
  mixedStartsRussian = Math.random() < .5;
  usedInRound.clear();
  index=0; misses=[]; retry=false; question();
}
function normalize(s) { return s.trim().toLowerCase().replace(/\s+/g,' ').replace(/’/g,"'"); }
function displayTranslation(card) {
  if (card.custom) return card.ru;
  const variants = new Map();
  for (const text of card.ru.split(', ')) {
    const plain = normalize(text).replace(/\u0301/g, '');
    if (!variants.has(plain) || text.includes('\u0301')) variants.set(plain, text);
  }
  return [...variants.values()].join(', ');
}
const practiceContexts = {
  home: {
    'childhood or parental home': 'Родительский дом, где ты вырос.',
    'place of the affections': 'Место, где чувствуешь себя дома.',
    'house or structure in which someone lives': 'Место, где человек живёт и чувствует себя дома. Это может быть квартира.'
  },
  house: {
    'human abode': 'Отдельное жилое здание.',
    'archetypal structure of a human abode': 'Постройка, в которой живут люди, например с крышей и стенами.'
  },
  look: {'to try to see': 'Направить взгляд, чтобы увидеть что-то.'},
  watch: {'to look at for a period of time': 'Смотреть некоторое время, например следить за матчем.'},
  job: {'economic role for which a person is paid': 'Конкретная должность, за которую платят.'},
  work: {'labour, employment, occupation, job': 'Работа или труд как деятельность в целом.'}
};
function contextFor(card) {
  return !card.custom && Object.hasOwn(practiceContexts, card.en)
    ? practiceContexts[card.en][card.sense]
    : undefined;
}
function russianAnswer(text) {
  return normalize(text).replace(/\u0301/g, '').replace(/ё/g, 'е');
}
function accuracy(correct, attempts) {
  return attempts ? Math.round(correct * 100 / attempts) + '%' : '—';
}
function difference(left, right) {
  let start = 0, end = 0;
  while (start < Math.min(left.length, right.length) && left[start] === right[start]) start++;
  while (end < Math.min(left.length, right.length) - start &&
      left[left.length - 1 - end] === right[right.length - 1 - end]) end++;
  return {
    prefix:left.slice(0, start).join(''), suffix:left.slice(left.length - end).join(''),
    changed:left.slice(start, left.length - end).join(''),
    replacement:right.slice(start, right.length - end).join(''),
    size:left.length + right.length - 2 * (start + end)
  };
}
function showDifference(parent, miss) {
  const actual = Array.from(miss.normalizeAnswer(miss.typed));
  const closest = miss.answers.map(expected => difference(actual, Array.from(miss.normalizeAnswer(expected))))
    .reduce((best, candidate) => candidate.size < best.size ? candidate : best);
  const line = el('p', 'Где ошибка · ' + closest.prefix, parent);
  el('mark', closest.changed || 'пропуск', line);
  line.append(document.createTextNode(closest.suffix));
  if (closest.replacement) line.append(document.createTextNode(' → ' + closest.replacement));
}
function finishRound() {
  delete content.dataset.phase;
  content.className = 'practice';
  el('h2','Занятие завершено');
  const correct = round.length - misses.length;
  el('p', 'Точность · ' + accuracy(correct, round.length) + ' (' + correct + ' из ' + round.length + ')');
  if (misses.length) {
    const details = el('details');
    details.className = 'mistake-report';
    el('summary', 'Ошибки (' + misses.length + ')', details);
    for (const miss of misses) {
      const item = el('article', undefined, details);
      el('strong', miss.prompt, item);
      el('p', miss.typed ? 'Твой ответ · ' + miss.typed : 'Ответ пропущен', item);
      el('p', 'Подходит · ' + miss.answers.join(', '), item);
      if (miss.typed) showDifference(item, miss);
    }
    button('Повторить ошибки', () => {
      round = misses.map(miss => miss.exercise);
      misses=[]; index=0; retry=true; question();
    });
  }
  button('На главную',()=>history.back());
}
function question() {
  content.replaceChildren();
  if(index === round.length) {
    finishRound();
    return;
  }
  const recent = preferences.recentWords || [];
  const exercise = retry ? round[index] : {
    card: chooseCard(practiceCards(), recent, usedInRound),
    russian: roundDirection === 'russian' ||
      (roundDirection === 'mixed' && (index % 2 === 0) === mixedStartsRussian)
  };
  round[index] = exercise;
  const {card:c, russian} = exercise;
  const prompt = russian ? c.en : displayTranslation(c);
  const russianDisplay = displayTranslation(c).replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1');
  const answers = russian ? (c.custom ? [c.ru] : russianDisplay.split(', ').filter(Boolean)) : [c.en];
  if (!answers.length) answers.push(c.ru);
  const normalizeAnswer = russian ? russianAnswer : normalize;
  usedInRound.add(c.key);
  preferences.recentWords = [...recent, normalize(c.en)].slice(-repeatGap);
  save();
  content.className='practice';
  content.dataset.phase='question';
  el('small',(index+1)+' из '+round.length);
  const meter=el('progress');
  meter.max=round.length; meter.value=index+1; meter.setAttribute('aria-label','Ход занятия');
  el('h2', russian ? 'Как это по-русски?' : 'Как это по-английски?');
  const card=el('div'); card.className='word-card';
  const art=el('div',undefined,card); art.className='illustration';
  const source = pictureFor(c);
  if (source) {
    const illustration = el('img',undefined,art);
    illustration.alt = '';
    illustration.src = source;
    illustration.addEventListener('error', () => {
      art.replaceChildren();
      icon('image',art);
    }, {once:true});
  } else {
    icon('image',art);
  }
  el('strong',prompt,card);
  const cue = russian ? c.sense : contextFor(c);
  if (cue) el('p', cue).className = 'practice-context';
  const label=el('label', russian ? 'Ответ на русском' : 'Ответ на английском');
  const input=el('input',undefined,label);
  input.placeholder='Напиши слово'; input.autocapitalize='none'; input.spellcheck=false;
  const feedback=el('p'); feedback.className='feedback'; feedback.setAttribute('aria-live','polite');
  const check=button('Проверить',()=>{if(input.value.trim()) answer(input.value.trim()); else input.focus();});
  const skip=button('Не помню',()=>answer('')); skip.className='quiet';
  input.onkeydown=e=>{if(e.key==='Enter') check.click();};
  function answer(typed) {
    if (input.disabled) return;
    input.disabled=check.disabled=skip.disabled=true;
    const correct = typed !== '' && answers.some(expected => normalizeAnswer(typed) === normalizeAnswer(expected));
    if(!correct) misses.push({exercise,prompt,typed,answers,normalizeAnswer});
    if(!retry) { c.tries++; if(correct)c.hits++; save(); }
    content.dataset.phase=correct?'correct':'incorrect';
    feedback.textContent=correct ? '✓  Верно! ' + typed : '×  Подходит · ' + answers.join(', ');
    const sound = answerSounds[content.dataset.phase];
    for (const clip of Object.values(answerSounds)) clip.pause();
    sound.currentTime = 0;
    sound.play().catch(() => {});
    Catalog.answerHaptic();
    check.hidden=skip.hidden=true; input.blur();
    button('Дальше',()=>{index++; question();});
  }
}
const answerSounds = Object.fromEntries(['correct','incorrect'].map(name => [name, new Audio(name + '.wav')]));
const themeNames = {system:'Как на телефоне', light:'Светлая', dark:'Тёмная', black:'Чёрная'};
function settings() {
  const amount=el('input',undefined,el('label','Карточек за занятие'));
  amount.type='number'; amount.min='1'; amount.step='1'; amount.value=preferences.count;
  amount.onchange=()=>{
    const n=Number(amount.value);
    if(Number.isSafeInteger(n)&&n>=1){preferences.count=n;save();}
    amount.value=preferences.count;
  };
  const label = el('label', 'Тема приложения');
  const menu = el('select', undefined, label);
  for (const [value,name] of Object.entries(themeNames)) el('option', name, menu).value = value;
  menu.value = preferences.theme;
  menu.onchange = () => { preferences.theme = menu.value; save(); applyTheme(); };
  const color = el('select', undefined, el('label', 'Цвет акцента'));
  for (const [value,name] of Object.entries(accents)) el('option', name, color).value = value;
  color.value = preferences.accent || 'green';
  color.onchange = () => { preferences.accent = color.value; save(); applyTheme(); };
  el('h2','Перенос прогресса');
  el('p','Резервная копия сохраняет список, результаты и настройки.');
  button('Сохранить копию JSON', () => Catalog.exportFile('json', JSON.stringify({
    app:'WordPractice', version:1, settings:preferences, cards
  })));
  button('Восстановить из файла', () => Catalog.importFile());
  el('h2','Таблица слов');
  button('Выгрузить CSV', exportCsv);
  el('h2','Обновления');
  const version = Catalog.appVersion();
  if (version) button('Версия ' + version + ' · Что нового', () => showChanges(version)).className = 'version-link';
  button('Проверить обновления', () => Catalog.checkUpdates());
}
function showChanges(version) {
  const dialog = modal('Что нового в версии ' + version);
  const notes = {
    '0.16': [
      'Режим практики выбирается стрелкой в кнопке «Начать занятие».',
      'В настройках по нажатию на номер версии открывается список её изменений.'
    ],
    '0.17': [
      'В меню стрелки на кнопке занятия теперь настраиваются режим и число карточек.',
      'Добавлена чёрная тема; цветовой акцент сохраняется.'
    ]
  };
  if (Object.hasOwn(notes, version)) {
    const list = el('ul', undefined, dialog);
    for (const entry of notes[version]) el('li', entry, list);
  } else {
    el('p', 'Список изменений для этой версии недоступен.', dialog);
  }
  button('Закрыть', () => dialog.close(), dialog);
  dialog.showModal();
}
function pictureFor(card) {
  return card.custom ? undefined : cardPictures.get(card.key);
}
function exportCsv() {
  const known = new Map();
  const lines = [['Слово','Русский перевод','Есть в словаре','Есть рисунок','Верно','Попыток']];
  for (const card of cards) {
    if (!known.has(card.en)) known.set(card.en, Catalog.hasWord(card.en));
    lines.push([card.en, card.ru, known.get(card.en) ? 'да':'нет', pictureFor(card) ? 'да':'нет', card.hits, card.tries]);
  }
  function quote(cell) {
    let value = String(cell);
    if (/^[=+@\-\t\r]/.test(value)) value = "'" + value;
    return '"' + value.replace(/"/g,'""') + '"';
  }
  Catalog.exportFile('csv','\ufeff' + lines.map(row => row.map(quote).join(';')).join('\r\n'));
}
function modal(title) {
  const dialog = el('dialog',undefined,document.body);
  el('h2',title,dialog);
  dialog.onclose = () => dialog.remove();
  return dialog;
}
function transferMessage(message) {
  const dialog = modal(message);
  button('Закрыть',()=>dialog.close(),dialog);
  dialog.showModal();
}
function customWord(original) {
  const editing = original && original.key;
  const dialog = modal(editing ? 'Добавить перевод' : 'Своё слово');
  const english = el('input',undefined,el('label','Английское слово или выражение',dialog));
  const russian = el('input',undefined,el('label','Перевод (можно позже)',dialog));
  if (editing) { english.value = original.en; english.disabled = true; }
  button('Отмена',()=>dialog.close(),dialog);
  button('Сохранить',()=>{
    const en = english.value.trim(), ru = russian.value.trim();
    if (!en || (editing && !ru)) return;
    const key = JSON.stringify([en,ru,'custom']);
    if (!cards.some(c=>c.key===key)) cards.push({key,en,ru,sense:'',custom:true,hits:0,tries:0});
    if (editing) cards = cards.filter(c=>c.key!==original.key);
    save(); dialog.close(); tab('Мой список');
  },dialog);
  dialog.showModal();
}
function readBackup(text) {
  const data = JSON.parse(text.replace(/^\uFEFF/,''));
  if (!data || data.app!=='WordPractice' || data.version!==1 || !Array.isArray(data.cards)) throw Error();
  const settings = data.settings;
  if (!settings || !Object.hasOwn(themeNames,settings.theme) || !Number.isSafeInteger(settings.count) || settings.count<1) throw Error();
  const keys = new Set();
  const restored = data.cards.map(c=>{
    if (!c || typeof c.en!=='string' || !c.en.trim() || typeof c.ru!=='string' ||
      typeof c.sense!=='string' || (!c.custom && !c.ru.trim()) ||
      !Number.isSafeInteger(c.hits) || !Number.isSafeInteger(c.tries) || c.hits<0 || c.tries<c.hits) throw Error();
    const key = JSON.stringify([c.en,c.ru,c.custom===true ? 'custom' : c.sense]);
    if (key!==c.key || keys.has(key) || (c.custom!==undefined && typeof c.custom!=='boolean')) throw Error();
    keys.add(key);
    return {key,en:c.en,ru:c.ru,sense:c.sense,custom:c.custom===true,hits:c.hits,tries:c.tries};
  });
  const recentWords = settings.recentWords ?? [];
  if (!Array.isArray(recentWords) || recentWords.length > repeatGap ||
      !recentWords.every(word => typeof word === 'string')) throw Error();
  const accent = settings.accent ?? 'green';
  const direction = settings.direction ?? 'english';
  if (!Object.hasOwn(accents, accent) || !Object.hasOwn(directions, direction)) throw Error();
  return {cards:restored,settings:{theme:settings.theme,count:settings.count,recentWords,accent,direction}};
}
function previewBackup(text) {
  let restored;
  try { restored = readBackup(text); }
  catch { transferMessage('Файл повреждён или версия копии не поддерживается'); return; }
  const dialog = modal('Восстановить копию?');
  el('p','Сейчас значений: ' + cards.length + '. В копии: ' + restored.cards.length +
    '. Текущий список, статистика и настройки будут заменены.',dialog);
  button('Отмена',()=>dialog.close(),dialog);
  button('Восстановить',()=>{
    try { localStorage.setItem('cards-v1', JSON.stringify(restored)); }
    catch { dialog.close(); transferMessage('Не хватает места для восстановления копии'); return; }
    cards=restored.cards; preferences=restored.settings;
    applyTheme(); dialog.close(); tab('Настройки'); transferMessage('Копия восстановлена');
  },dialog);
  dialog.showModal();
}

tab('Главная');

