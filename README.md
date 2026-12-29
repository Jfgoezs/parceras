# Parceras

Sistema de acompañamiento psicosocial: registro de parceras, caracterización, seguimientos con evidencias y oportunidades. Demo de portafolio con datos ficticios.

**Demo:** https://parceras.jfgoezs.online. Entra con `admin` / `admin` (administrador) o `user` / `user` (psicólogo). Son cuentas de solo lectura con datos ficticios.

Un solo proyecto: React + Vite (`src/`), API Express (`server/`, publicada en Vercel desde `api/index.js`), reglas compartidas (`shared/`) y PostgreSQL con Prisma (`prisma/`).

**Roles.** `ADMIN` ve todo y administra psicólogos, catálogos y parceras archivadas. `PSICOLOGO` solo accede a sus parceras asignadas.

## Uso local

Requiere Node 22.12 o superior y PostgreSQL.

1. `npm install`
2. Copia `.env.example` como `.env` y completa `DATABASE_URL`, `DATABASE_URL_UNPOOLED` y `JWT_SECRET`.
3. `npm run db:migrate` crea las tablas.
4. `npm run db:seed` carga los catálogos. Se puede repetir: solo agrega lo que falta.
5. Crea usuarios con una de estas opciones:
   - `npm run db:admin`, con `ADMIN_EMAIL`, `ADMIN_NOMBRE` y `ADMIN_PASSWORD`.
   - `npm run db:seed:demo`, con `DEMO_PASSWORD` y `ALLOW_DEMO_SEED=true`. Crea `admin@demo.example`, `psicologa1@demo.example` y `psicologa2@demo.example` con datos ficticios.
   - `npm run db:seed:visitantes`, con `ALLOW_DEMO_SEED=true`. Crea los accesos públicos `admin` y `user`, de solo lectura. No lo uses con datos reales.
6. `npm run dev` y abre http://localhost:3000

### Si ya tienes una base creada con el `parceras.sql` original

Haz primero una copia con `pg_dump`. Luego, una sola vez y antes de `db:migrate`:

```
npx prisma migrate resolve --applied 0_init
```

## Variables

| Variable | Dónde | Uso |
| --- | --- | --- |
| `DATABASE_URL` | local y Vercel | Conexión de la app. En Neon, la cadena *pooled* (`-pooler`) |
| `DATABASE_URL_UNPOOLED` | donde corran las migraciones | Conexión directa |
| `JWT_SECRET` | local y Vercel | Firma de sesiones, mínimo 32 caracteres |
| `BLOB_READ_WRITE_TOKEN` | Vercel | Evidencias. Debe ser un Blob store **privado** |

Sin Blob, en local las evidencias se guardan en `uploads/`; en Vercel la subida queda deshabilitada.

## Pruebas

`npm test` necesita `TEST_DATABASE_URL` apuntando a una base exclusiva de pruebas: **se borra en cada ejecución**.

## Despliegue

1. **GitHub:** sube la rama principal.
2. **Neon:** crea el proyecto y copia las cadenas *pooled* y directa.
3. **Migraciones:** desde tu equipo, con el `.env` apuntando a Neon, ejecuta `npm run db:migrate`, `npm run db:seed` y crea los usuarios. El build de Vercel no migra la base.
4. **Vercel:** importa el repositorio. `vercel.json` ya define el build y las rutas. Agrega `DATABASE_URL` y `JWT_SECRET`, y usa una región cercana a la de Neon.
5. **Evidencias:** crea un Blob store privado, conéctalo al proyecto y vuelve a desplegar.

### Lista de verificación

- [ ] `/api/health` responde correctamente
- [ ] Una clave incorrecta muestra el mensaje de error
- [ ] El dashboard muestra los totales de la base
- [ ] Se crea y edita una parcera
- [ ] La caracterización guardada desde el último paso conserva los anteriores
- [ ] Se sube, descarga y elimina una evidencia
- [ ] Una psicóloga no ve parceras ajenas ni los menús de administración
- [ ] Recargar en `/parceras` no da 404
