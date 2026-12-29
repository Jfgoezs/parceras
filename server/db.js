import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

if (!process.env.DATABASE_URL) throw new Error('Falta la variable de entorno DATABASE_URL');

// Pocas conexiones por instancia: en Vercel puede haber varias a la vez y Neon ya hace el pooling.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 10_000 });

const prisma = new PrismaClient({ adapter });
export default prisma;
