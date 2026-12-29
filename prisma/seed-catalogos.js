// Idempotente: solo agrega lo que falta y nunca modifica lo que un administrador haya cambiado.
import prisma from '../server/db.js';
import { VALORES } from './catalogos.js';

const data = Object.entries(VALORES).flatMap(([catalogo, items]) =>
  items.map(([codigo, etiqueta, color = null], i) => ({ catalogo, codigo, etiqueta, color, orden: (i + 1) * 10 })));

const { count } = await prisma.catalogo_items.createMany({ data, skipDuplicates: true });
console.log(`Catálogos: ${count} valores agregados, ${data.length - count} ya existían.`);
await prisma.$disconnect();
