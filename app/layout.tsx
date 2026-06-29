import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Nursery Log',
  description: 'Teacher and parent nursery day log',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
