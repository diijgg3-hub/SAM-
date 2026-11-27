import { createContext, useContext, useEffect, useState } from 'https://esm.sh/react@19.1.0';
import { html } from './html.js';

const AppSettingsContext = createContext(null);

function getInitialLang() {
  try {
    const saved = localStorage.getItem('qaimati_lang');
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'ar';
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('qaimati_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore
  }
  return 'light';
}

export function AppSettingsProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLang);
  const [theme, setThemeState] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('qaimati_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('qaimati_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setLang = (next) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const setTheme = (next) => setThemeState(next);
  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));

  return html`
    <${AppSettingsContext.Provider} value=${{ lang, setLang, toggleLang, theme, setTheme, toggleTheme }}>
      ${children}
    </${AppSettingsContext.Provider}>
  `;
}

export function useAppSettings() {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) {
    throw new Error('useAppSettings must be used inside AppSettingsProvider');
  }
  return ctx;
}
