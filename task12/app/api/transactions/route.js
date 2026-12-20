import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { validateTransaction } from '@/lib/validate';

export const dynamic = 'force-dynamic';

const SELECT_BASE = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

// GET /api/transactions?category_id=&type=&from=&to=
// Фильтрация — в SQL (WHERE), а не на клиенте.
export async function GET(request) {
  try {
    const params = request.nextUrl.searchParams;
    const where = [];
    const args = [];

    const categoryId = params.get('category_id');
    if (categoryId) {
      where.push('t.category_id = ?');
      args.push(Number(categoryId));
    }

    const type = params.get('type');
    if (type) {
      if (type !== 'income' && type !== 'expense') {
        return NextResponse.json({ error: "type должен быть 'income' или 'expense'" }, { status: 400 });
      }
      where.push('c.type = ?');
      args.push(type);
    }

    const from = params.get('from');
    if (from) {
      where.push('t.date >= ?');
      args.push(from);
    }

    const to = params.get('to');
    if (to) {
      where.push('t.date <= ?');
      args.push(to);
    }

    const sql =
      SELECT_BASE +
      (where.length ? ' WHERE ' + where.join(' AND ') : '') +
      ' ORDER BY t.date DESC, t.id DESC';

    const rows = db.prepare(sql).all(...args);
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: 'Не удалось получить операции: ' + e.message }, { status: 500 });
  }
}

// POST /api/transactions — создать операцию
export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Некорректный JSON в теле запроса' }, { status: 400 });
    }

    const { error, value } = validateTransaction(body);
    if (error) return NextResponse.json({ error }, { status: 400 });

    const info = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(value.amount, value.category_id, value.date, value.comment);

    const created = db.prepare(SELECT_BASE + ' WHERE t.id = ?').get(info.lastInsertRowid);
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: 'Не удалось создать операцию: ' + e.message }, { status: 500 });
  }
}
