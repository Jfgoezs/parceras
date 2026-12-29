// Evidencias: Vercel Blob privado en producción, disco local en desarrollo.
import { createReadStream } from 'node:fs';
import { mkdir, stat, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { del, get, head } from '@vercel/blob';
import { TIPOS_EVIDENCIA } from '../../shared/dominio.js';
import { HttpError } from './http.js';

const CARPETA = path.resolve(process.env.UPLOADS_DIR || 'uploads');

export function modoAlmacenamiento() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return 'blob';
  return process.env.VERCEL ? 'no_configurado' : 'local';
}

export const tipoDeArchivo = (nombre) => TIPOS_EVIDENCIA[path.extname(nombre).toLowerCase()];
export const prefijoBlob = (seguimientoId) => `evidencias/${seguimientoId}/`;

export async function guardarLocal(archivo) {
  const nombre = `${randomUUID()}${path.extname(archivo.originalname).toLowerCase()}`;
  await mkdir(CARPETA, { recursive: true });
  await writeFile(path.join(CARPETA, nombre), archivo.buffer);
  return `local:${nombre}`;
}

export const metadatosBlob = (pathname) => head(pathname);

export async function enviarArchivo(evidencia, res) {
  const { ruta_archivo: ruta, nombre_original: nombre, tipo_mime: tipo } = evidencia;
  let origen;
  if (ruta.startsWith('blob:')) {
    const blob = await get(ruta.slice(5), { access: 'private' });
    if (!blob?.stream) throw new HttpError(404, 'El archivo ya no está disponible');
    origen = Readable.fromWeb(blob.stream);
  } else {
    // basename evita que una ruta guardada salga de la carpeta; también cubre las antiguas '/uploads/x'
    const archivo = path.join(CARPETA, path.basename(ruta.replace(/^local:/, '')));
    if (!(await stat(archivo).catch(() => null))) throw new HttpError(404, 'El archivo ya no está disponible');
    origen = createReadStream(archivo);
  }
  res.attachment(nombre);
  res.set({ 'Content-Type': tipo || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store' });
  await pipeline(origen, res);
}

export async function borrarArchivo(ruta) {
  if (ruta.startsWith('blob:')) await del(ruta.slice(5));
  else await unlink(path.join(CARPETA, path.basename(ruta.replace(/^local:/, '')))).catch(() => {});
}
