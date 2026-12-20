import { TestBed } from '@angular/core/testing';
import { TodoService } from './todo.service';

describe('TodoService', () => {
  let service: TodoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TodoService);
  });

  it('добавляет задачу и присваивает уникальные id', () => {
    expect(service.add('Первая')).toBe(true);
    expect(service.add('Вторая')).toBe(true);

    const ids = service.getAll().map((t) => t.id);
    expect(ids.length).toBe(2);
    expect(new Set(ids).size).toBe(2);
  });

  it('игнорирует пустой текст и текст из пробелов', () => {
    expect(service.add('')).toBe(false);
    expect(service.add('   ')).toBe(false);
    expect(service.getAll().length).toBe(0);
  });

  it('отмечает задачу выполненной и считает счётчики', () => {
    service.add('A');
    service.add('B');
    service.toggle(service.getAll()[0].id);

    expect(service.completedCount).toBe(1);
    expect(service.activeCount).toBe(1);
  });

  it('фильтрует задачи и не меняет исходный список', () => {
    service.add('A');
    service.add('B');
    service.toggle(service.getAll()[0].id);

    expect(service.getFiltered('active').map((t) => t.text)).toEqual(['B']);
    expect(service.getFiltered('completed').map((t) => t.text)).toEqual(['A']);
    expect(service.getFiltered('all').length).toBe(2);
  });

  it('удаляет задачу по id', () => {
    service.add('A');
    service.add('B');
    service.remove(service.getAll()[0].id);

    expect(service.getAll().map((t) => t.text)).toEqual(['B']);
  });
});
