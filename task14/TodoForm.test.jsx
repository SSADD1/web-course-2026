import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoForm from './TodoForm';

describe('TodoForm', () => {
  it('рендерит поле ввода и кнопку «Добавить»', () => {
    render(<TodoForm onAdd={() => {}} />);

    expect(screen.getByPlaceholderText('Новая задача')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument();
  });

  it('при вводе текста и клике на «Добавить» вызывает onAdd с этим текстом и очищает поле', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);

    const input = screen.getByPlaceholderText('Новая задача');
    await user.type(input, 'Сделать лабу');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith('Сделать лабу');
    expect(input).toHaveValue('');
  });

  it('не вызывает onAdd, если поле пустое или состоит из пробелов', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);

    await user.click(screen.getByRole('button', { name: 'Добавить' }));
    await user.type(screen.getByPlaceholderText('Новая задача'), '   ');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(onAdd).not.toHaveBeenCalled();
  });
});
