import { z } from 'zod';
import { CAMPOS, limpiarOcultos } from '../../shared/caracterizacion.js';
import prisma from '../db.js';
import { obtenerParcera } from '../lib/acceso.js';
import { validarCatalogos } from '../lib/catalogos.js';
import { HttpError, aFecha, fechaSchema, serializar, texto } from '../lib/http.js';

const esquemas = {
  texto: (c) => {
    if (c.correo) return z.preprocess((v) => v || null, z.email('Correo no válido').max(c.max).nullable());
    return c.patron ? texto(c.max).refine((v) => v === null || c.patron.test(v), c.ayuda) : texto(c.max);
  },
  profesional: (c) => z.string().trim().min(1, 'Es requerida').max(c.max),
  numero: (c) => (c.vacio === undefined ? z.number().int().min(c.min).max(c.max).nullable() : z.number().int().min(c.min).max(c.max).nullable().transform((v) => v ?? c.vacio)),
  fecha: () => fechaSchema.nullable(),
  si_no: () => z.boolean().nullable(),
  opcion: () => texto(60),
  multiple: (c) =>
    z.array(z.string().max(200)).max(40).transform((v) => [...new Set(v)])
      .refine((v) => v.length < 2 || !c.exclusivos?.some((e) => v.includes(e)), 'Esa opción no se puede combinar con otras'),
};
// Solo se aceptan los campos definidos en el formulario; cualquier otra clave se descarta.
const esquema = z.object(Object.fromEntries(CAMPOS.map((c) => [c.nombre, esquemas[c.tipo](c)]))).partial();

export async function getCaracterizacionByParcera(req, res) {
  const { documento } = await obtenerParcera(req.user, req.params.documento);
  const datos = await prisma.caracterizacion.findUnique({ where: { parcera_documento: documento } });
  if (!datos) throw new HttpError(404, 'Caracterización no encontrada');
  res.json(serializar(datos));
}

export async function saveCaracterizacion(req, res) {
  const { documento } = await obtenerParcera(req.user, req.params.documento, { paraEditar: true });
  const recibido = esquema.parse(req.body);
  if (!Object.keys(recibido).length) throw new HttpError(400, 'No hay campos para guardar');

  const guardado = await prisma.caracterizacion.findUnique({ where: { parcera_documento: documento } });
  const previo = guardado ? serializar(guardado) : {};
  const combinado = limpiarOcultos({ ...previo, ...recibido });
  if (!combinado.profesional_encargada) throw new HttpError(400, 'La profesional encargada es requerida');

  await validarCatalogos(
    CAMPOS.filter((c) => c.catalogo).map((c) => ({ catalogo: c.catalogo, etiqueta: c.etiqueta, valor: combinado[c.nombre], previo: previo[c.nombre] })),
  );

  const datos = Object.fromEntries(CAMPOS.filter((c) => combinado[c.nombre] !== undefined).map((c) => [c.nombre, combinado[c.nombre]]));
  if ('fecha_nacimiento' in datos) datos.fecha_nacimiento = aFecha(datos.fecha_nacimiento);
  // Columnas de resumen del esquema original, calculadas para que no contradigan las respuestas
  datos.tiene_discapacidad = Boolean(combinado.tipo_discapacidad) && combinado.tipo_discapacidad !== 'NINGUNA';
  datos.victima_conflicto = (combinado.hechos_victimizantes ?? []).some((h) => !['NINGUNA', 'NS_NR'].includes(h));
  datos.situacion_calle = ['HABITANTE_CALLE', 'ALTA_PERMANENCIA'].includes(combinado.condicion_calle);
  datos.vive_con_hijos = (combinado.parentescos ?? []).includes('HIJOS');

  const resultado = await prisma.caracterizacion.upsert({
    where: { parcera_documento: documento },
    create: { ...datos, parcera_documento: documento },
    update: datos,
  });
  res.json(serializar(resultado));
}
