import React, { useState } from 'react';
import { Dialog } from './ui.jsx';
import { folderNameKey } from './folders.js';

export function FolderSelect({ label, folders, value, onChange }) {
  return <label>{label}
    <select value={value || ''} onChange={event => onChange(event.target.value)}>
      <option value="">Весь список</option>
      {folders.map(folder => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
    </select>
  </label>;
}

export function FolderChecks({ folders, value, onChange }) {
  if (!folders.length) return null;
  return <fieldset className="folder-checks">
    <legend>Папки</legend>
    {folders.map(folder => <label key={folder.id}>
      <input type="checkbox" checked={value.includes(folder.id)} onChange={event => onChange(event.target.checked ?
        [...value, folder.id] : value.filter(id => id !== folder.id))} />
      {folder.name}
    </label>)}
  </fieldset>;
}

export function ChooseFolders({ title, action, folders, initial = [], onClose, onSave }) {
  const [picked, setPicked] = useState(initial);
  return <Dialog title={title} onClose={onClose}>
    {close => <>
      <FolderChecks folders={folders} value={picked} onChange={setPicked} />
      <button onClick={close}>Отмена</button>
      <button onClick={() => { onSave(picked); close(); }}>{action}</button>
    </>}
  </Dialog>;
}

export function FolderNameDialog({ folder, folders, onClose, onSave }) {
  const [name, setName] = useState(folder?.name ?? '');
  const [error, setError] = useState('');
  return <Dialog title={folder ? 'Переименовать папку' : 'Создать папку'} onClose={onClose}>
    {close => <form onSubmit={event => {
      event.preventDefault();
      const clean = name.trim();
      if (!clean) { setError('Введи название папки.'); return; }
      if (folders.some(item => item.id !== folder?.id && folderNameKey(item.name) === folderNameKey(clean))) {
        setError('Папка с таким названием уже есть.');
        return;
      }
      onSave(clean);
      close();
    }}>
      <label>Название папки
        <input value={name} maxLength={80} onChange={event => { setName(event.target.value); setError(''); }} />
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={close}>Отмена</button>
      <button type="submit">Сохранить</button>
    </form>}
  </Dialog>;
}
