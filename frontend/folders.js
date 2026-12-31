export function folderNameKey(name) {
  return name.trim().normalize('NFC').toLocaleLowerCase('ru');
}

export function readFolders(value) {
  if (!Array.isArray(value)) throw Error('Invalid folders');
  const ids = new Set();
  const names = new Set();
  return value.map(folder => {
    if (!folder || typeof folder.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(folder.id) ||
        typeof folder.name !== 'string' || !folder.name.trim() || folder.name.trim().length > 80) {
      throw Error('Invalid folder');
    }
    const name = folder.name.trim();
    const key = folderNameKey(name);
    if (ids.has(folder.id) || names.has(key)) throw Error('Duplicate folder');
    ids.add(folder.id);
    names.add(key);
    return { id: folder.id, name };
  });
}

export function cardsInFolder(cards, folderId) {
  return folderId ? cards.filter(card => card.folderIds?.includes(folderId)) : cards;
}

export function withFolders(card, folderIds) {
  const { folderIds: oldIds, ...data } = card;
  return folderIds.length ? { ...data, folderIds } : data;
}

export function addMeanings(cards, meanings, folderIds) {
  const byKey = new Map(cards.map(card => [card.key, card]));
  for (const meaning of meanings) {
    const card = byKey.get(meaning.key) ?? meaning;
    byKey.set(card.key, withFolders(card, [...new Set([...(card.folderIds ?? []), ...folderIds])]));
  }
  return [...byKey.values()];
}
