import prisma from '../db.js';
import { HttpError, hoy } from './http.js';

// Rango reservado para las parceras ficticias que crean los scripts de prisma/seed-*.js
export const DEMO_DESDE = '1090000001';
export const DEMO_HASTA = '1090000199';

/**
 * Adelanta las fechas de los datos ficticios para que la demo siempre parezca reciente:
 * el último seguimiento queda en ayer. Repetirlo el mismo día no cambia nada.
 */
export const actualizarFechasDemo = () =>
  prisma.$transaction(async (tx) => {
    const [{ dias }] = await tx.$queryRaw`
      SELECT (${hoy()}::date - 1) - MAX(fecha_acompanamiento) AS dias FROM seguimientos
      WHERE parcera_documento BETWEEN ${DEMO_DESDE} AND ${DEMO_HASTA}`;
    if (!(dias > 0)) return 0;
    await tx.$executeRaw`UPDATE parceras SET created_at = created_at + make_interval(days => ${dias}::int) WHERE documento BETWEEN ${DEMO_DESDE} AND ${DEMO_HASTA}`;
    await tx.$executeRaw`UPDATE seguimientos SET fecha_acompanamiento = fecha_acompanamiento + ${dias}::int, created_at = created_at + make_interval(days => ${dias}::int) WHERE parcera_documento BETWEEN ${DEMO_DESDE} AND ${DEMO_HASTA}`;
    await tx.$executeRaw`UPDATE oportunidades SET fecha_registro = fecha_registro + ${dias}::int, fecha_cierre = fecha_cierre + ${dias}::int, created_at = created_at + make_interval(days => ${dias}::int) WHERE parcera_documento BETWEEN ${DEMO_DESDE} AND ${DEMO_HASTA}`;
    return dias;
  });

/** La llama a diario el cron de Vercel. Sin CRON_SECRET la ruta no existe. */
export async function cronDemo(req, res) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || req.headers.authorization !== `Bearer ${secreto}`) throw new HttpError(404, 'Ruta no encontrada');
  res.json({ dias: await actualizarFechasDemo() });
}
