import db from './db';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Серверная валидация операции. Возвращает { error } или { value }.
 * Клиенту доверять нельзя, поэтому проверяем всё здесь.
 */
export function validateTransaction(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Тело запроса должно быть JSON-объектом' };
  }

  const amount = Number(body.amount);
  if (body.amount === '' || body.amount === null || !Number.isFinite(amount) || amount <= 0) {
    return { error: 'amount должен быть числом больше 0' };
  }

  const categoryId = Number(body.category_id);
  if (!Number.isInteger(categoryId)) {
    return { error: 'category_id должен быть целым числом' };
  }
  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);
  if (!category) {
    return { error: `Категория с id=${categoryId} не существует` };
  }

  const date = String(body.date ?? '');
  if (!DATE_RE.test(date) || Number.isNaN(Date.parse(date))) {
    return { error: 'date должна быть в формате YYYY-MM-DD' };
  }

  const comment = body.comment == null ? '' : String(body.comment).slice(0, 500);

  return { value: { amount, category_id: categoryId, date, comment } };
}

export function validateCategory(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Тело запроса должно быть JSON-объектом' };
  }
  const name = String(body.name ?? '').trim();
  if (!name) return { error: 'name не должно быть пустым' };
  if (name.length > 50) return { error: 'name слишком длинное (макс. 50 символов)' };
  if (body.type !== 'income' && body.type !== 'expense') {
    return { error: "type должен быть 'income' или 'expense'" };
  }
  return { value: { name, type: body.type } };
}
