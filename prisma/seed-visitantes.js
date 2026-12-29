// Accesos públicos de la demo (solo lectura). La cuenta "user" trae sus propias parceras ficticias.
import bcrypt from 'bcryptjs';
import prisma from '../server/db.js';
import { ACCESOS_DEMO } from '../shared/dominio.js';

if (process.env.ALLOW_DEMO_SEED !== 'true') {
  console.error('Define ALLOW_DEMO_SEED=true. Estas cuentas tienen claves públicas: no las crees en una base con datos reales.');
  process.exit(1);
}

const FICHA = '1000000003';
const dia = (n) => new Date(new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10));

for (const { usuario: email, clave, rol, nombre: nombre_completo } of ACCESOS_DEMO) {
  const datos = { nombre_completo, rol, solo_lectura: true, password_hash: await bcrypt.hash(clave, 10) };
  await prisma.usuarios.upsert({ where: { email }, update: datos, create: { email, ...datos } });
}

if (await prisma.psicologos.findUnique({ where: { documento: FICHA } })) {
  console.log('Accesos actualizados; los datos de "user" ya existían.');
} else {
  const { id, nombre_completo: profesional } = await prisma.usuarios.findUnique({ where: { email: 'user' } });
  await prisma.$transaction(async (tx) => {
    await tx.psicologos.create({ data: { documento: FICHA, usuario_id: id, telefono: '3000000000', especialidad: 'Psicología comunitaria' } });
    const base = { tipo_documento: 'CC', nacionalidad: 'Colombiana', genero: 'FEMENINO', telefono: '3000000000', direccion: 'Dirección ficticia', sector: 'Zona urbana', psicologo_documento: FICHA };
    await tx.parceras.createMany({
      data: [
        { ...base, documento: '1090000006', nombre_completo: 'Camila Ejemplo', fecha_nacimiento: new Date('2002-04-17'), comuna: '08', numero_hijos: 1, escolaridad: 'SECUNDARIA_COMPLETA' },
        { ...base, documento: '1090000007', nombre_completo: 'Valentina Ejemplo', fecha_nacimiento: new Date('1992-09-03'), comuna: '13', numero_hijos: 4, escolaridad: 'TECNICO' },
        { ...base, documento: '1090000008', nombre_completo: 'Isabela Ejemplo', fecha_nacimiento: new Date('1997-12-21'), comuna: '03', numero_hijos: 0, escolaridad: 'UNIVERSITARIO_INCOMPLETO' },
      ],
    });
    const ficha = { profesional_encargada: profesional, tipo_documento: 'CC', sexo: 'MUJER', identidad_genero: 'MUJER_CIS', nacionalidad: 'Colombiana', regimen_salud: 'SUBSIDIADO', tiene_hijos: true, primer_apellido: 'Ejemplo' };
    await tx.caracterizacion.createMany({
      data: [
        { ...ficha, parcera_documento: '1090000006', numero_documento: '1090000006', primer_nombre: 'Camila', fecha_nacimiento: new Date('2002-04-17'), comuna: '08', numero_hijos: 1, quiere_estudiar: true, campos_interes_estudio: ['BELLEZA'] },
        { ...ficha, parcera_documento: '1090000007', numero_documento: '1090000007', primer_nombre: 'Valentina', fecha_nacimiento: new Date('1992-09-03'), comuna: '13', numero_hijos: 4, tiene_emprendimiento: true, tipo_emprendimiento: 'Confección de ropa' },
      ],
    });
    await tx.seguimientos.createMany({
      data: [
        { parcera_documento: '1090000006', profesional_psicosocial: profesional, fecha_acompanamiento: dia(15), duracion_minutos: 60, ninguna: true },
        { parcera_documento: '1090000006', profesional_psicosocial: profesional, fecha_acompanamiento: dia(4), duracion_minutos: 45, tendencias_ansiosas: true },
        { parcera_documento: '1090000007', profesional_psicosocial: profesional, fecha_acompanamiento: dia(8), duracion_minutos: 50, familia_sin_comida_30dias: true, ninguna: true },
      ],
    });
    await tx.oportunidades.createMany({
      data: [
        { parcera_documento: '1090000006', tipo_oportunidad: 'EDUCACION', descripcion: 'Beca para técnica en estética', estado: 'en_proceso', origen: 'Convocatoria', fecha_registro: dia(10) },
        { parcera_documento: '1090000007', tipo_oportunidad: 'EMPRENDIMIENTO', descripcion: 'Feria de emprendimiento local', estado: 'cerrada', origen: 'Recomendación', fecha_registro: dia(25), fecha_cierre: dia(5) },
        { parcera_documento: '1090000008', tipo_oportunidad: 'EMPLEABILIDAD', descripcion: 'Vacante de auxiliar administrativa', estado: 'pendiente', fecha_registro: dia(2) },
      ],
    });
  }, { timeout: 30_000 });
  console.log('Accesos públicos y datos de "user" creados.');
}
await prisma.$disconnect();
