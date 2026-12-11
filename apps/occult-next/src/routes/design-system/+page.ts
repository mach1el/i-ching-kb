import { error } from '@sveltejs/kit';
export const prerender = false;
export function load() {
  if (!import.meta.env.DEV && import.meta.env.VITE_ENABLE_DESIGN_SYSTEM !== 'true') error(404, 'Not found');
}
