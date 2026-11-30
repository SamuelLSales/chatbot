import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Em desenvolvimento local (`npm run dev`), executa a própria Netlify Function
 * `netlify/functions/chat.ts` em `/api/chat` no lado do servidor (Node),
 * sem expor variáveis de ambiente ao navegador.
 * Em produção no Netlify, `netlify.toml` roteia `/api/*` para `/.netlify/functions/:splat`.
 */
function localNetlifyChatProxy(mode: string): Plugin {
  return {
    name: 'local-netlify-chat-proxy',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res, next) => {
        if (!req.url || req.url === '/' || req.url.startsWith('/?')) {
          try {
            // Recarrega .env a cada chamada em dev para refletir alterações sem reiniciar
            const env = loadEnv(mode, process.cwd(), '');
            for (const key of [
              'N8N_WEBHOOK_URL',
              'N8N_WEBHOOK_SECRET',
              'N8N_TIMEOUT_MS',
            ]) {
              if (env[key] !== undefined && env[key].trim() !== '') {
                process.env[key] = env[key];
              } else {
                delete process.env[key];
              }
            }

            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
            }
            const rawBody = Buffer.concat(chunks);

            const origin = `http://${req.headers.host ?? 'localhost:5173'}`;
            const headers = new Headers();
            for (const [key, value] of Object.entries(req.headers)) {
              if (Array.isArray(value)) {
                headers.set(key, value.join(', '));
              } else if (value !== undefined) {
                headers.set(key, value);
              }
            }

            const method = req.method ?? 'GET';
            const webRequest = new Request(`${origin}/api/chat`, {
              method,
              headers,
              body:
                method !== 'GET' && method !== 'HEAD' && rawBody.length > 0
                  ? rawBody
                  : undefined,
            });

            const mod = (await server.ssrLoadModule(
              '/netlify/functions/chat.ts',
            )) as { default: (request: Request) => Promise<Response> };

            const webResponse = await mod.default(webRequest);

            res.statusCode = webResponse.status;
            webResponse.headers.forEach((value, key) => {
              res.setHeader(key, value);
            });

            const responseBuffer = Buffer.from(await webResponse.arrayBuffer());
            res.end(responseBuffer);
            return;
          } catch (error) {
            console.error('[local-chat-proxy] Erro ao executar chat.ts:', error);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error: 'Erro interno ao executar o proxy local de chat.',
              }),
            );
            return;
          }
        }
        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localNetlifyChatProxy(mode)],
  server: {
    port: 5173,
  },
}));
