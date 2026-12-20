'use client';

import { useState } from 'react';
import Link from 'next/link';
import TransactionForm from '@/components/TransactionForm';
import { createTransaction } from '@/lib/api';

export default function AddPage() {
  const [saved, setSaved] = useState(false);

  async function handleCreate(data) {
    setSaved(false);
    await createTransaction(data);
    setSaved(true);
  }

  return (
    <>
      <h1>Новая операция</h1>
      {saved && (
        <div className="success">
          Операция добавлена. <Link href="/">Перейти к списку</Link>
        </div>
      )}
      <div className="card">
        <TransactionForm submitLabel="Добавить" onSubmit={handleCreate} />
      </div>
    </>
  );
}
