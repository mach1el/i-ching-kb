export type Appearance = 'system' | 'dark' | 'light';
export const THEME_KEY = 'occult-next.theme';
export function effectiveTheme(value: Appearance, prefersLight: boolean): 'dark' | 'light' {
  return value === 'system' ? (prefersLight ? 'light' : 'dark') : value;
}
export function readAppearance(storage: Pick<Storage, 'getItem'>): Appearance {
  try { const value = storage.getItem(THEME_KEY); return value === 'light' || value === 'dark' ? value : 'system'; } catch { return 'system'; }
}
export function saveAppearance(storage: Pick<Storage, 'setItem' | 'removeItem'>, value: Appearance): void {
  try { if (value === 'system') storage.removeItem(THEME_KEY); else storage.setItem(THEME_KEY, value); } catch { /* storage may be unavailable */ }
}
