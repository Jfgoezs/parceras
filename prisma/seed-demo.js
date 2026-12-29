// Datos ficticios para la demo. Se detiene si no se autoriza de forma explícita o si ya hay parceras.
import bcrypt from 'bcryptjs';
import prisma from '../server/db.js';

const { DEMO_PASSWORD, ALLOW_DEMO_SEED } = process.env;
if (ALLOW_DEMO_SEED !== 'true' || (DEMO_PASSWORD ?? '').length < 8) {
  console.error('Define ALLOW_DEMO_SEED=true y DEMO_PASSWORD (mínimo 8 caracteres).');
  process.exit(1);
}
if (await prisma.parceras.count()) {
  console.log('Ya hay parceras registradas; no se cambió nada.');
  process.exit(0);
}

const dia = (n) => new Date(new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10));
const password_hash = await bcrypt.hash(DEMO_PASSWORD, 10);

await prisma.$transaction(async (tx) => {
  const psicologa = (email, nombre_completo, documento, especialidad) =>
    tx.usuarios.create({
      data: { email, nombre_completo, password_hash, rol: 'PSICOLOGO', psicologos: { create: { documento, telefono: '3000000000', especialidad } } },
    });
  await psicologa('psicologa1@demo.example', 'Psicóloga Demo Uno', '1000000001', 'Psicología social');
  await psicologa('psicologa2@demo.example', 'Psicóloga Demo Dos', '1000000002', 'Psicología clínica');
  await tx.usuarios.create({ data: { email: 'admin@demo.example', nombre_completo: 'Administración Demo', password_hash, rol: 'ADMIN' } });

  const base = { nacionalidad: 'Colombiana', genero: 'FEMENINO', telefono: '3000000000', direccion: 'Dirección ficticia', sector: 'Zona urbana' };
  const parceras = [
    ['1090000001', 'Laura Ejemplo', '2003-03-12', '11', 0, 'SECUNDARIA_COMPLETA', '1000000001'],
    ['1090000002', 'Paola Ejemplo', '1994-08-22', '16', 4, 'TECNICO', '1000000001'],
    ['1090000003', 'Daniela Ejemplo', '1998-01-05', '09', 2, 'UNIVERSITARIO_INCOMPLETO', '1000000001'],
    ['1090000004', 'Sofía Ejemplo', '2005-11-18', '07', 1, 'SECUNDARIA_COMPLETA', '1000000002'],
    ['1090000005', 'Mariana Ejemplo', '1990-06-30', '10', 5, 'PRIMARIA_COMPLETA', '1000000002'],
  ];
  for (const [documento, nombre_completo, nacimiento, comuna, numero_hijos, escolaridad, psicologo_documento] of parceras) {
    await tx.parceras.create({
      data: { ...base, documento, nombre_completo, fecha_nacimiento: new Date(nacimiento), comuna, numero_hijos, escolaridad, psicologo_documento },
    });
  }

  const caracterizacion = { profesional_encargada: 'Psicóloga Demo Uno', tipo_documento: 'CC', sexo: 'MUJER', identidad_genero: 'MUJER_CIS', nacionalidad: 'Colombiana', regimen_salud: 'SUBSIDIADO', quiere_estudiar: true, campos_interes_estudio: ['BELLEZA', 'GASTRONOMIA'] };
  await tx.caracterizacion.createMany({
    data: [
      { ...caracterizacion, parcera_documento: '1090000001', numero_documento: '1090000001', primer_nombre: 'Laura', primer_apellido: 'Ejemplo', fecha_nacimiento: new Date('2003-03-12'), comuna: '11', tiene_hijos: false },
      { ...caracterizacion, parcera_documento: '1090000002', numero_documento: '1090000002', primer_nombre: 'Paola', primer_apellido: 'Ejemplo', fecha_nacimiento: new Date('1994-08-22'), comuna: '16', tiene_hijos: true, numero_hijos: 4, tiene_emprendimiento: true, tipo_emprendimiento: 'Venta de postres' },
    ],
  });
  await tx.seguimientos.createMany({
    data: [
      { parcera_documento: '1090000001', profesional_psicosocial: 'Psicóloga Demo Uno', fecha_acompanamiento: dia(20), duracion_minutos: 60, ninguna: true },
      { parcera_documento: '1090000001', profesional_psicosocial: 'Psicóloga Demo Uno', fecha_acompanamiento: dia(6), duracion_minutos: 45, tendencias_ansiosas: true },
      { parcera_documento: '1090000004', profesional_psicosocial: 'Psicóloga Demo Dos', fecha_acompanamiento: dia(3), duracion_minutos: 50, familia_sin_comida_30dias: true, ninguna: true },
    ],
  });
  await tx.oportunidades.createMany({
    data: [
      { parcera_documento: '1090000001', tipo_oportunidad: 'EDUCACION', descripcion: 'Curso técnico de belleza', estado: 'en_proceso', origen: 'Búsqueda activa', fecha_registro: dia(12) },
      { parcera_documento: '1090000002', tipo_oportunidad: 'EMPRENDIMIENTO', descripcion: 'Capital semilla para repostería', estado: 'cerrada', origen: 'Recomendación', fecha_registro: dia(30), fecha_cierre: dia(2) },
      { parcera_documento: '1090000004', tipo_oportunidad: 'EMPLEABILIDAD', descripcion: 'Entrevista en almacén', estado: 'pendiente', fecha_registro: dia(1) },
    ],
  });
}, { timeout: 30_000 });

console.log('Demo creada: admin@demo.example, psicologa1@demo.example y psicologa2@demo.example, con la clave de DEMO_PASSWORD.');
await prisma.$disconnect();
