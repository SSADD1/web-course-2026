/**
 * Одна задача. Не хранит собственного состояния — всё приходит через props.
 * @param {{
 *   todo: {id: number, text: string, completed: boolean},
 *   onToggle: (id: number) => void,
 *   onDelete: (id: number) => void
 * }} props
 */
export default function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li className={todo.completed ? 'completed' : ''}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        aria-label={`Выполнено: ${todo.text}`}
      />
      <span>{todo.text}</span>
      <button type="button" onClick={() => onDelete(todo.id)}>Удалить</button>
    </li>
  );
}
