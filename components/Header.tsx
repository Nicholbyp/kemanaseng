
'use client';

import Link from 'next/link';
import { Heart, Moon, Sun, LogOut } from 'lucide-react';
import { useTheme } from './ThemeProvider';

type HeaderProps = {
  onLogout?: () => void;
};

export default function Header({ onLogout }: HeaderProps) {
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
          aria-label="Toggle theme"
          type="button"
        >
          {theme === 'navy' ? <Moon size={19} /> : <Sun size={19} />}
        </button>

        <div className="lang">
          <button
            className={language === 'en' ? 'selected' : ''}
            onClick={() => setLanguage('en')}
            type="button"
          >
            EN
          </button>

          <span>/</span>

          <button
            className={language === 'id' ? 'selected' : ''}
            onClick={() => setLanguage('id')}
            type="button"
          >
            ID
          </button>
        </div>

        {onLogout && (
          <button
            className="header-logout"
            onClick={onLogout}
            type="button"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={17} />
          </button>
        )}
      </div>
    </header>
  );
}