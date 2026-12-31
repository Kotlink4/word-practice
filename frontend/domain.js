import { outcomes, readPracticeLog } from './practice-log.js';
import { readFolders } from './folders.js';

const accents = {green:'Зелёный', blue:'Синий', violet:'Фиолетовый', amber:'Янтарный', pink:'Розовый'};
const directions = {english:'С русского на английский', russian:'С английского на русский', mixed:'Смешанный'};

function groups(items) {
  const result = new Map();
  for (const item of items) {
    if (!result.has(item.en)) result.set(item.en, []);
    result.get(item.en).push(item);
  }
  return result;
}

const repeatGap = 10;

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
  return normalize(text.normalize('NFC')).replace(/\u0301/g, '').replace(/ё/g, 'е');
}
function russianVariants(card) {
  const translation = displayTranslation(card);
  const source = card.custom ? [translation] : translation.replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1').split(', ');
  const variants = new Map();
  for (const text of [...source, ...(card.russianVariants ?? [])]) {
    const key = russianAnswer(text);
    if (key && !variants.has(key)) variants.set(key, text.trim());
  }
  return [...variants.values()];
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

const themeNames = {system:'Как на телефоне', light:'Светлая', dark:'Тёмная', black:'Чёрная'};

function pictureFor(card) {
  return card.custom ? undefined : cardPictures.get(card.key);
}
function exportCsv(cards, practiceLog, folders) {
  const known = new Map();
  const folderNames = new Map(folders.map(folder => [folder.id, folder.name]));
  const lines = [['Слово','Русский перевод','Есть в словаре','Есть рисунок','Верно','Попыток',
    'Тип записи','Занятие','Начало','Окончание','Режим','Запланировано','Дата ответа',
    'Язык ответа','Подсказка','Контекст','Введено','Допустимые ответы','Результат','Свои русские варианты','Папки']];
  for (const card of cards) {
    if (!known.has(card.en)) known.set(card.en, Catalog.hasWord(card.en));
    lines.push([card.en, card.ru, known.get(card.en) ? 'да':'нет', pictureFor(card) ? 'да':'нет', card.hits, card.tries,
      'Слово', ...Array(12).fill(''), (card.russianVariants ?? []).join('; '),
      (card.folderIds ?? []).map(id => folderNames.get(id)).filter(Boolean).join('; ')]);
  }
  for (const session of practiceLog) {
    const mode = directions[session.direction] + (session.retry ? ' · Повтор ошибок' : '');
    const shared = [session.id, session.startedAt, session.endedAt ?? '', mode, session.planned];
    lines.push(['', '', '', '', '', session.attempts.length, 'Занятие', ...shared,
      ...Array(6).fill(''), session.endedAt ? 'Завершено' : 'Не завершено', '', '']);
    for (const entry of session.attempts) {
      lines.push([entry.word, '', '', '', '', '', 'Ответ', ...shared, entry.at,
        entry.answerLanguage === 'russian' ? 'Русский' : 'Английский', entry.prompt,
        entry.cue, entry.typed, entry.expected.join('; '), outcomes[entry.outcome], '', '']);
    }
  }
  function quote(cell) {
    let value = String(cell);
    if (/^[\t\r\n]|^\s*[=+@-]/.test(value)) value = "'" + value;
    return '"' + value.replace(/"/g,'""') + '"';
  }
  Catalog.exportFile('csv','\ufeff' + lines.map(row => row.map(quote).join(';')).join('\r\n'));
}

function readBackup(text) {
  const data = JSON.parse(text.replace(/^\uFEFF/,''));
  if (!data || data.app!=='WordPractice' || data.version!==1 || !Array.isArray(data.cards)) throw Error();
  const settings = data.settings;
  if (!settings || !Object.hasOwn(themeNames,settings.theme) || !Number.isSafeInteger(settings.count) || settings.count<1) throw Error();
  const folders = readFolders(data.folders === undefined ? [] : data.folders);
  const knownFolders = new Set(folders.map(folder => folder.id));
  const keys = new Set();
  const restored = data.cards.map(c=>{
    if (!c || typeof c.en!=='string' || !c.en.trim() || typeof c.ru!=='string' ||
      typeof c.sense!=='string' || (!c.custom && !c.ru.trim()) ||
      !Number.isSafeInteger(c.hits) || !Number.isSafeInteger(c.tries) || c.hits<0 || c.tries<c.hits) throw Error();
    const key = JSON.stringify([c.en,c.ru,c.custom===true ? 'custom' : c.sense]);
    if (key!==c.key || keys.has(key) || (c.custom!==undefined && typeof c.custom!=='boolean')) throw Error();
    if (c.russianVariants !== undefined && (!Array.isArray(c.russianVariants) ||
      !c.russianVariants.every(text => typeof text === 'string' && russianAnswer(text)))) throw Error();
    if (c.folderIds !== undefined && (!Array.isArray(c.folderIds) ||
      !c.folderIds.every(id => knownFolders.has(id)))) throw Error();
    keys.add(key);
    return {key,en:c.en,ru:c.ru,sense:c.sense,custom:c.custom===true,hits:c.hits,tries:c.tries,
      ...(c.russianVariants?.length ? { russianVariants: c.russianVariants } : {}),
      ...(c.folderIds?.length ? { folderIds: [...new Set(c.folderIds)] } : {})};
  });
  const recentWords = settings.recentWords ?? [];
  if (!Array.isArray(recentWords) || recentWords.length > repeatGap ||
      !recentWords.every(word => typeof word === 'string')) throw Error();
  const accent = settings.accent ?? 'green';
  const direction = settings.direction ?? 'english';
  if (!Object.hasOwn(accents, accent) || !Object.hasOwn(directions, direction)) throw Error();
  const folderId = knownFolders.has(settings.folderId) ? settings.folderId : '';
  return {cards:restored,folders,settings:{theme:settings.theme,count:settings.count,recentWords,accent,direction,folderId},
    ...(Object.hasOwn(data, 'practiceLog') ? { practiceLog: readPracticeLog(data.practiceLog) } : {})};
}

export { accents, directions, groups, repeatGap, chooseCard, normalize, displayTranslation, contextFor, russianAnswer, russianVariants, accuracy, difference, themeNames, pictureFor, exportCsv, readBackup };

