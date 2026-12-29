import prisma from '../db.js';
import { alcance } from '../lib/acceso.js';
import { serializar } from '../lib/http.js';

const RECIENTES = 5;

export async function getDashboard(req, res) {
  const visibles = { ...alcance(req.user), archivada_at: null };
  const deVisibles = { parceras: visibles };
  const consulta = (extra = {}) => ({
    where: { ...deVisibles, ...extra },
    take: RECIENTES,
    include: { parceras: { select: { nombre_completo: true } } },
  });

  const [parceras, caracterizaciones, seguimientos, oportunidades, nuevas, acompanamientos, abiertas, cerradas] = await Promise.all([
    prisma.parceras.count({ where: visibles }),
    prisma.caracterizacion.count({ where: deVisibles }),
    prisma.seguimientos.count({ where: deVisibles }),
    prisma.oportunidades.count({ where: { ...deVisibles, estado: { not: 'cerrada' } } }),
    prisma.parceras.findMany({ where: visibles, take: RECIENTES, orderBy: { created_at: 'desc' } }),
    prisma.seguimientos.findMany({ ...consulta(), orderBy: { created_at: 'desc' } }),
    prisma.oportunidades.findMany({ ...consulta({ estado: { not: 'cerrada' } }), orderBy: { created_at: 'desc' } }),
    prisma.oportunidades.findMany({ ...consulta({ estado: 'cerrada' }), orderBy: { updated_at: 'desc' } }),
  ]);

  const evento = (texto, seccion, id) => (r) => ({
    id: `${id}-${r.id ?? r.documento}`,
    texto,
    detalle: r.parceras?.nombre_completo ?? r.nombre_completo,
    fecha: id === 'cierre' ? r.updated_at : r.created_at,
    ruta: `/${seccion}/${r.parcera_documento ?? r.documento}`,
  });
  const actividad = [
    ...nuevas.map(evento('Nueva parcera registrada', 'caracterizacion', 'parcera')),
    ...acompanamientos.map(evento('Seguimiento registrado', 'seguimientos', 'seguimiento')),
    ...abiertas.map(evento('Oportunidad registrada', 'oportunidades', 'oportunidad')),
    ...cerradas.map(evento('Oportunidad cerrada', 'oportunidades', 'cierre')),
  ].sort((a, b) => b.fecha - a.fecha).slice(0, RECIENTES);

  res.json(serializar({ stats: { parceras, caracterizaciones, seguimientos, oportunidades }, actividad }));
}
