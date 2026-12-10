import type { Metadata } from 'next';
// @ts-ignore - Next.js provides the CSS module typings for this side-effect import.
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
export const metadata:Metadata={title:'kemanaseng? — a little collection',description:'A collection of places, food, drinks, and little moments.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><ThemeProvider>{children}</ThemeProvider></body></html>}
