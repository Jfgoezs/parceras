import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { VALORES } from '../prisma/catalogos.js';

let app, prisma, uploads;
const tokens = {};
const CLAVE = 'clave-de-prueba';
const como = (quien) => {
  const enviar = (metodo) => (url) => request(app)[metodo](`/api${url}`).set('Authorization', `Bearer ${tokens[quien]}`);
  return { get: enviar('get'), post: enviar('post'), put: enviar('put'), delete: enviar('delete') };
};

beforeAll(async () => {
  uploads = await mkdtemp(path.join(os.tmpdir(), 'parceras-test-'));
  Object.assign(process.env, { DATABASE_URL: process.env.TEST_DATABASE_URL, JWT_SECRET: 'x'.repeat(40), UPLOADS_DIR: uploads });
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.VERCEL;
  prisma = (await import('../server/db.js')).default;
  app = (await import('../server/app.js')).default;

  await prisma.$executeRaw`TRUNCATE usuarios, psicologos, parceras, caracterizacion, seguimientos, seguimiento_evidencias, oportunidades, catalogo_items RESTART IDENTITY CASCADE`;
  await prisma.catalogo_items.createMany({
    data: Object.entries(VALORES).flatMap(([catalogo, items]) => items.map(([codigo, etiqueta], orden) => ({ catalogo, codigo, etiqueta, orden }))),
  });
  const password_hash = await bcrypt.hash(CLAVE, 4);
  const crear = (nombre, rol, documento) =>
    prisma.usuarios.create({ data: { email: `${nombre}@test.example`, nombre_completo: nombre, rol, password_hash, psicologos: documento && { create: { documento } } } });
  await crear('admin', 'ADMIN');
  await crear('ana', 'PSICOLOGO', '1000000001');
  await crear('eva', 'PSICOLOGO', '1000000002');
  await crear('sinficha', 'PSICOLOGO');
  for (const quien of ['admin', 'ana', 'eva', 'sinficha']) {
    const { body } = await request(app).post('/api/auth/login').send({ email: `${quien}@test.example`, password: CLAVE });
    tokens[quien] = body.token;
  }
  await como('ana').post('/parceras').send({ documento: '1090000001', nombre_completo: 'Laura Prueba', fecha_nacimiento: '2001-03-12', comuna: '11' }).expect(201);
});

afterAll(async () => {
  await prisma?.$disconnect();
  await rm(uploads, { recursive: true, force: true });
});

describe('sesión', () => {
  it('rechaza credenciales malas y peticiones sin token', async () => {
    await request(app).post('/api/auth/login').send({ email: 'admin@test.example', password: 'mala' }).expect(401);
    await request(app).get('/api/parceras').expect(401);
    await request(app).get('/api/catalogos').expect(401);
  });
  it('nunca devuelve el hash de la contraseña', async () => {
    const { text } = await como('admin').get('/psicologos').expect(200);
    expect(text).not.toContain('password');
  });
});

describe('permisos', () => {
  it('una cuenta de solo lectura consulta pero no modifica', async () => {
    await prisma.usuarios.create({ data: { email: 'admin', nombre_completo: 'Demo', rol: 'ADMIN', solo_lectura: true, password_hash: await bcrypt.hash('admin', 4) } });
    const { body } = await request(app).post('/api/auth/login').send({ email: 'admin', password: 'admin' }).expect(200);
    tokens.demo = body.token;
    expect(body.user.solo_lectura).toBe(true);
    await como('demo').get('/parceras/1090000001').expect(200);
    await como('demo').get('/psicologos').expect(200);
    await como('demo').put('/parceras/1090000001').send({ nombre_completo: 'X' }).expect(403);
    await como('demo').delete('/parceras/1090000001').expect(403);
    await como('demo').post('/catalogos').send({ catalogo: 'comuna', codigo: 'X', etiqueta: 'X' }).expect(403);
    await como('demo').post('/seguimientos/seguimiento/1/evidencias/autorizar').send({}).expect(403);
  });
  it('una psicóloga no ve ni edita parceras ajenas', async () => {
    expect((await como('eva').get('/parceras').expect(200)).body).toEqual([]);
    for (const seccion of ['parceras', 'caracterizacion', 'seguimientos', 'oportunidades']) {
      await como('eva').get(`/${seccion}/1090000001`).expect(404);
    }
    await como('eva').put('/parceras/1090000001').send({ nombre_completo: 'X' }).expect(404);
  });
  it('un psicólogo sin ficha no accede a nada', async () => {
    await como('sinficha').get('/parceras').expect(403);
    await como('sinficha').get('/parceras/1090000001').expect(403);
    await como('sinficha').get('/dashboard').expect(403);
  });
  it('solo ADMIN administra psicólogos, catálogos y archivado', async () => {
    await como('ana').get('/psicologos').expect(403);
    await como('ana').post('/catalogos').send({ catalogo: 'comuna', codigo: 'X', etiqueta: 'X' }).expect(403);
    await como('ana').delete('/parceras/1090000001').expect(403);
    await como('ana').get('/psicologos/opciones').expect(200);
  });
  it('una psicóloga no puede reasignar su parcera', async () => {
    const { body } = await como('ana').put('/parceras/1090000001').send({ psicologo_documento: '1000000002', barrio: 'Laureles' }).expect(200);
    expect(body).toMatchObject({ psicologo_documento: '1000000001', barrio: 'Laureles' });
  });
});

