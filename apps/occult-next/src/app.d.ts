import type { Appearance } from './lib/theme/theme';
declare global {
  const __APP_VERSION__: string;
  interface Window {
    occultAppearance: {
      get(): Appearance;
      set(value: Appearance): void;
      subscribe(listener: (value: Appearance, effective: 'dark' | 'light') => void): () => void;
    };
  }
}
export {};
