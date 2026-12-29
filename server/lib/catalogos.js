import prisma from '../db.js';
import { HttpError } from './http.js';

/**
 * Comprueba que cada valor exista y esté activo en su catálogo.
 * Un valor que ya estaba guardado se acepta aunque después se haya desactivado.
 * @param {{catalogo: string, etiqueta: string, valor: string|string[]|null|undefined, previo?: string|string[]|null}[]} entradas
 */
export async function validarCatalogos(entradas) {
  const pendientes = entradas.flatMap(({ catalogo, etiqueta, valor, previo }) => {
    const previos = [previo].flat();
    return [valor].flat().filter((codigo) => codigo != null && !previos.includes(codigo)).map((codigo) => ({ catalogo, etiqueta, codigo }));
  });
  if (!pendientes.length) return;

  const validos = await prisma.catalogo_items.findMany({
    where: { activo: true, OR: pendientes.map(({ catalogo, codigo }) => ({ catalogo, codigo })) },
    select: { catalogo: true, codigo: true },
  });
  const claves = new Set(validos.map((v) => `${v.catalogo}|${v.codigo}`));
  const malo = pendientes.find((p) => !claves.has(`${p.catalogo}|${p.codigo}`));
  if (malo) throw new HttpError(400, `${malo.etiqueta}: opción no válida`);
}
