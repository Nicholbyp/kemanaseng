
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

type Theme = 'navy' | 'pink';
type Language = 'en' | 'id';

type AppContextType = {
  theme: Theme;
  toggle: () => void;
  language: Language;
  setLanguage: (language: Language) => void;
};

const Ctx = createContext<AppContextType>({
  theme: 'navy',
  toggle: () => {},
  language: 'en',
  setLanguage: () => {},
});

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>('navy');
  const [language, setLanguageState] = useState<Language>('en');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('ks-theme');
    const savedLanguage = localStorage.getItem('ks-language');

    if (savedTheme === 'navy' || savedTheme === 'pink') {
      setTheme(savedTheme);
    }

    if (savedLanguage === 'en' || savedLanguage === 'id') {
      setLanguageState(savedLanguage);
    }

    setReady(true);
  }, []);

  function toggle() {
    const next = theme === 'navy' ? 'pink' : 'navy';
    setTheme(next);
    localStorage.setItem('ks-theme', next);
  }

  function setLanguage(language: Language) {
    setLanguageState(language);
    localStorage.setItem('ks-language', language);
  }

  return (
    <Ctx.Provider
      value={{
        theme,
        toggle,
        language,
        setLanguage,
      }}
    >
      <div data-theme={theme} data-language={language}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

export const useTheme = () => useContext(Ctx);
