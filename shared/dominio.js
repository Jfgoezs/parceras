// Reglas compartidas entre frontend y API.

/** Catálogos que usa la aplicación. Los valores viven en la tabla catalogo_items. */
export const CATALOGOS = {
  tipo_documento: 'Tipos de documento',
  genero: 'Género (registro)',
  escolaridad: 'Escolaridad (registro)',
  nacionalidad: 'Nacionalidades',
  comuna: 'Comunas y corregimientos',
  tipo_oportunidad: 'Tipos de oportunidad',
  sexo: 'Sexo',
  identidad_genero: 'Identidad de género',
  discapacidad: 'Discapacidad',
  grupo_etnico: 'Grupos étnicos',
  hecho_victimizante: 'Hechos victimizantes',
  condicion_calle: 'Condición de calle',
  estado_documento: 'Situación de documentos',
  estado_civil: 'Estado civil',
  regimen_salud: 'Régimen de salud',
  parentesco: 'Parentescos',
  necesidad_salud: 'Necesidades en salud',
  sustancia: 'Sustancias',
  forma_tenencia: 'Tenencia de vivienda',
  lugar_ejerce: 'Lugares donde ejerce',
  nivel_educativo: 'Nivel educativo',
  rango_tiempo: 'Rangos de tiempo',
  situacion_laboral: 'Situación laboral',
  campo_ocupacional: 'Campos ocupacionales',
  campo_estudio: 'Campos de estudio',
  pasatiempo: 'Pasatiempos',
  si_no_ns: 'Sí / No / No sabe',
  si_no_pnr: 'Sí / No / Prefiere no responder',
  si_no_na: 'Sí / No / No aplica',
};

/** Los estados son lógica del sistema (dashboard, fecha de cierre), por eso no son un catálogo. */
export const ESTADOS_OPORTUNIDAD = [
  { codigo: 'pendiente', etiqueta: 'Pendiente', color: 'orange' },
  { codigo: 'en_proceso', etiqueta: 'En proceso', color: 'blue' },
  { codigo: 'cerrada', etiqueta: 'Cerrada', color: 'green' },
];

export const RIESGOS = [
  { campo: 'violencia_intrafamiliar', etiqueta: 'Violencia intrafamiliar' },
  { campo: 'violencia_sexual', etiqueta: 'Violencia sexual' },
  { campo: 'consumo_sustancias', etiqueta: 'Consumo de sustancias' },
  { campo: 'autolesiones_conducta_suicida', etiqueta: 'Autolesiones y/o conductas suicidas' },
  { campo: 'amenazas', etiqueta: 'Recibir amenazas' },
  { campo: 'tendencias_depresivas', etiqueta: 'Tendencias depresivas' },
  { campo: 'tendencias_ansiosas', etiqueta: 'Tendencias ansiosas' },
];

/** Días sin acompañamiento a partir de los cuales una parcera requiere atención. */
export const DIAS_SIN_SEGUIMIENTO = 30;

export const TIPOS_EVIDENCIA = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.txt': 'text/plain',
};
export const MAX_EVIDENCIA_BYTES = 10 * 1024 * 1024;

const REGLAS_DOCUMENTO = {
  CC: [/^\d{6,10}$/, 'La cédula debe tener entre 6 y 10 dígitos'],
  TI: [/^\d{10,11}$/, 'La tarjeta de identidad debe tener 10 u 11 dígitos'],
};

/** Devuelve el mensaje de error o null si el número es válido para ese tipo. */
export function errorDocumento(tipo, numero) {
  const [patron, mensaje] = REGLAS_DOCUMENTO[tipo] ?? [/^[A-Za-z0-9-]{4,20}$/, 'Usa entre 4 y 20 letras, números o guiones'];
  return patron.test(numero ?? '') ? null : mensaje;
}

/** Etiqueta del programa para la tabla de parceras. */
export function etiquetaParcera({ numero_hijos: hijos, edad }) {
  if (hijos > 3) return { texto: 'Vulnerable', color: 'red' };
  if (edad && edad < 25) return { texto: 'Joven', color: 'blue' };
  return { texto: 'Activa', color: 'green' };
}

/** Edad a partir de 'YYYY-MM-DD'. */
export function calcularEdad(fecha, hoy = new Date()) {
  if (!fecha) return null;
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const cumplio = hoy.getMonth() + 1 > mes || (hoy.getMonth() + 1 === mes && hoy.getDate() >= dia);
  return hoy.getFullYear() - anio - (cumplio ? 0 : 1);
}

/** Cuentas públicas de la demo, de solo lectura. Se muestran en el login y las crea prisma/seed-visitantes.js. */
export const ACCESOS_DEMO = [
  { usuario: 'admin', clave: 'admin', rol: 'ADMIN', nombre: 'Admin Demo', descripcion: 'Administración', detalle: 'Todo el programa' },
  { usuario: 'user', clave: 'user', rol: 'PSICOLOGO', nombre: 'Usuario Demo', descripcion: 'Psicología', detalle: 'Solo sus parceras asignadas' },
];
