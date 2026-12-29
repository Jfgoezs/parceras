import path from 'node:path';
import { handleUpload } from '@vercel/blob/client';
import { z } from 'zod';
import { MAX_EVIDENCIA_BYTES, RIESGOS, TIPOS_EVIDENCIA } from '../../shared/dominio.js';
import prisma from '../db.js';
import { obtenerParcera } from '../lib/acceso.js';
import { borrarArchivo, enviarArchivo, guardarLocal, metadatosBlob, modoAlmacenamiento, prefijoBlob, tipoDeArchivo } from '../lib/almacenamiento.js';
import { HttpError, aFecha, fechaSchema, hoy, idParam, serializar, texto } from '../lib/http.js';

const banderas = [...RIESGOS.map((r) => r.campo), 'ninguna'];
const esquema = z.object({
  profesional_psicosocial: texto(200),
  fecha_acompanamiento: fechaSchema,
  duracion_minutos: z.number().int().min(0).max(480).nullable(),
  familia_sin_comida_30dias: z.boolean(),
  ...Object.fromEntries(banderas.map((b) => [b, z.boolean()])),
}).partial();

// La ruta interna del archivo no sale de la API.
const conEvidencias = {
  seguimiento_evidencias: { select: { id: true, nombre_original: true, tipo_mime: true, tamanio_bytes: true, created_at: true }, orderBy: { id: 'asc' } },
};
const presentar = ({ seguimiento_evidencias: evidencias = [], ...seguimiento }) => serializar({ ...seguimiento, evidencias });

function revisarRiesgos(datos) {
  if (datos.ninguna && RIESGOS.some((r) => datos[r.campo])) throw new HttpError(400, '"Ninguna" no se puede combinar con otros factores de riesgo');
}

async function obtenerSeguimiento(user, idTexto, opciones) {
  const seguimiento = await prisma.seguimientos.findUnique({ where: { id: idParam(idTexto) }, include: conEvidencias });
  if (!seguimiento) throw new HttpError(404, 'Seguimiento no encontrado');
  await obtenerParcera(user, seguimiento.parcera_documento, opciones);
  return seguimiento;
}

async function obtenerEvidencia(user, idTexto, opciones) {
  const evidencia = await prisma.seguimiento_evidencias.findUnique({ where: { id: idParam(idTexto) } });
  if (!evidencia) throw new HttpError(404, 'Evidencia no encontrada');
  await obtenerSeguimiento(user, evidencia.seguimiento_id.toString(), opciones);
  return evidencia;
}

export async function getSeguimientosByParcera(req, res) {
  const { documento } = await obtenerParcera(req.user, req.params.documento);
  const lista = await prisma.seguimientos.findMany({
    where: { parcera_documento: documento },
    include: conEvidencias,
    orderBy: [{ fecha_acompanamiento: 'desc' }, { id: 'desc' }],
  });
  res.json(lista.map(presentar));
}

export async function getSeguimientoById(req, res) {
  res.json(presentar(await obtenerSeguimiento(req.user, req.params.id)));
}

export async function createSeguimiento(req, res) {
  const { documento } = await obtenerParcera(req.user, req.params.documento, { paraEditar: true });
  const datos = esquema.parse(req.body);
  revisarRiesgos(datos);
  const creado = await prisma.seguimientos.create({
    data: { ...datos, parcera_documento: documento, fecha_acompanamiento: aFecha(datos.fecha_acompanamiento ?? hoy()) },
  });
  res.status(201).json(presentar(creado));
}

export async function updateSeguimiento(req, res) {
  const previo = await obtenerSeguimiento(req.user, req.params.id, { paraEditar: true });
  const datos = esquema.parse(req.body);
  if (!Object.keys(datos).length) throw new HttpError(400, 'No hay campos para actualizar');
  revisarRiesgos({ ...previo, ...datos });
  if (datos.fecha_acompanamiento) datos.fecha_acompanamiento = aFecha(datos.fecha_acompanamiento);
  res.json(presentar(await prisma.seguimientos.update({ where: { id: previo.id }, data: datos, include: conEvidencias })));
}

