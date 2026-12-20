import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms'; // нужен для [(ngModel)]
import { Todo, TodoFilter } from './todo.model';
import { TodoService } from './todo.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule, NgFor, NgIf],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // Свойства компонента: связаны с шаблоном
  newTodoText = '';
  filter: TodoFilter = 'all';
  showWarning = false;

  readonly filters: { value: TodoFilter; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'Активные' },
    { value: 'completed', label: 'Завершённые' },
  ];

  // Сервис внедряется через конструктор (Dependency Injection)
  constructor(private todoService: TodoService) {}

  get todos(): Todo[] {
    return this.todoService.getFiltered(this.filter);
  }

  get total(): number {
    return this.todoService.getAll().length;
  }

  get activeCount(): number {
    return this.todoService.activeCount;
  }

  get completedCount(): number {
    return this.todoService.completedCount;
  }

  addTodo(): void {
    const added = this.todoService.add(this.newTodoText);
    this.showWarning = !added;
    if (added) this.newTodoText = '';
  }

  toggle(todo: Todo): void {
    this.todoService.toggle(todo.id);
  }

  remove(todo: Todo): void {
    this.todoService.remove(todo.id);
  }

  setFilter(value: TodoFilter): void {
    this.filter = value;
  }

  trackById(_index: number, todo: Todo): number {
    return todo.id;
  }
}
