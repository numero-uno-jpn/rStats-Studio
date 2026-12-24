import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { thirdPartyLicensesPlugin } from './scripts/third-party-licenses.js';

export default defineConfig({
  base: '/rStats-Studio/',
  plugins: [vue(), tailwindcss(), thirdPartyLicensesPlugin()],
  server: { port: 8770, strictPort: true },
  worker: { format: 'es' },
  build: { target: 'es2022', sourcemap: true, emptyOutDir: true },
});