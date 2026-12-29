import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '../db.js';
import { HttpError } from '../lib/http.js';
import { firmarToken, usuarioPublico } from '../middlewares/auth.middleware.js';

const credenciales = z.object({ email: z.string().trim().toLowerCase().min(1), password: z.string().min(1) });
// Se compara siempre contra un hash para que la respuesta tarde igual si el correo no existe.
const HASH_FALSO = bcrypt.hashSync('sin-usuario', 10);

export async function login(req, res) {
  const datos = credenciales.safeParse(req.body);
  if (!datos.success) throw new HttpError(400, 'Email y contraseña requeridos');

  const usuario = await prisma.usuarios.findUnique({ where: { email: datos.data.email }, include: { psicologos: true } });
  const valida = await bcrypt.compare(datos.data.password, usuario?.password_hash ?? HASH_FALSO);
  if (!usuario || !valida) throw new HttpError(401, 'Credenciales inválidas');
  res.json({ token: firmarToken(usuario), user: usuarioPublico(usuario) });
}

export const getMe = (req, res) => res.json({ user: req.user });
