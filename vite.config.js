import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({build:{rollupOptions:{input:{session01:fileURLToPath(new URL('./index.html',import.meta.url)),session02:fileURLToPath(new URL('./session02.html',import.meta.url)),session03:fileURLToPath(new URL('./session03.html',import.meta.url)),session04:fileURLToPath(new URL('./session04.html',import.meta.url)),session05:fileURLToPath(new URL('./session05.html',import.meta.url)),session06:fileURLToPath(new URL('./session06.html',import.meta.url))}}}});
