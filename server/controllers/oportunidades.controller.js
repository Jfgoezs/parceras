import { z } from 'zod';
import { ESTADOS_OPORTUNIDAD } from '../../shared/dominio.js';
import prisma from '../db.js';
import { obtenerParcera } from '../lib/acceso.js';
import { validarCatalogos } from '../lib/catalogos.js';
import { HttpError, aFecha, fechaSchema, hoy, idParam, serializar, texto } from '../lib/http.js';

const campos = z.object({
  tipo_oportunidad: z.string().min(1).max(50),
  descripcion: z.string().trim().min(1, 'La descripción es requerida').max(5000),
  estado: z.enum(ESTADOS_OPORTUNIDAD.map((e) => e.codigo)),
  origen: texto(500),
  fecha_registro: fechaSchema,
  fecha_cierre: fechaSchema.nullable(),
}).partial();

/** Una oportunidad cerrada siempre tiene fecha de cierre y una abierta nunca. */
function completar(datos) {
  const estado = datos.estado ?? 'pendiente';
  const fecha_registro = datos.fecha_registro ?? hoy();
  let fecha_cierre = null;
  if (estado === 'cerrada') fecha_cierre = datos.fecha_cierre ?? (hoy() < fecha_registro ? fecha_registro : hoy());
  if (fecha_cierre && fecha_cierre < fecha_registro) throw new HttpError(400, 'La fecha de cierre no puede ser anterior a la de registro');
  return {
    tipo_oportunidad: datos.tipo_oportunidad,
    descripcion: datos.descripcion,
    origen: datos.origen ?? null,
    estado,
    fecha_registro: aFecha(fecha_registro),
    fecha_cierre: aFecha(fecha_cierre),
  };
}

const revisarTipo = (valor, previo) => validarCatalogos([{ catalogo: 'tipo_oportunidad', etiqueta: 'Tipo de oportunidad', valor, previo }]);

async function obtenerOportunidad(user, idTexto) {
  const oportunidad = await prisma.oportunidades.findUnique({ where: { id: idParam(idTexto) } });
  if (!oportunidad) throw new HttpError(404, 'Oportunidad no encontrada');
  await obtenerParcera(user, oportunidad.parcera_documento, { paraEditar: true });
  return oportunidad;
}

export async function getOportunidadesByParcera(req, res) {
  const { documento } = await obtenerParcera(req.user, req.params.documento);
  const lista = await prisma.oportunidades.findMany({
    where: { parcera_documento: documento },
    orderBy: [{ fecha_registro: 'desc' }, { id: 'desc' }],
  });
  res.json(serializar(lista));
}

export async function createOportunidad(req, res) {
  const { documento } = await obtenerParcera(req.user, req.params.documento, { paraEditar: true });
  const datos = campos.required({ tipo_oportunidad: true, descripcion: true }).parse(req.body);
  await revisarTipo(datos.tipo_oportunidad);
  res.status(201).json(serializar(await prisma.oportunidades.create({ data: { ...completar(datos), parcera_documento: documento } })));
}

export async function updateOportunidad(req, res) {
  const previa = await obtenerOportunidad(req.user, req.params.id);
  const datos = campos.parse(req.body);
  if (!Object.keys(datos).length) throw new HttpError(400, 'No hay campos para actualizar');
  await revisarTipo(datos.tipo_oportunidad, previa.tipo_oportunidad);
  const data = completar({ ...serializar(previa), ...datos });
  res.json(serializar(await prisma.oportunidades.update({ where: { id: previa.id }, data })));
}

export async function deleteOportunidad(req, res) {
  const { id } = await obtenerOportunidad(req.user, req.params.id);
  await prisma.oportunidades.delete({ where: { id } });
  res.status(204).end();
}
