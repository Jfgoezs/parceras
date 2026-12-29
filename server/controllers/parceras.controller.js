import { z } from 'zod';
import { calcularEdad, errorDocumento } from '../../shared/dominio.js';
import prisma from '../db.js';
import { alcance, obtenerParcera } from '../lib/acceso.js';
import { validarCatalogos } from '../lib/catalogos.js';
import { HttpError, aFecha, fechaSchema, serializar, texto } from '../lib/http.js';

const campos = z.object({
  tipo_documento: z.string().max(20),
  nombre_completo: z.string().trim().min(1, 'El nombre completo es requerido').max(200),
  edad: z.number().int().min(0).max(120).nullable(),
  fecha_nacimiento: fechaSchema.nullable(),
  genero: texto(20),
  telefono: texto(20),
  telefono_emergencia: texto(20),
  nacionalidad: texto(50),
  direccion: texto(300),
  barrio: texto(100),
  comuna: texto(100),
  sector: texto(100),
  numero_hijos: z.number().int().min(0).max(20),
  parcera_referente: texto(200),
  correo: z.preprocess((v) => v || null, z.email('Correo no válido').max(100).nullable()),
  escolaridad: texto(100),
  emprendimiento: texto(2000),
  oportunidad_acercada: texto(2000),
  psicologo_documento: z.string().min(1),
});
const crear = campos.partial().required({ nombre_completo: true }).extend({
  documento: z.string().trim(),
  tipo_documento: z.string().max(20).default('CC'),
});

const conPsicologo = { psicologos: { select: { usuarios: { select: { nombre_completo: true } } } } };

function presentar({ psicologos, ...parcera }) {
  const datos = serializar(parcera);
  return { ...datos, edad: calcularEdad(datos.fecha_nacimiento) ?? datos.edad, psicologo_nombre: psicologos.usuarios.nombre_completo };
}

const revisarCatalogos = (datos, previo) =>
  validarCatalogos(
    [['tipo_documento', 'Tipo de documento'], ['genero', 'Género'], ['nacionalidad', 'Nacionalidad'], ['comuna', 'Comuna'], ['escolaridad', 'Escolaridad']]
      .map(([catalogo, etiqueta]) => ({ catalogo, etiqueta, valor: datos[catalogo], previo: previo?.[catalogo] })),
  );

async function revisarPsicologo(documento) {
  if (!documento) throw new HttpError(400, 'Psicólogo no asignado');
  if (!(await prisma.psicologos.findUnique({ where: { documento } }))) throw new HttpError(400, 'Psicólogo no encontrado');
}

export async function getAllParceras(req, res) {
  const archivadas = req.query.archivadas === '1' && req.user.rol === 'ADMIN';
  const parceras = await prisma.parceras.findMany({
    where: { ...alcance(req.user), archivada_at: archivadas ? { not: null } : null },
    include: conPsicologo,
    orderBy: { created_at: 'desc' },
  });
  res.json(parceras.map(presentar));
}

export async function getParceraByDocumento(req, res) {
  const { documento } = await obtenerParcera(req.user, req.params.documento);
  res.json(presentar(await prisma.parceras.findUnique({ where: { documento }, include: conPsicologo })));
}

export async function createParcera(req, res) {
  const datos = crear.parse(req.body);
  const error = errorDocumento(datos.tipo_documento, datos.documento);
  if (error) throw new HttpError(400, error);
  alcance(req.user);
  if (req.user.rol === 'PSICOLOGO') datos.psicologo_documento = req.user.psicologo_documento;
  await revisarPsicologo(datos.psicologo_documento);
  await revisarCatalogos(datos);

  if (await prisma.parceras.findUnique({ where: { documento: datos.documento } })) {
    throw new HttpError(409, 'El documento ya está registrado (puede estar archivado)');
  }
  const parcera = await prisma.parceras.create({
    data: { ...datos, fecha_nacimiento: aFecha(datos.fecha_nacimiento) },
    include: conPsicologo,
  });
  res.status(201).json(presentar(parcera));
}

export async function updateParcera(req, res) {
  const previa = await obtenerParcera(req.user, req.params.documento, { paraEditar: true });
  const datos = campos.partial().parse(req.body);
  if (req.user.rol !== 'ADMIN') delete datos.psicologo_documento;
  if (!Object.keys(datos).length) throw new HttpError(400, 'No hay campos para actualizar');
  if (datos.psicologo_documento) await revisarPsicologo(datos.psicologo_documento);
  if (datos.tipo_documento && datos.tipo_documento !== previa.tipo_documento) {
    const error = errorDocumento(datos.tipo_documento, previa.documento);
    if (error) throw new HttpError(400, error);
  }
  await revisarCatalogos(datos, previa);
  if ('fecha_nacimiento' in datos) datos.fecha_nacimiento = aFecha(datos.fecha_nacimiento);
  res.json(presentar(await prisma.parceras.update({ where: { documento: previa.documento }, data: datos, include: conPsicologo })));
}

/** "Eliminar" archiva: el historial se conserva y un administrador puede restaurarlo. */
export async function archiveParcera(req, res) {
  const { documento } = await obtenerParcera(req.user, req.params.documento, { paraEditar: true });
  await prisma.parceras.update({ where: { documento }, data: { archivada_at: new Date() } });
  res.status(204).end();
}

export async function restoreParcera(req, res) {
  const { documento } = await obtenerParcera(req.user, req.params.documento);
  res.json(presentar(await prisma.parceras.update({ where: { documento }, data: { archivada_at: null }, include: conPsicologo })));
}
