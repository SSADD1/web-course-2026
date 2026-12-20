import { Injectable } from '@angular/core';
import { Todo, TodoFilter } from './todo.model';

/**
 * Сервис хранит список задач и всю логику работы с ним.
 * Компонент получает его через Dependency Injection (конструктор) —
 * аналог useState в родителе + функций onToggle/onDelete из React.
 */
@Injectable({ providedIn: 'root' })
export class TodoService {
  private todos: Todo[] = [];
  private nextId = 1;

  getAll(): Todo[] {
    return this.todos;
  }

  /** Возвращает задачи, подходящие под фильтр. Исходный массив не меняется. */
  getFiltered(filter: TodoFilter): Todo[] {
    switch (filter) {
      case 'active':
        return this.todos.filter((t) => !t.completed);
      case 'completed':
        return this.todos.filter((t) => t.completed);
      default:
        return this.todos;
    }
  }

  /** Добавляет задачу. Пустой текст игнорируется, возвращает true, если задача добавлена. */
  add(text: string): boolean {
    const trimmed = text.trim();
    if (!trimmed) return false;
    this.todos = [...this.todos, { id: this.nextId++, text: trimmed, completed: false }];
    return true;
  }

  toggle(id: number): void {
    this.todos = this.todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  }

  remove(id: number): void {
    this.todos = this.todos.filter((t) => t.id !== id);
  }

  get activeCount(): number {
    return this.todos.filter((t) => !t.completed).length;
  }

  get completedCount(): number {
    return this.todos.filter((t) => t.completed).length;
  }
}
