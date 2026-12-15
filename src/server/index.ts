import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { usageRouter } from './routes/usage.js';

const app = express();
const port = Number(process.env.PORT ?? 3001);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/usage', usageRouter);

// Resolves to dist/client after a build. In development there is no
// index.html at this path, so Vite alone serves the frontend.
const clientDir = fileURLToPath(new URL('../client/', import.meta.url));
if (existsSync(`${clientDir}index.html`)) {
  app.use(express.static(clientDir));
}

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Server listening on http://localhost:${port}`);
});
