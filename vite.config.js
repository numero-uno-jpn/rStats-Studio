import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { accountPagesPlugin } from './scripts/account-pages.js';
import { landingPagesPlugin } from './scripts/landing-pages.js';
import { thirdPartyLicensesPlugin } from './scripts/third-party-licenses.js';

// Development server only: the server of the licences answers the published address, not this one, so it is asked from here.
const licenseRelay = {
  name: 'license-relay',
  apply: 'serve',
  configureServer({ middlewares }) {
    middlewares.use('/__license', async (request, response) => {
      let status = 502;
      let text = '{"error":"network"}';
      try {
        const parts = [];
        for await (const part of request) parts.push(part);
        const action = new URL(request.url, 'http://local').searchParams.get('action') ?? '';
        const answer = await fetch(`https://api.emuyn.net/rstats/license.php?action=${encodeURIComponent(action)}`, {
          method: 'POST', headers: { origin: 'https://rstats-studio.emuyn.net', 'content-type': 'application/json' }, body: Buffer.concat(parts),
        });
        text = await answer.text();
        status = answer.status;
      } catch (error) { console.warn('license-relay:', error.message); }
      response.writeHead(status, { 'content-type': 'application/json' });
      response.end(text);
    });
  },
};

export default defineConfig({
  base: '/',
  plugins: [vue(), tailwindcss(), thirdPartyLicensesPlugin(), accountPagesPlugin(), landingPagesPlugin(), licenseRelay],
  server: { port: 8770, strictPort: true },
  worker: { format: 'es' },
  build: { target: 'es2022', sourcemap: true, emptyOutDir: true },
});