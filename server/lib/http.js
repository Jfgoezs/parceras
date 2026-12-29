import { MulterError } from 'multer';
import { z } from 'zod';

export class HttpError extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

// Columnas DATE: viajan como 'YYYY-MM-DD' para que la zona horaria no cambie el día.
const SOLO_FECHA = new Set(['fecha_nacimiento', 'fecha_acompanamiento', 'fecha_registro', 'fecha_cierre']);

export function serializar(valor, clave) {
  if (typeof valor === 'bigint') return valor.toString();
  if (valor instanceof Date) return SOLO_FECHA.has(clave) ? valor.toISOString().slice(0, 10) : valor.toISOString();
  if (Array.isArray(valor)) return valor.map((item) => serializar(item));
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, serializar(v, k)]));
  }
  return valor;
}

/** 'YYYY-MM-DD' -> Date en medianoche UTC, que es como Prisma guarda las columnas DATE. */
export const aFecha = (texto) => (texto ? new Date(`${texto}T00:00:00.000Z`) : null);

/** Fecha de hoy en Colombia, sin importar la zona horaria del servidor. */
export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());

export const fechaSchema = z.iso.date('Fecha no válida');

/** Texto opcional: recorta espacios y convierte vacío en null. */
export const texto = (max) =>
  z.preprocess((v) => (typeof v === 'string' ? v.trim() || null : v), z.string().max(max, `Máximo ${max} caracteres`).nullable());

export function idParam(valor) {
  if (!/^\d{1,18}$/.test(valor)) throw new HttpError(400, 'Identificador no válido');
  return BigInt(valor);
}

export function noEncontrado(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

// eslint-disable-next-line no-unused-vars -- Express reconoce el manejador por sus cuatro parámetros
export function manejarErrores(err, req, res, next) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err instanceof z.ZodError) {
    const { path, message } = err.issues[0];
    return res.status(400).json({ error: path.length ? `${path.join('.')}: ${message}` : message });
  }
  if (err instanceof MulterError) {
    const grande = err.code === 'LIMIT_FILE_SIZE';
    return res.status(grande ? 413 : 400).json({ error: grande ? 'El archivo supera los 10 MB' : 'Archivo no válido' });
  }
  if (err.code === 'P2002') return res.status(409).json({ error: 'Ya existe un registro con esos datos' });
  if (err.code === 'P2003') return res.status(409).json({ error: 'El registro está relacionado con otros datos' });
  if (err.code === 'P2025') return res.status(404).json({ error: 'Registro no encontrado' });
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'Solicitud no válida' });
  console.error('Error no controlado:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
