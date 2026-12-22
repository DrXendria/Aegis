import { useSyncExternalStore } from 'react';

const pref = 'aegis_appearance';
const media = window.matchMedia('(prefers-color-scheme: dark)');
const read = () => localStorage.getItem(pref) || 'system';
function apply() {
  const theme = read();
  document.documentElement.dataset.theme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
}
apply();
media.addEventListener('change', apply);

function subscribe(listener: () => void) {
  window.addEventListener('aegis-appearance', listener);
  return () => window.removeEventListener('aegis-appearance', listener);
}

export function useAppearance() {
  return useSyncExternalStore(subscribe, read);
}

export function setAppearance(theme: string) {
  localStorage.setItem(pref, theme);
  apply();
  window.dispatchEvent(new Event('aegis-appearance'));
}
