import express from 'express';
import prisma from './db.js';
import { getDashboard } from './controllers/dashboard.controller.js';
import { cronDemo } from './lib/demo.js';
import { manejarErrores, noEncontrado } from './lib/http.js';
import { authRequired, bloquearSoloLectura } from './middlewares/auth.middleware.js';
import authRoutes from './routes/auth.routes.js';
import caracterizacionRoutes from './routes/caracterizacion.routes.js';
import catalogosRoutes from './routes/catalogos.routes.js';
import oportunidadesRoutes from './routes/oportunidades.routes.js';
import parcerasRoutes from './routes/parceras.routes.js';
import psicologosRoutes from './routes/psicologos.routes.js';
import seguimientosRoutes from './routes/seguimientos.routes.js';

const app = express();
app.disable('x-powered-by');
if (process.env.VERCEL) app.set('trust proxy', 1);
app.use(express.json({ limit: '200kb' }));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store'); // las respuestas contienen datos personales
  next();
});

app.get('/api/health', async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ status: 'OK' });
});
app.use('/api/auth', authRoutes);
app.get('/api/cron/demo', cronDemo);

// Todo lo que sigue exige sesión
app.use('/api', authRequired, bloquearSoloLectura);
app.get('/api/dashboard', getDashboard);
app.use('/api/catalogos', catalogosRoutes);
app.use('/api/psicologos', psicologosRoutes);
app.use('/api/parceras', parcerasRoutes);
app.use('/api/caracterizacion', caracterizacionRoutes);
app.use('/api/seguimientos', seguimientosRoutes);
app.use('/api/oportunidades', oportunidadesRoutes);

app.use('/api', noEncontrado);
app.use(manejarErrores);

export default app;
