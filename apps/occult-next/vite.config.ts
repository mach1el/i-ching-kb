import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };
export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [tailwindcss(), sveltekit({ adapter: adapter({ fallback: '404.html' }), preprocess: vitePreprocess() })],
  resolve: { alias: { '@': fileURLToPath(new URL('../../src', import.meta.url)) } },
  server: { port: 5175, strictPort: true, fs: { allow: ['../..'] }, proxy: { '/api': process.env.OCCULT_API_PROXY ?? 'http://localhost:8000', '/health': process.env.OCCULT_API_PROXY ?? 'http://localhost:8000' } },
  test: { include: ['tests/**/*.unit.ts'], environment: 'node' }
});
