// Única definición del formulario de caracterización (Momento 2).
// La usan el frontend para dibujarlo y la API para validarlo.
//
// tipo: texto | numero | fecha | si_no | opcion | multiple
// si: condición para mostrar la pregunta; si no se cumple, la respuesta se vacía.
// exclusivos: opciones que no se pueden combinar con otras.

const alternativo = 'En fuentes alternativas de ingresos a actividades sexuales pagas';

export const PASOS = [
  {
    titulo: 'Datos personales',
    campos: [
      { nombre: 'profesional_encargada', etiqueta: 'Profesional encargada', tipo: 'profesional', max: 200, requerido: true },
      { nombre: 'tipo_documento', etiqueta: 'Tipo de documento', tipo: 'opcion', catalogo: 'tipo_documento' },
      { nombre: 'numero_documento', etiqueta: 'Número de documento', tipo: 'texto', max: 20, ayuda: 'Sin puntos ni comas' },
      { nombre: 'primer_nombre', etiqueta: 'Primer nombre', tipo: 'texto', max: 100 },
      { nombre: 'segundo_nombre', etiqueta: 'Segundo nombre', tipo: 'texto', max: 100 },
      { nombre: 'primer_apellido', etiqueta: 'Primer apellido', tipo: 'texto', max: 100 },
      { nombre: 'segundo_apellido', etiqueta: 'Segundo apellido', tipo: 'texto', max: 100 },
      { nombre: 'fecha_nacimiento', etiqueta: 'Fecha de nacimiento', tipo: 'fecha' },
      { nombre: 'sexo', etiqueta: 'Sexo', tipo: 'opcion', catalogo: 'sexo', ayuda: 'Características biológicas y físicas usadas para asignar el género al nacer' },
      { nombre: 'identidad_genero', etiqueta: 'Identidad de género', tipo: 'opcion', catalogo: 'identidad_genero', ayuda: 'Percepción y manifestación personal del propio género' },
      { nombre: 'telefono', etiqueta: 'Teléfono de contacto', tipo: 'texto', max: 20 },
      { nombre: 'telefono_emergencia', etiqueta: 'Teléfono del contacto de emergencia', tipo: 'texto', max: 20 },
      { nombre: 'nombre_emergencia', etiqueta: 'Nombre del contacto de emergencia', tipo: 'texto', max: 200 },
      { nombre: 'correo', etiqueta: 'Correo electrónico', tipo: 'texto', max: 100, correo: true },
      { nombre: 'nacionalidad', etiqueta: 'Nacionalidad', tipo: 'opcion', catalogo: 'nacionalidad' },
    ],
  },
  {
    titulo: 'Condiciones y derechos',
    campos: [
      { nombre: 'tipo_discapacidad', etiqueta: '¿Presenta alguna condición de discapacidad?', tipo: 'opcion', catalogo: 'discapacidad' },
      { nombre: 'grupo_etnico', etiqueta: '¿Se identifica con alguno de estos grupos étnicos?', tipo: 'opcion', catalogo: 'grupo_etnico' },
      { nombre: 'hechos_victimizantes', etiqueta: '¿Usted o alguien de su hogar ha sido víctima de alguno de estos hechos en el marco del conflicto armado?', tipo: 'multiple', catalogo: 'hecho_victimizante', exclusivos: ['NINGUNA', 'NS_NR'], ancho: true },
      { nombre: 'registro_unico_victimas', etiqueta: '¿Está en el Registro Único de Víctimas?', tipo: 'opcion', catalogo: 'si_no_ns' },
      { nombre: 'explotacion_sexual', etiqueta: '¿Alguna vez ha sido víctima de explotación sexual?', tipo: 'opcion', catalogo: 'si_no_pnr' },
      { nombre: 'trata_personas', etiqueta: '¿Alguna vez ha sido víctima del delito de trata de personas?', tipo: 'opcion', catalogo: 'si_no_pnr' },
      { nombre: 'condicion_calle', etiqueta: '¿Cómo se clasifica mejor su situación actual?', tipo: 'opcion', catalogo: 'condicion_calle' },
      { nombre: 'doc_tarjeta_identidad', etiqueta: 'Situación de la tarjeta de identidad', tipo: 'opcion', catalogo: 'estado_documento' },
      { nombre: 'doc_cedula', etiqueta: 'Situación de la cédula', tipo: 'opcion', catalogo: 'estado_documento' },
      { nombre: 'doc_ppt', etiqueta: 'Situación del PPT', tipo: 'opcion', catalogo: 'estado_documento' },
      { nombre: 'doc_libreta_militar', etiqueta: 'Situación de la libreta militar', tipo: 'opcion', catalogo: 'estado_documento' },
      { nombre: 'estado_civil', etiqueta: 'Estado civil', tipo: 'opcion', catalogo: 'estado_civil' },
    ],
  },
  {
    titulo: 'Familia y salud',
    campos: [
      { nombre: 'regimen_salud', etiqueta: 'Régimen de salud', tipo: 'opcion', catalogo: 'regimen_salud' },
      { nombre: 'eps', etiqueta: 'EPS', tipo: 'texto', max: 100 },
      { nombre: 'tiene_hijos', etiqueta: '¿Tiene hijos?', tipo: 'si_no' },
      { nombre: 'numero_hijos', etiqueta: '¿Cuántos hijos tiene?', tipo: 'numero', min: 0, max: 20, vacio: 0, si: { campo: 'tiene_hijos', valor: true } },
      { nombre: 'edades_hijos', etiqueta: '¿Cuántos años tienen sus hijos?', tipo: 'texto', max: 100, patron: /^\d{1,2}(\s*,\s*\d{1,2})*$/, ayuda: 'Solo números separados por comas', si: { campo: 'tiene_hijos', valor: true } },
      { nombre: 'menores_sin_buen_comienzo', etiqueta: '¿Hay menores de 5 años en el hogar que no estén en Buen Comienzo?', tipo: 'si_no' },
      { nombre: 'personas_hogar', etiqueta: '¿Cuántas personas viven con usted?', tipo: 'numero', min: 0, max: 50 },
      { nombre: 'parentescos', etiqueta: '¿Cuáles son sus parentescos?', tipo: 'multiple', catalogo: 'parentesco', ancho: true, si: { campo: 'personas_hogar', minimo: 1 } },
      { nombre: 'necesidades_salud', etiqueta: 'Necesidades en salud, propias o de la familia', tipo: 'multiple', catalogo: 'necesidad_salud', exclusivos: ['NINGUNA'], ancho: true },
      { nombre: 'participa_pormisderechos', etiqueta: '¿Ha hecho parte del programa "Por Mis Derechos"?', tipo: 'opcion', catalogo: 'si_no_na' },
      { nombre: 'inseguridad_alimentaria', etiqueta: 'En los últimos 30 días, ¿su familia se quedó sin alguna comida por falta de dinero?', tipo: 'si_no' },
      { nombre: 'consume_spa', etiqueta: 'En los últimos 30 días, ¿ha consumido alguna sustancia psicoactiva?', tipo: 'si_no' },
      { nombre: 'sustancias', etiqueta: '¿Qué tipo de sustancia ha consumido?', tipo: 'multiple', catalogo: 'sustancia', ancho: true, si: { campo: 'consume_spa', valor: true } },
    ],
  },
  {
    titulo: 'Vivienda',
    campos: [
      { nombre: 'direccion', etiqueta: 'Dirección completa de residencia', tipo: 'texto', max: 300, ancho: true },
      { nombre: 'barrio', etiqueta: 'Barrio', tipo: 'texto', max: 100 },
      { nombre: 'comuna', etiqueta: 'Comuna de residencia', tipo: 'opcion', catalogo: 'comuna' },
      { nombre: 'estrato', etiqueta: 'Estrato socioeconómico', tipo: 'numero', min: 0, max: 6 },
      { nombre: 'forma_tenencia', etiqueta: 'Forma de tenencia de la vivienda', tipo: 'opcion', catalogo: 'forma_tenencia' },
      { nombre: 'lugar_ejerce', etiqueta: 'Lugar donde ejerce', tipo: 'multiple', catalogo: 'lugar_ejerce', ancho: true },
    ],
  },
  {
    titulo: 'Educación',
    campos: [
      { nombre: 'nivel_educativo', etiqueta: 'Último nivel educativo alcanzado', tipo: 'opcion', catalogo: 'nivel_educativo' },
      { nombre: 'tiene_diploma', etiqueta: '¿Tiene diploma, acta o constancia de ese nivel?', tipo: 'si_no' },
      { nombre: 'tiene_saber11', etiqueta: '¿Presentó las pruebas Saber 11?', tipo: 'opcion', catalogo: 'si_no_na' },
      { nombre: 'estudia_actualmente', etiqueta: '¿Está estudiando actualmente?', tipo: 'si_no' },
      { nombre: 'estudia_clei', etiqueta: '¿Estudia por Ciclos Lectivos Especiales Integrados (CLEI)?', tipo: 'si_no', si: { campo: 'estudia_actualmente', valor: true } },
      { nombre: 'tiempo_sin_estudiar', etiqueta: '¿Cuánto tiempo lleva sin estudiar?', tipo: 'opcion', catalogo: 'rango_tiempo', si: { campo: 'estudia_actualmente', valor: false } },
    ],
  },
  {
    titulo: 'Trabajo e intereses',
    campos: [
      { nombre: 'situacion_laboral_actual', etiqueta: '¿Está trabajando actualmente?', tipo: 'opcion', catalogo: 'situacion_laboral', ayuda: alternativo },
      { nombre: 'experiencia_laboral', etiqueta: '¿Tiene experiencia laboral?', tipo: 'si_no', ayuda: alternativo },
      { nombre: 'campos_experiencia', etiqueta: '¿En qué campos tiene experiencia?', tipo: 'multiple', catalogo: 'campo_ocupacional', ancho: true, si: { campo: 'experiencia_laboral', valor: true } },
      { nombre: 'tiempo_experiencia', etiqueta: '¿Cuánto tiempo de experiencia tiene?', tipo: 'opcion', catalogo: 'rango_tiempo', si: { campo: 'experiencia_laboral', valor: true } },
      { nombre: 'cuenta_bancaria', etiqueta: '¿Tiene cuenta bancaria?', tipo: 'si_no' },
      { nombre: 'tiene_rut', etiqueta: '¿Tiene RUT?', tipo: 'si_no' },
      { nombre: 'tiene_hoja_vida', etiqueta: '¿Tiene hoja de vida?', tipo: 'si_no' },
      { nombre: 'quiere_trabajar', etiqueta: '¿Le interesa trabajar?', tipo: 'si_no', ayuda: alternativo },
      { nombre: 'campos_interes_trabajo', etiqueta: '¿En qué campos le interesaría trabajar?', tipo: 'multiple', catalogo: 'campo_ocupacional', ancho: true, si: { campo: 'quiere_trabajar', valor: true } },
      { nombre: 'quiere_estudiar', etiqueta: '¿Le interesa estudiar?', tipo: 'si_no' },
      { nombre: 'campos_interes_estudio', etiqueta: '¿En qué campos le interesaría estudiar?', tipo: 'multiple', catalogo: 'campo_estudio', ancho: true, si: { campo: 'quiere_estudiar', valor: true } },
      { nombre: 'tiene_emprendimiento', etiqueta: '¿Tiene algún emprendimiento?', tipo: 'si_no' },
      { nombre: 'tipo_emprendimiento', etiqueta: '¿Cuál es su emprendimiento?', tipo: 'texto', max: 200, si: { campo: 'tiene_emprendimiento', valor: true } },
      { nombre: 'quiere_emprender', etiqueta: '¿Le interesa emprender?', tipo: 'si_no', si: { campo: 'tiene_emprendimiento', valor: false } },
      { nombre: 'campos_interes_emprendimiento', etiqueta: '¿En qué campos le interesaría emprender?', tipo: 'multiple', catalogo: 'campo_ocupacional', ancho: true, si: { campo: 'quiere_emprender', valor: true } },
      { nombre: 'pasatiempos', etiqueta: 'Pasatiempos', tipo: 'multiple', catalogo: 'pasatiempo', exclusivos: ['NINGUNO'], ancho: true },
    ],
  },
];

export const CAMPOS = PASOS.flatMap((paso) => paso.campos);

export function esVisible(campo, valores) {
  if (!campo.si) return true;
  const actual = valores?.[campo.si.campo];
  return campo.si.minimo !== undefined ? Number(actual) >= campo.si.minimo : actual === campo.si.valor;
}

/** Vacía las respuestas cuya pregunta quedó oculta. El orden importa: una condición puede depender de otra. */
export function limpiarOcultos(valores) {
  const limpio = { ...valores };
  for (const campo of CAMPOS) {
    if (!esVisible(campo, limpio)) limpio[campo.nombre] = campo.tipo === 'multiple' ? [] : (campo.vacio ?? null);
  }
  return limpio;
}

/** Al marcar una opción exclusiva ("Ninguna") quita las demás, y viceversa. */
export function aplicarExclusivos(seleccion, exclusivos = []) {
  const ultima = seleccion.at(-1);
  if (exclusivos.includes(ultima)) return [ultima];
  return seleccion.filter((codigo) => !exclusivos.includes(codigo));
}
