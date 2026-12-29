import prisma from '../db.js';
import { HttpError } from './http.js';

/** Filtro de parceras visibles. Un psicólogo sin ficha asociada no ve ninguna. */
export function alcance(user) {
  if (user.rol === 'ADMIN') return {};
  if (user.rol === 'PSICOLOGO' && user.psicologo_documento) return { psicologo_documento: user.psicologo_documento };
  throw new HttpError(403, 'Tu usuario no tiene una ficha de psicólogo asociada');
}

/** Devuelve la parcera si el usuario puede verla. Las archivadas solo se consultan, no se modifican. */
export async function obtenerParcera(user, documento, { paraEditar = false } = {}) {
  const parcera = await prisma.parceras.findFirst({ where: { documento, ...alcance(user) } });
  if (!parcera || (parcera.archivada_at && user.rol !== 'ADMIN')) {
    throw new HttpError(404, 'Parcera no encontrada o acceso no autorizado');
  }
  if (paraEditar && parcera.archivada_at) throw new HttpError(409, 'La parcera está archivada; restáurala para modificarla');
  return parcera;
}
