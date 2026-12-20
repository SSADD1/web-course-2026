'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { deleteTransaction, getCategories, getTransactions } from '@/lib/api';

const fmt = (n) => n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const FILTERS_KEY = 'zen-filters';
const EMPTY = { type: '', category_id: '', from: '', to: '' };

export default function HomePage() {
  const [filters, setFilters] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Восстанавливаем последний фильтр из localStorage (только настройки интерфейса)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(FILTERS_KEY) || 'null');
      if (saved) setFilters({ ...EMPTY, ...saved });
    } catch {
      /* битые данные — игнорируем */
    }
    setReady(true);
    getCategories().then(setCategories).catch((e) => setError(e.message));
  }, []);

  // Фильтры уходят на сервер как query-параметры — фильтрует SQL
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await getTransactions(filters));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (!ready) return;
    load();
    try {
      localStorage.setItem(FILTERS_KEY, JSON.stringify(filters));
    } catch {
      /* localStorage может быть недоступен */
    }
  }, [ready, load, filters]);

  async function handleDelete(id) {
    if (!confirm('Удалить операцию?')) return;
    try {
      await deleteTransaction(id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  const income = items.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = items.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  const setFilter = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));
  const shownCategories = filters.type ? categories.filter((c) => c.type === filters.type) : categories;

  return (
    <>
      <h1>Операции</h1>

      <section className="summary">
        <div className="card">
          <div className="label">Доходы</div>
          <div className="value income">{fmt(income)}</div>
        </div>
        <div className="card">
          <div className="label">Расходы</div>
          <div className="value expense">{fmt(expense)}</div>
        </div>
        <div className="card">
          <div className="label">Баланс</div>
          <div className={`value ${balance >= 0 ? 'income' : 'expense'}`}>{fmt(balance)}</div>
        </div>
      </section>

      <section className="card filters">
        <label className="field">
          Тип
          <select value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value, category_id: '' }))}>
            <option value="">Все</option>
            <option value="income">Доходы</option>
            <option value="expense">Расходы</option>
          </select>
        </label>
        <label className="field">
          Категория
          <select value={filters.category_id} onChange={setFilter('category_id')}>
            <option value="">Все</option>
            {shownCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="field">
          С
          <input type="date" value={filters.from} onChange={setFilter('from')} />
        </label>
        <label className="field">
          По
          <input type="date" value={filters.to} onChange={setFilter('to')} />
        </label>
        <button type="button" className="secondary" onClick={() => setFilters(EMPTY)}>Сбросить</button>
      </section>

      {error && <div className="error">{error}</div>}
      {loading && <p className="muted">Загрузка…</p>}
      {!loading && !error && items.length === 0 && (
        <p className="muted">Операций нет. <Link href="/add">Добавить первую</Link></p>
      )}

      {items.map((t) => (
        <article key={t.id} className="card tx">
          <div className="tx-main">
            <Link href={`/transaction/${t.id}`} className="tx-title">{t.category_name}</Link>
            <span className="tx-meta">{t.date}{t.comment ? ` · ${t.comment}` : ''}</span>
          </div>
          <div className="tx-actions">
            <span className={`tx-amount ${t.type}`}>
              {t.type === 'income' ? '+' : '−'}{fmt(t.amount)}
            </span>
            <Link href={`/transaction/${t.id}`}>Открыть</Link>
            <button type="button" className="danger" onClick={() => handleDelete(t.id)}>Удалить</button>
          </div>
        </article>
      ))}
    </>
  );
}
