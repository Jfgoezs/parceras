// Agrega 32 parceras ficticias con historial para que el panel tenga qué mostrar. Siempre genera los mismos datos.
import prisma from '../server/db.js';
import { RIESGOS } from '../shared/dominio.js';

if (process.env.ALLOW_DEMO_SEED !== 'true') {
  console.error('Define ALLOW_DEMO_SEED=true. Este script crea datos ficticios.');
  process.exit(1);
}
const PRIMERA = 1090000101;
if (await prisma.parceras.findUnique({ where: { documento: String(PRIMERA) } })) {
  console.log('Los datos ampliados ya existían; no se cambió nada.');
  process.exit(0);
}
const equipo = await prisma.psicologos.findMany({ where: { documento: { in: ['1000000001', '1000000002', '1000000003'] } }, include: { usuarios: true }, orderBy: { documento: 'asc' } });
if (equipo.length < 3) {
  console.error('Ejecuta antes db:seed:demo y db:seed:visitantes.');
  process.exit(1);
}

let semilla = 7;
const azar = () => { // mulberry32
  semilla = (semilla + 0x6d2b79f5) | 0;
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const entre = (min, max) => min + Math.floor(azar() * (max - min + 1));
const elegir = (lista) => lista[entre(0, lista.length - 1)];
const momento = (dias) => new Date(Date.now() - dias * 86_400_000);
const dia = (dias) => new Date(momento(dias).toISOString().slice(0, 10));

const NOMBRES = ['Alejandra', 'Andrea', 'Ángela', 'Carolina', 'Catalina', 'Claudia', 'Diana', 'Elena', 'Estefanía', 'Gabriela', 'Gloria', 'Ingrid', 'Jimena', 'Juliana', 'Karen', 'Lina', 'Lorena', 'Luisa', 'Manuela', 'Marcela', 'Marisol', 'Melissa', 'Natalia', 'Paula', 'Rocío', 'Salomé', 'Sandra', 'Tatiana', 'Verónica', 'Viviana', 'Ximena', 'Yuliana'];
// Repetir un código le da más peso
const COMUNAS = ['10', '10', '10', '10', '01', '01', '01', '03', '03', '03', '08', '08', '13', '13', '13', '02', '04', '04', '06', '07', '09', '16', '60'];
const ESCOLARIDAD = ['PRIMARIA_COMPLETA', 'SECUNDARIA_INCOMPLETA', 'SECUNDARIA_INCOMPLETA', 'SECUNDARIA_COMPLETA', 'SECUNDARIA_COMPLETA', 'TECNICO', 'UNIVERSITARIO_INCOMPLETO'];
const PESO_RIESGOS = [3, 1, 3, 1, 2, 4, 6].flatMap((peso, i) => Array(peso).fill(RIESGOS[i].campo));
const OPORTUNIDADES = [
  ['EDUCACION', 'Validación del bachillerato', 'Convocatoria'], ['EDUCACION', 'Curso de sistemas básicos', 'Búsqueda activa'], ['EDUCACION', 'Técnica en cocina', 'Convocatoria'],
  ['EMPLEABILIDAD', 'Vacante en servicio al cliente', 'Búsqueda activa'], ['EMPLEABILIDAD', 'Taller de hoja de vida y entrevista', 'Programa'],
  ['EMPRENDIMIENTO', 'Asesoría para formalizar su negocio', 'Recomendación'], ['EMPRENDIMIENTO', 'Feria de emprendimiento', 'Programa'], ['VISITA', 'Visita a centro cultural', 'Programa'],
];

const datos = { parceras: [], caracterizacion: [], seguimientos: [], oportunidades: [] };
NOMBRES.forEach((nombre, i) => {
  const documento = String(PRIMERA + i);
  const psicologo = equipo[i % equipo.length];
  const profesional = psicologo.usuarios.nombre_completo;
  const alta = entre(40, 175);
  const hijos = elegir([0, 0, 1, 1, 2, 2, 3, 4]);
  const comuna = elegir(COMUNAS);
  const fecha_nacimiento = new Date(Date.UTC(entre(1984, 2006), entre(0, 11), entre(1, 28)));
  datos.parceras.push({ documento, nombre_completo: `${nombre} Ejemplo`, psicologo_documento: psicologo.documento, tipo_documento: 'CC', fecha_nacimiento, genero: 'FEMENINO', nacionalidad: elegir(['Colombiana', 'Colombiana', 'Colombiana', 'Venezolana']), telefono: '3000000000', direccion: 'Dirección ficticia', sector: 'Zona urbana', comuna, numero_hijos: hijos, escolaridad: elegir(ESCOLARIDAD), created_at: momento(alta) });

  if (azar() < 0.75) {
    const estudia = azar() < 0.5;
    datos.caracterizacion.push({ parcera_documento: documento, profesional_encargada: profesional, tipo_documento: 'CC', numero_documento: documento, primer_nombre: nombre, primer_apellido: 'Ejemplo', fecha_nacimiento, comuna, sexo: 'MUJER', identidad_genero: 'MUJER_CIS', regimen_salud: 'SUBSIDIADO', tiene_hijos: hijos > 0, numero_hijos: hijos, estrato: entre(1, 3), personas_hogar: entre(1, 6), quiere_estudiar: estudia, campos_interes_estudio: estudia ? [elegir(['BELLEZA', 'GASTRONOMIA'])] : [], created_at: momento(alta - 2) });
  }

  // Tres de cada cuatro están al día; las demás dejan de tener seguimiento y aparecen en las alertas
  let hace = azar() < 0.75 ? entre(1, 26) : entre(34, 75);
  while (hace < alta) {
    const riesgos = azar() < 0.35 ? new Set([elegir(PESO_RIESGOS), ...(azar() < 0.35 ? [elegir(PESO_RIESGOS)] : [])]) : new Set();
    datos.seguimientos.push({ parcera_documento: documento, profesional_psicosocial: profesional, fecha_acompanamiento: dia(hace), duracion_minutos: elegir([30, 45, 45, 60, 60, 90]), familia_sin_comida_30dias: azar() < 0.2, ninguna: !riesgos.size, ...Object.fromEntries(RIESGOS.map((r) => [r.campo, riesgos.has(r.campo)])), created_at: momento(hace) });
    hace += entre(18, 45);
  }

  for (let n = entre(0, 2); n > 0; n--) {
    const [tipo_oportunidad, descripcion, origen] = elegir(OPORTUNIDADES);
    const registro = entre(6, alta - 1);
    const estado = elegir(['pendiente', 'en_proceso', 'en_proceso', 'cerrada', 'cerrada']);
    datos.oportunidades.push({ parcera_documento: documento, tipo_oportunidad, descripcion, origen, estado, fecha_registro: dia(registro), fecha_cierre: estado === 'cerrada' ? dia(entre(2, registro)) : null, created_at: momento(registro) });
  }
});

// Las ocho parceras de los otros scripts se crearon con fecha de hoy: su ingreso debe ser anterior a su historial
const primeras = { gte: '1090000001', lte: '1090000008' };
await prisma.$transaction([
  ...Object.entries(datos).map(([tabla, data]) => prisma[tabla].createMany({ data })),
  prisma.parceras.updateMany({ where: { documento: primeras }, data: { created_at: momento(30) } }),
  prisma.$executeRaw`UPDATE seguimientos SET created_at = fecha_acompanamiento + interval '15 hours' WHERE parcera_documento BETWEEN ${primeras.gte} AND ${primeras.lte}`,
  prisma.$executeRaw`UPDATE oportunidades SET created_at = fecha_registro + interval '15 hours' WHERE parcera_documento BETWEEN ${primeras.gte} AND ${primeras.lte}`,
]);
console.log('Agregado:', Object.entries(datos).map(([tabla, filas]) => `${filas.length} ${tabla}`).join(', '));
await prisma.$disconnect();
