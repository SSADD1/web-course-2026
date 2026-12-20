'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import TransactionForm from '@/components/TransactionForm';
import { deleteTransaction, getTransaction, updateTransaction } from '@/lib/api';

const fmt = (n) => n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Динамический роут: id берётся из URL /transaction/[id]
export default function TransactionPage() {
  const { id } = useParams();
  const router = useRouter();
  const [tx, setTx] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    getTransaction(id).then(setTx).catch((e) => setError(e.message));
  }, [id]);

  async function handleUpdate(data) {
    const updated = await updateTransaction(id, data);
    setTx(updated);
    setEditing(false);
  }

  async function handleDelete() {
    if (!confirm('Удалить операцию?')) return;
    try {
      await deleteTransaction(id);
      router.push('/');
    } catch (e) {
      setError(e.message);
    }
  }

  if (error) {
    return (
      <>
        <div className="error">{error}</div>
        <Link href="/">← К списку</Link>
      </>
    );
  }
  if (!tx) return <p className="muted">Загрузка…</p>;

  return (
    <>
      <p><Link href="/">← К списку</Link></p>
      <h1>Операция #{tx.id}</h1>

      {editing ? (
        <div className="card">
          <TransactionForm initial={tx} submitLabel="Сохранить изменения" onSubmit={handleUpdate} />
          <button type="button" className="secondary" style={{ marginTop: 12 }} onClick={() => setEditing(false)}>
            Отмена
          </button>
        </div>
      ) : (
        <div className="card">
          <p><b>Сумма:</b>{' '}
            <span className={tx.type}>{tx.type === 'income' ? '+' : '−'}{fmt(tx.amount)}</span>
          </p>
          <p><b>Тип:</b> {tx.type === 'income' ? 'Доход' : 'Расход'}</p>
          <p><b>Категория:</b> {tx.category_name}</p>
          <p><b>Дата:</b> {tx.date}</p>
          <p><b>Комментарий:</b> {tx.comment || <span className="muted">—</span>}</p>
          <div className="tx-actions">
            <button type="button" onClick={() => setEditing(true)}>Редактировать</button>
            <button type="button" className="danger" onClick={handleDelete}>Удалить</button>
          </div>
        </div>
      )}
    </>
  );
}
