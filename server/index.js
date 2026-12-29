// Servidor local. En Vercel se usa api/index.js.
import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import app from './app.js';

const dist = path.resolve('dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*ruta}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API de Parceras en http://localhost:${port}`));
