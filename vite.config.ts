import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { handleOpponent } from './server/opponent.js';

function duelServer(env: Record<string, string>): Plugin {
  const handler = (req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) =>
    void handleOpponent(req, res, env);
  return {
    name: 'duel-server',
    configureServer(server) {
      server.middlewares.use('/api/opponent', handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/opponent', handler);
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    duelServer({ ...loadEnv(mode, process.cwd(), 'OPENAI_'), ...process.env } as Record<string, string>),
  ],
  server: { port: 3000, host: '0.0.0.0' },
}));
