import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Las migraciones usan la conexión directa; la app usa DATABASE_URL (con pooling).
  // `prisma generate` no necesita base de datos, por eso no se exige aquí.
  datasource: { url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || '' },
});
