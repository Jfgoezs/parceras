# Parceras

[![Pruebas](https://github.com/Jfgoezs/parceras/actions/workflows/pruebas.yml/badge.svg)](https://github.com/Jfgoezs/parceras/actions/workflows/pruebas.yml)

Sistema para un programa de acompañamiento psicosocial a mujeres. Reúne el registro de participantes, su caracterización, los seguimientos con evidencias y las oportunidades de estudio o trabajo, y avisa quién necesita atención primero.

**Demo:** https://parceras.jfgoezs.online

| Usuario | Contraseña | Vista |
| --- | --- | --- |
| `admin` | `admin` | Administración: todas las parceras, psicólogos y catálogos |
| `user` | `user` | Psicólogo: solo sus parceras asignadas |

Son cuentas de solo lectura y todos los datos son ficticios.

![Panel con alertas y gráficas](docs/capturas/panel.png)

## Qué hace

- **Panel:** alertas por riesgos o falta de seguimiento, seguimientos por mes, factores de riesgo mes a mes, comunas y estado de las oportunidades.
- **Ficha de cada parcera:** datos, caracterización y línea de tiempo en una sola página, con exportación a PDF.
- **Caracterización:** 68 preguntas en 6 pasos, con preguntas que aparecen según las respuestas.
- **Seguimientos:** factores de riesgo y archivos de evidencia privados.
- **Administración:** psicólogos, catálogos editables y archivado de parceras sin perder su historial.

| Ficha con línea de tiempo | Caracterización por pasos |
| --- | --- |
| ![Ficha](docs/capturas/ficha.png) | ![Caracterización](docs/capturas/caracterizacion.png) |

| Listado de parceras | Ingreso |
| --- | --- |
| ![Listado](docs/capturas/parceras.png) | ![Ingreso](docs/capturas/login.png) |

## Arquitectura

```mermaid
flowchart LR
  N[Navegador<br/>React + Vite] -->|/api, JWT| E[Express<br/>función de Vercel]
  E -->|Prisma| P[(PostgreSQL<br/>Neon)]
  E -->|lectura y permisos| B[(Vercel Blob<br/>privado)]
  N -->|subida directa autorizada| B
```

| Carpeta | Contenido |
| --- | --- |
| `src/` | Interfaz en React con Ant Design |
| `server/` | API Express; Vercel la publica desde `api/index.js` |
| `shared/` | Reglas que usan la interfaz y la API |
| `prisma/` | Esquema, migraciones y datos iniciales |
| `tests/` | Pruebas de la API contra PostgreSQL y de la interfaz |

## Decisiones técnicas

- **Un solo despliegue.** Interfaz y API comparten dominio, así que no hay CORS ni versiones desfasadas entre ambas.
- **Reglas compartidas.** El formulario de caracterización se define una vez en `shared/`: con esa definición se dibuja en pantalla y se valida en la API.
- **Permisos en el servidor.** Cada consulta se filtra por el psicólogo asignado. Pedir una parcera ajena responde 404, para no revelar que existe.
- **Evidencias privadas.** Las funciones de Vercel limitan el tamaño de cada petición, por eso el archivo sube directo al almacén con un permiso temporal. La descarga siempre pasa por la API.
- **Fechas sin hora.** Viajan como `AAAA-MM-DD` para que la zona horaria no cambie el día.
- **Gráficas sin librería.** Son barras simples en HTML y CSS: pesan poco y funcionan con teclado.
- **Demo siempre vigente.** Una tarea diaria adelanta las fechas de los datos ficticios para que el panel no envejezca.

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
   - `npm run db:seed:ampliar`, con `ALLOW_DEMO_SEED=true` y después de los dos anteriores. Agrega 32 parceras ficticias con historial para el panel.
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
| `CRON_SECRET` | Vercel, solo en la demo | Activa la tarea diaria que adelanta las fechas ficticias (documentos `1090000001` a `1090000199`). No la definas con datos reales |

Sin Blob, en local las evidencias se guardan en `uploads/`; en Vercel la subida queda deshabilitada.

## Pruebas

`npm test` necesita `TEST_DATABASE_URL` apuntando a una base exclusiva de pruebas: **se borra en cada ejecución**. GitHub Actions las corre en cada push a `main` y en cada pull request.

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
