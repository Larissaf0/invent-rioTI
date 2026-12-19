import { defineConfig, loadEnv, type Plugin } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

// Variáveis do Firebase: cadastre no Vercel (Settings → Environment Variables)
// ou num arquivo .env.local (que não vai para o GitHub).
const VARIAVEIS: Record<string, string> = {
  __FIREBASE_API_KEY__: 'VITE_FIREBASE_API_KEY',
  __FIREBASE_AUTH_DOMAIN__: 'VITE_FIREBASE_AUTH_DOMAIN',
  __FIREBASE_PROJECT_ID__: 'VITE_FIREBASE_PROJECT_ID',
  __FIREBASE_STORAGE_BUCKET__: 'VITE_FIREBASE_STORAGE_BUCKET',
  __FIREBASE_MESSAGING_SENDER_ID__: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  __FIREBASE_APP_ID__: 'VITE_FIREBASE_APP_ID',
};
const ARQUIVO = 'js/00-firebase.js';

function firebaseEnv(env: Record<string, string>): Plugin {
  const substituir = (codigo: string): string => {
    const faltando = Object.values(VARIAVEIS).filter(v => !env[v]);
    if (faltando.length) {
      throw new Error(`Variáveis do Firebase não definidas: ${faltando.join(', ')}. Cadastre no Vercel (Settings → Environment Variables) ou em .env.local.`);
    }
    return Object.entries(VARIAVEIS).reduce((c, [marca, nome]) => c.split(marca).join(env[nome]), codigo);
  };
  return {
    name: 'firebase-env',
    // Desenvolvimento local: entrega o arquivo já com as variáveis preenchidas
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || !req.url.startsWith('/' + ARQUIVO)) return next();
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.end(substituir(fs.readFileSync(path.resolve('public', ARQUIVO), 'utf8')));
      });
    },
    // Build (Vercel): grava as chaves só no arquivo gerado em dist/, nunca no código-fonte
    closeBundle() {
      const destino = path.resolve('dist', ARQUIVO);
      if (!fs.existsSync(destino)) return;
      fs.writeFileSync(destino, substituir(fs.readFileSync(destino, 'utf8')));
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env } as Record<string, string>;
  return {
    server: { host: '0.0.0.0', port: 3000 },
    preview: { host: '0.0.0.0', port: 3000 },
    build: { outDir: 'dist' },
    plugins: [firebaseEnv(env)],
  };
});
