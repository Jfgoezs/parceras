import { z } from 'zod';
import { CATALOGOS } from '../../shared/dominio.js';
import prisma from '../db.js';
import { HttpError, idParam } from '../lib/http.js';

const COLORES = ['default', 'magenta', 'red', 'volcano', 'orange', 'gold', 'lime', 'green', 'cyan', 'blue', 'geekblue', 'purple'];
const editar = z.object({
  etiqueta: z.string().trim().min(1, 'La etiqueta es requerida').max(200),
  color: z.enum(COLORES).nullable(),
  orden: z.number().int().min(0).max(9999),
  activo: z.boolean(),
}).partial();
const crear = editar.required({ etiqueta: true }).extend({
  catalogo: z.enum(Object.keys(CATALOGOS), 'Catálogo no válido'),
  codigo: z.string().trim().regex(/^[A-Za-z0-9_]{1,20}$/, 'Usa hasta 20 letras, números o guion bajo'),
});

const publico = { id: true, catalogo: true, codigo: true, etiqueta: true, color: true, orden: true, activo: true };

/** Incluye los inactivos para poder mostrar la etiqueta de registros antiguos. */
export async function getCatalogos(req, res) {
  const items = await prisma.catalogo_items.findMany({ select: publico, orderBy: [{ orden: 'asc' }, { etiqueta: 'asc' }] });
  res.json(Object.fromEntries(Object.keys(CATALOGOS).map((nombre) => [nombre, items.filter((i) => i.catalogo === nombre)])));
}

export async function createItem(req, res) {
  const datos = crear.parse(req.body);
  const { catalogo, codigo } = datos;
  if (await prisma.catalogo_items.findUnique({ where: { catalogo_codigo: { catalogo, codigo } } })) {
    throw new HttpError(409, 'Ese código ya existe en el catálogo');
  }
  if (datos.orden === undefined) {
    const { _max } = await prisma.catalogo_items.aggregate({ where: { catalogo }, _max: { orden: true } });
    datos.orden = (_max.orden ?? 0) + 10;
  }
  res.status(201).json(await prisma.catalogo_items.create({ data: datos, select: publico }));
}

/** El código no se puede cambiar porque los registros guardados lo usan. */
export async function updateItem(req, res) {
  const datos = editar.parse(req.body);
  if (!Object.keys(datos).length) throw new HttpError(400, 'No hay campos para actualizar');
  res.json(await prisma.catalogo_items.update({ where: { id: Number(idParam(req.params.id)) }, data: datos, select: publico }));
}

/** Desactivar en vez de borrar conserva las etiquetas de los registros existentes. */
export async function deactivateItem(req, res) {
  await prisma.catalogo_items.update({ where: { id: Number(idParam(req.params.id)) }, data: { activo: false } });
  res.status(204).end();
}