describe('parceras', () => {
  it('ignora nombres de campo inyectados', async () => {
    const inyeccion = { 'nombre_completo = (SELECT password_hash FROM usuarios LIMIT 1), barrio': 'x' };
    await como('ana').put('/parceras/1090000001').send(inyeccion).expect(400);
    await como('ana').post('/caracterizacion/1090000001').send(inyeccion).expect(400);
    expect((await como('ana').get('/parceras/1090000001')).body.nombre_completo).toBe('Laura Prueba');
  });
  it('conserva la fecha exacta', async () => {
    expect((await como('ana').get('/parceras/1090000001')).body.fecha_nacimiento).toBe('2001-03-12');
  });
  it('valida documento, duplicados y catálogos', async () => {
    const nueva = { documento: '1090000009', nombre_completo: 'Otra' };
    await como('ana').post('/parceras').send({ ...nueva, documento: '12' }).expect(400);
    await como('ana').post('/parceras').send({ ...nueva, documento: '1090000001' }).expect(409);
    await como('ana').post('/parceras').send({ ...nueva, comuna: 'NO_EXISTE' }).expect(400);
    await como('admin').post('/parceras').send(nueva).expect(400);
  });
  it('archiva y restaura sin perder el historial', async () => {
    await como('ana').post('/parceras').send({ documento: '1090000003', nombre_completo: 'Archivable' }).expect(201);
    await como('ana').post('/oportunidades/1090000003').send({ tipo_oportunidad: 'VISITA', descripcion: 'Visita' }).expect(201);
    await como('admin').delete('/parceras/1090000003').expect(204);
    expect((await como('ana').get('/parceras')).body.map((p) => p.documento)).not.toContain('1090000003');
    await como('ana').get('/parceras/1090000003').expect(404);
    await como('admin').post('/oportunidades/1090000003').send({ tipo_oportunidad: 'VISITA', descripcion: 'No' }).expect(409);
    expect((await como('admin').get('/parceras?archivadas=1')).body).toHaveLength(1);
    await como('admin').post('/parceras/1090000003/restaurar').expect(200);
    expect((await como('ana').get('/oportunidades/1090000003')).body).toHaveLength(1);
  });
});

describe('caracterización', () => {
  const url = '/caracterizacion/1090000001';
  it('un guardado parcial no borra lo ya guardado', async () => {
    await como('ana').post(url).send({ profesional_encargada: 'ana', primer_nombre: 'Laura', fecha_nacimiento: '2001-03-12' }).expect(200);
    const { body } = await como('ana').post(url).send({ necesidades_salud: ['SALUD_MENTAL'], tipo_discapacidad: 'VISUAL' }).expect(200);
    expect(body).toMatchObject({ primer_nombre: 'Laura', fecha_nacimiento: '2001-03-12', necesidades_salud: ['SALUD_MENTAL'], tiene_discapacidad: true });
  });
  it('vacía las respuestas que quedaron ocultas', async () => {
    await como('ana').post(url).send({ consume_spa: true, sustancias: ['ALCOHOL'], tiene_hijos: true, numero_hijos: 2, edades_hijos: '3, 5' }).expect(200);
    const { body } = await como('ana').post(url).send({ consume_spa: false, tiene_hijos: false }).expect(200);
    expect(body).toMatchObject({ sustancias: [], numero_hijos: 0, edades_hijos: null });
  });
  it('rechaza opciones inválidas o incompatibles', async () => {
    await como('ana').post(url).send({ sexo: 'INVENTADO' }).expect(400);
    await como('ana').post(url).send({ hechos_victimizantes: ['NINGUNA', 'SECUESTRO'] }).expect(400);
    await como('ana').post(url).send({ tiene_hijos: true, edades_hijos: 'tres' }).expect(400);
  });
});

