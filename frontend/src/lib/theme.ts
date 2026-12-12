import { useCallback, useState } from 'react';

type Theme = 'light' | 'dark';
const KEY = 'eventora-theme';

const readTheme = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

/**
 * Day / night mode. Follows the system setting until the person picks one;
 * only an explicit choice is remembered.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme);

  const toggle = useCallback(() => {
    const next: Theme = readTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable: choice lasts for this page view */
    }
    setTheme(next);
  }, []);

  return { theme, toggle };
}
