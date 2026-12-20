import Database from 'better-sqlite3';
import path from 'path';

// Одно соединение на весь процесс. В dev-режиме Next.js перезагружает модули,
// поэтому кладём соединение в globalThis, чтобы не открывать базу заново.
// На Vercel файловая система доступна для записи только в /tmp.
const DB_PATH = process.env.VERCEL
  ? '/tmp/database.sqlite'
  : path.join(process.cwd(), 'database.sqlite');

function createDb() {
  const db = new Database(DB_PATH);
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      comment TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);

  // Стартовые категории — только если таблица пустая
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM categories').get();
  if (n === 0) {
    const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
    insert.run('Еда', 'expense');
    insert.run('Транспорт', 'expense');
    insert.run('Зарплата', 'income');
  }

  return db;
}

const db = globalThis.__zenDb ?? (globalThis.__zenDb = createDb());

export default db;
