import jwt from 'jsonwebtoken';
import prisma from '../db.js';
import { HttpError } from '../lib/http.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET debe existir y tener al menos 32 caracteres');
}

export const firmarToken = (usuario) =>
  jwt.sign({ userId: usuario.id.toString() }, process.env.JWT_SECRET, { expiresIn: '24h', algorithm: 'HS256' });

/** Datos del usuario que recibe el frontend (nunca incluye password_hash). */
export const usuarioPublico = ({ id, email, nombre_completo, rol, solo_lectura, psicologos }) => ({
  id: id.toString(),
  email,
  nombre_completo,
  rol,
  solo_lectura,
  psicologo_documento: psicologos?.documento ?? null,
});

export async function authRequired(req, res, next) {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new HttpError(401, 'Token no proporcionado');

  let datos;
  try {
    datos = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Sesión no válida o expirada');
  }
  const usuario = await prisma.usuarios.findUnique({ where: { id: BigInt(datos.userId) }, include: { psicologos: true } });
  if (!usuario) throw new HttpError(401, 'Usuario no encontrado');
  req.user = usuarioPublico(usuario);
  next();
}

/** Las cuentas públicas de la demo solo pueden consultar. */
export const bloquearSoloLectura = (req, res, next) => {
  if (req.user.solo_lectura && !['GET', 'HEAD'].includes(req.method)) {
    throw new HttpError(403, 'Cuenta de demostración: puedes explorar todo, pero no guardar cambios');
  }
  next();
};

export const soloAdmin = (req, res, next) => {
  if (req.user.rol !== 'ADMIN') throw new HttpError(403, 'Esta acción es solo para administradores');
  next();
};
