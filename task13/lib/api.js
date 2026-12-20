// Клиентские функции запросов к нашим API routes.
// Пути относительные (/api/...) — фронтенд и бэкенд теперь в одном Next.js-проекте.

async function request(url, options) {
  let res;
  try {
    res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      ...options,
    });
  } catch {
    throw new Error('Сервер недоступен. Проверьте соединение.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* пустое тело */
  }

  if (!res.ok) {
    throw new Error(data?.error || `Ошибка сервера (${res.status})`);
  }
  return data;
}

export const getCategories = () => request('/api/categories');

export const createCategory = (category) =>
  request('/api/categories', { method: 'POST', body: JSON.stringify(category) });

export function getTransactions(filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  const qs = params.toString();
  return request('/api/transactions' + (qs ? `?${qs}` : ''));
}

export const getTransaction = (id) => request(`/api/transactions/${id}`);

export const createTransaction = (tx) =>
  request('/api/transactions', { method: 'POST', body: JSON.stringify(tx) });

export const updateTransaction = (id, tx) =>
  request(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(tx) });

export const deleteTransaction = (id) =>
  request(`/api/transactions/${id}`, { method: 'DELETE' });
