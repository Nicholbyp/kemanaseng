import type { Metadata } from 'next';
// @ts-expect-error Next.js handles global CSS imports at build time.
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: 'kemanaseng? — a little collection',
  description: 'A collection of places, food, drinks, and little moments.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
