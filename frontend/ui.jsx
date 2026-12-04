import React, { useEffect, useRef } from 'react';

export function Icon({ name }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><use href={'#icon-' + name} /></svg>;
}

export function Dialog({ title, children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return <dialog ref={ref} aria-label={title} onClose={onClose}>
    <h2>{title}</h2>
    {children(() => ref.current.close())}
  </dialog>;
}

export function SelectField({ name, options, value, onChange }) {
  return <label>{name}
    <select value={value} onChange={event => onChange(event.target.value)}>
      {Object.entries(options).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}