export async function deleteSeguimiento(req, res) {
  const { id } = await obtenerSeguimiento(req.user, req.params.id, { paraEditar: true });
  const evidencias = await prisma.seguimiento_evidencias.findMany({ where: { seguimiento_id: id } });
  await prisma.seguimientos.delete({ where: { id } });
  await Promise.allSettled(evidencias.map((e) => borrarArchivo(e.ruta_archivo)));
  res.status(204).end();
}

// --- Evidencias ---

export const getAlmacenamiento = (req, res) => res.json({ modo: modoAlmacenamiento() });

/** Desarrollo: el archivo llega a la API y se guarda en disco. */
export async function addEvidencia(req, res) {
  if (modoAlmacenamiento() !== 'local') throw new HttpError(503, 'El almacenamiento de archivos no está configurado');
  const { id } = await obtenerSeguimiento(req.user, req.params.id, { paraEditar: true });
  if (!req.file) throw new HttpError(400, 'Archivo no proporcionado');
  const { originalname, mimetype, size } = req.file;
  const evidencia = await prisma.seguimiento_evidencias.create({
    data: { seguimiento_id: id, ruta_archivo: await guardarLocal(req.file), nombre_original: originalname.slice(-255), tipo_mime: mimetype, tamanio_bytes: size },
  });
  const { ruta_archivo: _, ...publica } = evidencia;
  res.status(201).json(serializar(publica));
}

/** Producción, paso 1: autoriza al navegador a subir directo a Vercel Blob (evita el límite de tamaño de las funciones). */
export async function autorizarSubida(req, res) {
  const { id } = await obtenerSeguimiento(req.user, req.params.id, { paraEditar: true });
  if (modoAlmacenamiento() !== 'blob') throw new HttpError(503, 'El almacenamiento de archivos no está configurado');
  if (req.body?.type !== 'blob.generate-client-token') throw new HttpError(400, 'Solicitud no válida');
  res.json(await handleUpload({
    body: req.body,
    request: req,
    onBeforeGenerateToken: async (pathname) => {
      const tipo = tipoDeArchivo(pathname);
      if (!tipo || path.posix.normalize(pathname) !== pathname || !pathname.startsWith(prefijoBlob(id))) throw new HttpError(400, 'Archivo no permitido');
      return { allowedContentTypes: [tipo], maximumSizeInBytes: MAX_EVIDENCIA_BYTES, addRandomSuffix: true };
    },
  }));
}

/** Producción, paso 2: registra el archivo ya subido con los datos reales que reporta Blob. */
export async function registrarSubida(req, res) {
  const { id } = await obtenerSeguimiento(req.user, req.params.id, { paraEditar: true });
  if (modoAlmacenamiento() !== 'blob') throw new HttpError(503, 'El almacenamiento de archivos no está configurado');
  const { pathname, nombre } = z.object({ pathname: z.string().max(400), nombre: z.string().min(1).max(255) }).parse(req.body);
  if (!pathname.startsWith(prefijoBlob(id))) throw new HttpError(400, 'Archivo no permitido');
  const ruta = `blob:${pathname}`;
  if (await prisma.seguimiento_evidencias.findFirst({ where: { ruta_archivo: ruta } })) throw new HttpError(409, 'El archivo ya está registrado');
  const { contentType, size } = await metadatosBlob(pathname);
  if (!Object.values(TIPOS_EVIDENCIA).includes(contentType)) throw new HttpError(400, 'Tipo de archivo no permitido');
  const { ruta_archivo: _, ...publica } = await prisma.seguimiento_evidencias.create({
    data: { seguimiento_id: id, ruta_archivo: ruta, nombre_original: nombre, tipo_mime: contentType, tamanio_bytes: size },
  });
  res.status(201).json(serializar(publica));
}

export async function downloadEvidencia(req, res) {
  await enviarArchivo(await obtenerEvidencia(req.user, req.params.id), res);
}

export async function deleteEvidencia(req, res) {
  const evidencia = await obtenerEvidencia(req.user, req.params.id, { paraEditar: true });
  await prisma.seguimiento_evidencias.delete({ where: { id: evidencia.id } });
  await borrarArchivo(evidencia.ruta_archivo).catch((error) => console.error('No se pudo borrar el archivo:', error.message));
  res.status(204).end();
}
