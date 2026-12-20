import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { validateCategory } from '@/lib/validate';

export const dynamic = 'force-dynamic';

// GET /api/categories — все категории
export async function GET() {
  try {
    const rows = db.prepare('SELECT * FROM categories ORDER BY id').all();
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: 'Не удалось получить категории: ' + e.message }, { status: 500 });
  }
}

// POST /api/categories — создать категорию { name, type }
export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Некорректный JSON в теле запроса' }, { status: 400 });
    }

    const { error, value } = validateCategory(body);
    if (error) return NextResponse.json({ error }, { status: 400 });

    const info = db
      .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
      .run(value.name, value.type);

    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: 'Не удалось создать категорию: ' + e.message }, { status: 500 });
  }
}
