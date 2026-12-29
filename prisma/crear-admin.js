// Crea el primer administrador. No modifica usuarios existentes.
import bcrypt from 'bcryptjs';
import prisma from '../server/db.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NOMBRE = 'Administrador' } = process.env;
if (!ADMIN_EMAIL || (ADMIN_PASSWORD ?? '').length < 12) {
  console.error('Define ADMIN_EMAIL y ADMIN_PASSWORD (mínimo 12 caracteres).');
  process.exit(1);
}
const email = ADMIN_EMAIL.trim().toLowerCase();
if (await prisma.usuarios.findUnique({ where: { email } })) {
  console.log('Ese usuario ya existe; no se cambió nada.');
} else {
  await prisma.usuarios.create({ data: { email, nombre_completo: ADMIN_NOMBRE, rol: 'ADMIN', password_hash: await bcrypt.hash(ADMIN_PASSWORD, 10) } });
  console.log('Administrador creado.');
}
await prisma.$disconnect();
