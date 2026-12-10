
'use client';

import Link from 'next/link';
import { Heart, Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export default function Header() {
  const { theme, toggle, language, setLanguage } = useTheme();

  return (
    <header className="header">
      
<div className="brand">
  <Link
    href="/admin/login"
    className="brand-mark"
    aria-label="Admin Login"
    title="Admin Login"
    style={{ color: 'white', textDecoration: 'none' }}
  >
    <Heart size={27} fill="currentColor" />
  </Link>

  <Link
    href="/"
    className="brand-text"
    style={{ textDecoration: 'none', color: 'inherit' }}
  >
    <strong>kemanaseng?</strong>
    <small>our little collection</small>
  </Link>
</div>


      <div className="header-actions">
        <button
          className="icon-button theme-switch"
          onClick={toggle}
          aria-label={
            theme === 'navy'
              ? 'Switch to daytime theme'
              : 'Switch to nighttime theme'
          }
          title={theme === 'navy' ? 'Soft Pink mode' : 'Navy mode'}
        >
          {theme === 'navy' ? (
            <Moon size={19} />
          ) : (
            <Sun size={19} />
          )}
        </button>

        <div className="lang">
          <button
            className={language === 'en' ? 'selected' : ''}
            onClick={() => setLanguage('en')}
          >
            EN
          </button>

          <span>/</span>

          <button
            className={language === 'id' ? 'selected' : ''}
            onClick={() => setLanguage('id')}
          >
            ID
          </button>
        </div>
      </div>
    </header>
  );
}
