import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('создаётся и показывает «Список пуст» (*ngIf)', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(el.querySelector('.empty')?.textContent).toContain('Список пуст');
  });

  it('добавляет задачу через сервис и рисует её в списке (*ngFor)', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.newTodoText = 'Сделать лабу';
    app.addTodo();
    fixture.detectChanges();
    await fixture.whenStable();

    const items = (fixture.nativeElement as HTMLElement).querySelectorAll('.list li');
    expect(items.length).toBe(1);
    expect(items[0].textContent).toContain('Сделать лабу');
    expect(app.newTodoText).toBe('');
  });

  it('показывает предупреждение при пустом вводе', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.newTodoText = '   ';
    app.addTodo();

    expect(app.showWarning).toBe(true);
    expect(app.total).toBe(0);
  });
});
