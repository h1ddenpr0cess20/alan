import basicSsl from '@vitejs/plugin-basic-ssl';
import { defineConfig, loadEnv } from 'vite';

import { createApiMiddleware } from './src/server/api.js';
import { loadConfig } from './src/server/config.js';
import { CERT_DIR } from './src/server/tls.js';

function alanApi(env) {
  const config = loadConfig({ ...process.env, ...env });
  return {
    name: 'alan-api',
    configureServer(server) {
      server.middlewares.use(createApiMiddleware(config));
      if (!config.apiKey) {
        server.config.logger.warn('OPENAI_API_KEY is not set — /api/* will fail until it is.');
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const lan = mode === 'lan';

  return {
    plugins: [alanApi(env), ...(lan ? [basicSsl({ certDir: CERT_DIR })] : [])],
    server: {
      port: Number(env.PORT) || 5173,
      /** The network only for `dev:lan`; plain `dev` stays on this machine. */
      host: lan,
    },
    build: {
      target: 'es2022',
      sourcemap: true,
      chunkSizeWarningLimit: 800,
    },
  };
});
