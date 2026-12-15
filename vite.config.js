import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  base: '/rStats-Studio/',
  plugins: [vue()],
  server: { port: 8770, strictPort: true },
  build: { target: 'es2022', sourcemap: true, emptyOutDir: true },
});