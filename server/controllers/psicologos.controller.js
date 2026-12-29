import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { errorDocumento } from '../../shared/dominio.js';
import prisma from '../db.js';
import { validarCatalogos } from '../lib/catalogos.js';
import { HttpError, serializar, texto } from '../lib/http.js';

const editar = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Correo no válido').max(150)),
  nombre_completo: z.string().trim().min(1, 'El nombre es requerido').max(200),
  password: z.string().min(8, 'Mínimo 8 caracteres').max(72, 'Máximo 72 caracteres'),
  telefono: texto(20),
  especialidad: texto(100),
}).partial();
const crear = editar.required({ email: true, nombre_completo: true, password: true }).extend({
  documento: z.string().trim(),
  tipo_documento: z.string().max(20).default('CC'),
});

const incluir = { usuarios: { select: { email: true, nombre_completo: true, rol: true } }, _count: { select: { parceras: true } } };
const presentar = ({ usuarios, _count, usuario_id: _, ...psicologo }) => serializar({ ...psicologo, ...usuarios, total_parceras: _count.parceras });

async function obtener(documento) {
  const psicologo = await prisma.psicologos.findUnique({ where: { documento }, include: incluir });
  if (!psicologo) throw new HttpError(404, 'Psicólogo no encontrado');
  return psicologo;
}

async function revisarEmail(email, usuarioId) {
  const otro = email && (await prisma.usuarios.findUnique({ where: { email } }));
  if (otro && otro.id !== usuarioId) throw new HttpError(409, 'El email ya está registrado');
}

/** Lista mínima para los selectores; la pueden ver todos los roles. */
export async function getOpciones(req, res) {
  const lista = await prisma.psicologos.findMany({
    select: { documento: true, usuarios: { select: { nombre_completo: true } } },
    orderBy: { usuarios: { nombre_completo: 'asc' } },
  });
  res.json(lista.map((p) => ({ documento: p.documento, nombre_completo: p.usuarios.nombre_completo })));
}

export async function getAllPsicologos(req, res) {
  res.json((await prisma.psicologos.findMany({ include: incluir, orderBy: { created_at: 'desc' } })).map(presentar));
}

export async function getPsicologoByDocumento(req, res) {
  res.json(presentar(await obtener(req.params.documento)));
}

export async function createPsicologo(req, res) {
  const { email, nombre_completo, password, ...ficha } = crear.parse(req.body);
  const error = errorDocumento(ficha.tipo_documento, ficha.documento);
  if (error) throw new HttpError(400, error);
  await validarCatalogos([{ catalogo: 'tipo_documento', etiqueta: 'Tipo de documento', valor: ficha.tipo_documento }]);
  await revisarEmail(email);
  if (await prisma.psicologos.findUnique({ where: { documento: ficha.documento } })) throw new HttpError(409, 'El documento ya está registrado');

  const password_hash = await bcrypt.hash(password, 10);
  // Una sola operación anidada: o se crean usuario y ficha, o ninguno.
  await prisma.usuarios.create({ data: { email, nombre_completo, password_hash, rol: 'PSICOLOGO', psicologos: { create: ficha } } });
  res.status(201).json(presentar(await obtener(ficha.documento)));
}

export async function updatePsicologo(req, res) {
  const { documento, usuario_id } = await obtener(req.params.documento);
  const { email, nombre_completo, password, ...ficha } = editar.parse(req.body);
  await revisarEmail(email, usuario_id);
  const password_hash = password && (await bcrypt.hash(password, 10));
  await prisma.psicologos.update({
    where: { documento },
    data: { ...ficha, usuarios: { update: { email, nombre_completo, password_hash } } },
  });
  res.json(presentar(await obtener(documento)));
}

export async function deletePsicologo(req, res) {
  const { usuario_id, _count } = await obtener(req.params.documento);
  if (_count.parceras) throw new HttpError(409, `Tiene ${_count.parceras} parcera(s) asignada(s), incluidas las archivadas. Reasígnalas primero`);
  await prisma.usuarios.delete({ where: { id: usuario_id } });
  res.status(204).end();
}
