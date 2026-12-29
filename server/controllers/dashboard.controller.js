import { RIESGOS } from '../../shared/dominio.js';
import prisma from '../db.js';
import { alcance } from '../lib/acceso.js';
import { hoy, serializar } from '../lib/http.js';
import { alertas, inicioDePanel, porMes, porRiesgo } from '../lib/panel.js';

const RECIENTES = 5;
const CAMPOS_SEGUIMIENTO = { parcera_documento: true, fecha_acompanamiento: true, ...Object.fromEntries(RIESGOS.map((r) => [r.campo, true])) };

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
    prisma.oportunidades.findMany({ ...consulta({ estado: 'cerrada' }), orderBy: { fecha_cierre: 'desc' } }),
  ]);

  const evento = (texto, seccion, id) => (r) => ({
    id: `${id}-${r.id ?? r.documento}`,
    texto,
    detalle: r.parceras?.nombre_completo ?? r.nombre_completo,
    fecha: id === 'cierre' ? (r.fecha_cierre ?? r.updated_at) : r.created_at,
    ruta: `/${seccion}/${r.parcera_documento ?? r.documento}`,
  });
  const actividad = [
    ...nuevas.map(evento('Nueva parcera registrada', 'parceras', 'parcera')),
    ...acompanamientos.map(evento('Seguimiento registrado', 'seguimientos', 'seguimiento')),
    ...abiertas.map(evento('Oportunidad registrada', 'oportunidades', 'oportunidad')),
    ...cerradas.map(evento('Oportunidad cerrada', 'oportunidades', 'cierre')),
  ].sort((a, b) => b.fecha - a.fecha).slice(0, RECIENTES);

  const fechaHoy = hoy();
  const [activas, ultimos, delPeriodo, comunas, estados] = await Promise.all([
    prisma.parceras.findMany({ where: visibles, select: { documento: true, nombre_completo: true, comuna: true, created_at: true } }),
    prisma.seguimientos.findMany({ where: deVisibles, distinct: ['parcera_documento'], orderBy: [{ parcera_documento: 'asc' }, { fecha_acompanamiento: 'desc' }, { id: 'desc' }], select: CAMPOS_SEGUIMIENTO }),
    prisma.seguimientos.findMany({ where: { ...deVisibles, fecha_acompanamiento: { gte: inicioDePanel(fechaHoy) } }, select: CAMPOS_SEGUIMIENTO }),
    prisma.parceras.groupBy({ by: ['comuna'], where: visibles, _count: true, orderBy: { _count: { comuna: 'desc' } } }),
    prisma.oportunidades.groupBy({ by: ['estado'], where: deVisibles, _count: true }),
  ]);

  res.json(serializar({
    stats: { parceras, caracterizaciones, seguimientos, oportunidades },
    actividad,
    alertas: alertas(activas, ultimos, fechaHoy),
    graficas: {
      meses: porMes(delPeriodo, fechaHoy),
      riesgos: porRiesgo(delPeriodo, fechaHoy),
      comunas: comunas.map((c) => ({ comuna: c.comuna, total: c._count })).sort((a, b) => b.total - a.total),
      estados: estados.map((e) => ({ estado: e.estado, total: e._count })),
    },
  }));
}
