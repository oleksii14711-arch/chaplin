import './globals.css';
import type { Metadata } from 'next';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';

export const metadata: Metadata = {
  title: {
    default: 'CHAPLIN — кінотеатри Долина, Моршин, Стрий',
    template: '%s | CHAPLIN',
  },
  description:
    'Афіша і онлайн-квитки мережі CHAPLIN у Долині, Моршині та Стрию.',
  openGraph: {
    title: 'CHAPLIN',
    description: 'Мережа кінотеатрів CHAPLIN',
    locale: 'uk_UA',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="min-h-screen bg-neutral-950 text-neutral-100">
        <Header />
        <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