describe('seguimientos y evidencias', () => {
  it('no combina "Ninguna" con riesgos, tampoco al editar', async () => {
    await como('ana').post('/seguimientos/1090000001').send({ ninguna: true, amenazas: true }).expect(400);
    const { body } = await como('ana').post('/seguimientos/1090000001').send({ fecha_acompanamiento: '2026-01-31', amenazas: true }).expect(201);
    expect(body.fecha_acompanamiento).toBe('2026-01-31');
    await como('ana').put(`/seguimientos/seguimiento/${body.id}`).send({ ninguna: true }).expect(400);
  });
  it('protege, descarga y borra evidencias', async () => {
    const { body: s } = await como('ana').post('/seguimientos/1090000001').send({}).expect(201);
    const subir = (nombre, contentType) => como('ana').post(`/seguimientos/seguimiento/${s.id}/evidencias`).attach('archivo', Buffer.from('hola'), { filename: nombre, contentType });
    await subir('virus.html', 'text/html').expect(400);
    await subir('falso.pdf', 'text/html').expect(400);
    const { body: e } = await subir('ñandú.txt', 'text/plain').expect(201);
    expect(e.nombre_original).toBe('ñandú.txt');
    expect(e).not.toHaveProperty('ruta_archivo');

    const archivo = `/seguimientos/evidencias/${e.id}/archivo`;
    await request(app).get(`/api${archivo}`).expect(401);
    await como('eva').get(archivo).expect(404);
    const descarga = await como('ana').get(archivo).expect(200);
    expect(descarga.text).toBe('hola');
    expect(descarga.headers['content-disposition']).toMatch(/^attachment/);

    await como('eva').delete(`/seguimientos/evidencias/${e.id}`).expect(404);
    await como('ana').delete(`/seguimientos/evidencias/${e.id}`).expect(204);
    await como('ana').get(archivo).expect(404);
  });
  it('rechaza archivos de más de 10 MB', async () => {
    const { body: s } = await como('ana').post('/seguimientos/1090000001').send({}).expect(201);
    await como('ana').post(`/seguimientos/seguimiento/${s.id}/evidencias`)
      .attach('archivo', Buffer.alloc(10 * 1024 * 1024 + 1), { filename: 'g.pdf', contentType: 'application/pdf' }).expect(413);
  });
});

describe('oportunidades', () => {
  it('mantiene coherente la fecha de cierre', async () => {
    const { body } = await como('ana').post('/oportunidades/1090000001').send({ tipo_oportunidad: 'EDUCACION', descripcion: 'Curso', fecha_registro: '2026-01-10' }).expect(201);
    const url = `/oportunidades/${body.id}`;
    await como('ana').put(url).send({ estado: 'cerrada', fecha_cierre: '2026-01-01' }).expect(400);
    expect((await como('ana').put(url).send({ estado: 'cerrada', fecha_cierre: '2026-01-20' }).expect(200)).body.fecha_cierre).toBe('2026-01-20');
    expect((await como('ana').put(url).send({ estado: 'en_proceso' }).expect(200)).body.fecha_cierre).toBeNull();
    await como('eva').delete(url).expect(404);
    await como('ana').delete(url).expect(204);
  });
});

