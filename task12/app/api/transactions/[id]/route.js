import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { validateTransaction } from '@/lib/validate';

export const dynamic = 'force-dynamic';

const SELECT_ONE = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
  WHERE t.id = ?
`;

// В Next.js 15 params — это Promise, его нужно await-ить
async function getId(context) {
  const { id } = await context.params;
  const num = Number(id);
  return Number.isInteger(num) ? num : null;
}

const notFound = (id) =>
  NextResponse.json({ error: `Операция с id=${id} не найдена` }, { status: 404 });

// GET /api/transactions/:id — одна операция (нужна для страницы деталей)
export async function GET(_request, context) {
  try {
    const id = await getId(context);
    if (id === null) return NextResponse.json({ error: 'id должен быть целым числом' }, { status: 400 });

    const row = db.prepare(SELECT_ONE).get(id);
    if (!row) return notFound(id);
    return NextResponse.json(row);
  } catch (e) {
    return NextResponse.json({ error: 'Не удалось получить операцию: ' + e.message }, { status: 500 });
  }
}

// PUT /api/transactions/:id — обновить операцию
export async function PUT(request, context) {
  try {
    const id = await getId(context);
    if (id === null) return NextResponse.json({ error: 'id должен быть целым числом' }, { status: 400 });

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Некорректный JSON в теле запроса' }, { status: 400 });
    }

    const { error, value } = validateTransaction(body);
    if (error) return NextResponse.json({ error }, { status: 400 });

    const info = db
      .prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(value.amount, value.category_id, value.date, value.comment, id);

    if (info.changes === 0) return notFound(id);
    return NextResponse.json(db.prepare(SELECT_ONE).get(id));
  } catch (e) {
    return NextResponse.json({ error: 'Не удалось обновить операцию: ' + e.message }, { status: 500 });
  }
}

// DELETE /api/transactions/:id — удалить операцию
export async function DELETE(_request, context) {
  try {
    const id = await getId(context);
    if (id === null) return NextResponse.json({ error: 'id должен быть целым числом' }, { status: 400 });

    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (info.changes === 0) return notFound(id);
    return NextResponse.json({ ok: true, id });
  } catch (e) {
    return NextResponse.json({ error: 'Не удалось удалить операцию: ' + e.message }, { status: 500 });
  }
}
