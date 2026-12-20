import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoItem from './TodoItem';

const todo = { id: 42, text: 'Написать тесты', completed: false };

describe('TodoItem', () => {
  it('при клике на «Удалить» вызывает onDelete с id задачи', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<TodoItem todo={todo} onToggle={() => {}} onDelete={onDelete} />);

    await user.click(screen.getByRole('button', { name: 'Удалить' }));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(42);
  });

  it('при клике на чекбокс вызывает onToggle с id задачи', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<TodoItem todo={todo} onToggle={onToggle} onDelete={() => {}} />);

    await user.click(screen.getByRole('checkbox'));

    expect(onToggle).toHaveBeenCalledWith(42);
  });

  it('выполненная задача отмечена чекбоксом и получает класс completed', () => {
    const done = { ...todo, completed: true };
    render(<TodoItem todo={done} onToggle={() => {}} onDelete={() => {}} />);

    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(screen.getByText('Написать тесты').closest('li')).toHaveClass('completed');
  });
});