describe('administración', () => {
  it('crea, edita y elimina psicólogos sin dejar usuarios a medias', async () => {
    const nueva = { documento: '1000000009', nombre_completo: 'Nora', email: 'Nora@Test.example', password: 'clave-segura' };
    expect((await como('admin').post('/psicologos').send(nueva).expect(201)).body.email).toBe('nora@test.example');
    await como('admin').post('/psicologos').send({ ...nueva, email: 'otra@test.example' }).expect(409);
    expect(await prisma.usuarios.count({ where: { email: 'otra@test.example' } })).toBe(0);
    await como('admin').put('/psicologos/1000000009').send({ nombre_completo: 'Nora Dos' }).expect(200);
    await request(app).post('/api/auth/login').send({ email: nueva.email, password: nueva.password }).expect(200);
    await como('admin').delete('/psicologos/1000000009').expect(204);
    await como('admin').delete('/psicologos/1000000001').expect(409);
  });
  it('un valor desactivado se conserva donde ya se usó, pero no se puede elegir de nuevo', async () => {
    const { body: item } = await como('admin').post('/catalogos').send({ catalogo: 'comuna', codigo: 'NUEVA', etiqueta: 'Nueva' }).expect(201);
    await como('admin').post('/catalogos').send({ catalogo: 'comuna', codigo: 'NUEVA', etiqueta: 'Otra' }).expect(409);
    await como('ana').put('/parceras/1090000001').send({ comuna: 'NUEVA' }).expect(200);
    await como('admin').delete(`/catalogos/${item.id}`).expect(204);
    await como('ana').put('/parceras/1090000001').send({ comuna: 'NUEVA', barrio: 'B' }).expect(200);
    await como('ana').post('/parceras').send({ documento: '1090000008', nombre_completo: 'N', comuna: 'NUEVA' }).expect(400);
  });
  it('el dashboard cuenta datos reales y según el rol', async () => {
    const { body } = await como('admin').get('/dashboard').expect(200);
    expect(body.stats.parceras).toBe(await prisma.parceras.count({ where: { archivada_at: null } }));
    expect(body.stats.caracterizaciones).toBe(1);
    expect(body.actividad.length).toBeGreaterThan(0);
    expect((await como('eva').get('/dashboard').expect(200)).body.stats.parceras).toBe(0);
  });
  it('el panel avisa de riesgos y de falta de seguimiento, sin mostrar parceras ajenas', async () => {
    const hace = (n) => new Date(new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10));
    const crear = (documento, seguimientos, alta = 100) => prisma.parceras.create({
      data: { documento, nombre_completo: documento, psicologo_documento: '1000000002', comuna: '01', created_at: hace(alta), seguimientos: { create: seguimientos } },
    });
    await crear('2000000001', [{ fecha_acompanamiento: hace(5), ninguna: true }, { fecha_acompanamiento: hace(40), amenazas: true }]); // al día: el riesgo no está en el último
    await crear('2000000002', [{ fecha_acompanamiento: hace(3), amenazas: true, tendencias_ansiosas: true }]);
    await crear('2000000003', [{ fecha_acompanamiento: hace(60), ninguna: true }]);
    await crear('2000000004', []);
    await crear('2000000005', [], 2); // recién registrada
    const { body } = await como('eva').get('/dashboard').expect(200);
    expect(body.alertas.map((a) => a.documento)).toEqual(['2000000002', '2000000004', '2000000003']);
    expect(body.alertas[0].riesgos).toEqual(['amenazas', 'tendencias_ansiosas']);
    expect(body.alertas[1].sin_seguimientos).toBe(true);
    expect(body.graficas.meses).toHaveLength(6);
    expect(body.graficas.riesgos[0]).toMatchObject({ campo: 'amenazas', total: 2, meses: expect.any(Array) });
    expect(body.graficas.riesgos[0].meses.reduce((suma, n) => suma + n, 0)).toBe(2);
    expect(body.graficas.comunas).toEqual([{ comuna: '01', total: 5 }]);
  });
  it('el cron de la demo exige su clave y solo mueve los datos ficticios', async () => {
    await request(app).get('/api/cron/demo').expect(404);
    process.env.CRON_SECRET = 'secreto-de-prueba';
    await request(app).get('/api/cron/demo').set('Authorization', 'Bearer otro').expect(404);
    await prisma.seguimientos.updateMany({ where: { parcera_documento: '1090000001' }, data: { fecha_acompanamiento: new Date('2026-01-10') } });
    const ajeno = () => prisma.seguimientos.findFirst({ where: { parcera_documento: '2000000003' } });
    const antes = await ajeno();
    const llamar = async () => (await request(app).get('/api/cron/demo').set('Authorization', 'Bearer secreto-de-prueba').expect(200)).body.dias;
    expect(await llamar()).toBeGreaterThan(0);
    expect(await llamar()).toBe(0);
    expect((await ajeno()).fecha_acompanamiento).toEqual(antes.fecha_acompanamiento);
  });
});
