import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  base: '/rStats-Studio/',
  plugins: [vue()],
  build: { target: 'es2022', sourcemap: true, emptyOutDir: true },
});