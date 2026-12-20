import { useState } from 'react';

/**
 * Форма добавления задачи.
 * @param {{ onAdd: (text: string) => void }} props
 */
export default function TodoForm({ onAdd }) {
  const [text, setText] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return; // пустые задачи не добавляем
    onAdd(trimmed);
    setText('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Новая задача"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit">Добавить</button>
    </form>
  );
}
