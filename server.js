import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable('x-powered-by');

app.get('/api/health', (_req, res) => res.json({ ok: true, mode: 'local-offline' }));

const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir, { index: false, maxAge: '1h' }));
app.get(/^(?!\/api\/).*/, (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const startPort = Number(process.env.PORT || 8080);

function listen(port, attemptsLeft = 10) {
  const server = http.createServer(app);
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && attemptsLeft > 0) {
      console.warn(`A porta ${port} já está em uso. A tentar a porta ${port + 1}...`);
      listen(port + 1, attemptsLeft - 1);
      return;
    }
    console.error('Erro ao iniciar o servidor:', err.message);
    process.exit(1);
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`Descontos Prime PT (modo local educativo) em http://localhost:${port}`);
    console.log('Pressiona Ctrl+C para parar.');
  });
}

listen(startPort);
