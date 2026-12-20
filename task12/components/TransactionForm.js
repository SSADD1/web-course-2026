'use client';

import { useEffect, useState } from 'react';
import { createCategory, getCategories } from '@/lib/api';

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Форма операции (используется и для создания, и для редактирования).
 * @param {{
 *   initial?: {amount:number, category_id:number, date:string, comment?:string},
 *   submitLabel?: string,
 *   onSubmit: (data: {amount:number, category_id:number, date:string, comment:string}) => Promise<void>
 * }} props
 */
export default function TransactionForm({ initial, submitLabel = 'Сохранить', onSubmit }) {
  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [type, setType] = useState('expense');
  const [categoryId, setCategoryId] = useState(initial ? String(initial.category_id) : '');
  const [date, setDate] = useState(initial?.date ?? today());
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [newCat, setNewCat] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadCategories() {
    try {
      const list = await getCategories();
      setCategories(list);
      return list;
    } catch (e) {
      setError(e.message);
      return [];
    }
  }

  // Загружаем категории один раз при монтировании
  useEffect(() => {
    loadCategories().then((list) => {
      if (initial) {
        const c = list.find((x) => x.id === initial.category_id);
        if (c) setType(c.type);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = categories.filter((c) => c.type === type);

  function changeType(next) {
    setType(next);
    setCategoryId('');
  }

  async function handleAddCategory() {
    const name = newCat.trim();
    if (!name) return setError('Введите название категории');
    setError('');
    try {
      const created = await createCategory({ name, type });
      await loadCategories();
      setCategoryId(String(created.id));
      setNewCat('');
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // Клиентская валидация — только для UX, сервер проверяет всё заново
    if (!(Number(amount) > 0)) return setError('Сумма должна быть больше 0');
    if (!categoryId) return setError('Выберите категорию');
    if (!date) return setError('Укажите дату');

    setBusy(true);
    try {
      await onSubmit({ amount: Number(amount), category_id: Number(categoryId), date, comment });
      if (!initial) {
        setAmount('');
        setComment('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}

      <div className="row">
        <label className="field">
          Сумма
          <input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <label className="field">
          Тип
          <select value={type} onChange={(e) => changeType(e.target.value)}>
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </select>
        </label>
        <label className="field">
          Категория
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">— выберите —</option>
            {visible.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="row">
        <label className="field">
          Дата
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="field">
          Комментарий
          <input type="text" value={comment} onChange={(e) => setComment(e.target.value)} />
        </label>
      </div>

      <div className="inline-form">
        <input
          type="text"
          placeholder="Новая категория (для выбранного типа)"
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
        />
        <button type="button" className="secondary" onClick={handleAddCategory}>+ Категория</button>
      </div>

      <div>
        <button type="submit" disabled={busy}>{busy ? 'Сохраняю…' : submitLabel}</button>
      </div>
    </form>
  );
}
