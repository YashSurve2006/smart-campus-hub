import { useEffect } from 'react';

export function ThemeSync() {
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
  }, []);

  return null;
}
