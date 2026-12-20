import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: 'Zen-Money',
  description: 'Учёт доходов и расходов на Next.js',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <header className="topbar">
          <Link href="/" className="logo">Zen-Money</Link>
          <nav>
            <Link href="/">Операции</Link>
            <Link href="/add">Добавить</Link>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
