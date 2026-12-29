// Valores iniciales de los catálogos: [codigo, etiqueta, color?]
const ocupaciones = [
  ['ATENCION_CLIENTE', 'Atención al cliente'], ['VENTAS', 'Ventas'], ['MARKETING', 'Marketing y publicidad'],
  ['TECNOLOGIA', 'Tecnología y programación'], ['EDUCACION', 'Educación y formación'], ['HOSTELERIA', 'Hostelería y turismo'],
  ['CONSTRUCCION', 'Construcción y reparaciones'], ['ADMINISTRACION', 'Administración y oficina'], ['ARTE', 'Arte y diseño'],
  ['SALUD', 'Salud y bienestar'], ['LOGISTICA', 'Logística y transporte'], ['RECURSOS_HUMANOS', 'Recursos humanos'],
  ['LEGAL', 'Legal y jurídico'], ['FINANZAS', 'Finanzas y contabilidad'], ['COMUNICACION', 'Comunicación y medios'],
  ['INVESTIGACION', 'Investigación y desarrollo'], ['AGRICULTURA', 'Agricultura y medio ambiente'], ['SEGURIDAD', 'Seguridad y protección'],
  ['SERVICIOS_GENERALES', 'Servicios generales'], ['GASTRONOMIA', 'Gastronomía y servicios de alimentos'], ['BELLEZA', 'Belleza y estética'],
];
const otros = ['OTROS', 'Otros'];
const siNo = [['SI', 'Sí'], ['NO', 'No']];

export const VALORES = {
  tipo_documento: [
    ['CC', 'Cédula de Ciudadanía'], ['TI', 'Tarjeta de Identidad'], ['PPT', 'Permiso por Protección Temporal'],
    ['CE', 'Cédula de Extranjería'], ['PA', 'Pasaporte'], ['PEP', 'Permiso Especial de Permanencia'], ['NIT', 'NIT'], ['OTRO', 'Otro'],
  ],
  genero: [['FEMENINO', 'Femenino'], ['MASCULINO', 'Masculino'], ['OTRO', 'Otro'], ['NO_DICE', 'Prefiero no decirlo']],
  escolaridad: [
    ['NINGUNA', 'Ninguna'], ['PRIMARIA_INCOMPLETA', 'Primaria incompleta'], ['PRIMARIA_COMPLETA', 'Primaria completa'],
    ['SECUNDARIA_INCOMPLETA', 'Secundaria incompleta'], ['SECUNDARIA_COMPLETA', 'Secundaria completa'], ['TECNICO', 'Técnico'],
    ['TECNOLOGO', 'Tecnólogo'], ['UNIVERSITARIO_INCOMPLETO', 'Universitario incompleto'], ['UNIVERSITARIO_COMPLETO', 'Universitario completo'], ['POSGRADO', 'Posgrado'],
  ],
  nacionalidad: [['Colombiana', 'Colombiana'], ['Venezolana', 'Venezolana'], ['Otra', 'Otra']],
  comuna: [
    ['01', '01 - Popular'], ['02', '02 - Santa Cruz'], ['03', '03 - Manrique'], ['04', '04 - Aranjuez'], ['05', '05 - Castilla'],
    ['06', '06 - Doce de Octubre'], ['07', '07 - Robledo'], ['08', '08 - Villa Hermosa'], ['09', '09 - Buenos Aires'], ['10', '10 - La Candelaria'],
    ['11', '11 - Laureles - Estadio'], ['12', '12 - La América'], ['13', '13 - San Javier'], ['14', '14 - El Poblado'], ['15', '15 - Guayabal'],
    ['16', '16 - Belén'], ['50', '50 - Palmitas'], ['60', '60 - San Cristóbal'], ['70', '70 - Altavista'], ['80', '80 - San Antonio de Prado'],
    ['90', '90 - Santa Elena'], ['FUERA', 'Fuera de Medellín'],
  ],
  tipo_oportunidad: [
    ['EDUCACION', 'Educación', 'purple'], ['EMPLEABILIDAD', 'Empleabilidad', 'cyan'], ['EMPRENDIMIENTO', 'Emprendimiento', 'magenta'],
    ['VISITA', 'Visita', 'gold'], ['OTRA', 'Otra', 'default'],
  ],
  sexo: [['MUJER', 'Mujer'], ['HOMBRE', 'Hombre'], ['INTERSEXUAL', 'Intersexual']],
  identidad_genero: [
    ['MUJER_CIS', 'Mujer cis'], ['HOMBRE_CIS', 'Hombre cis'], ['MUJER_TRANS', 'Mujer trans'], ['HOMBRE_TRANS', 'Hombre trans'],
    ['NO_BINARIO', 'No binario'], ['GENERO_FLUIDO', 'Género fluido'], ['OTRO', 'Otro'], ['NS_NR', 'No sabe / No responde'],
  ],
  discapacidad: [
    ['VISUAL', 'Visual'], ['PSICOSOCIAL', 'Psicosocial (mental)'], ['FISICA', 'Física'], ['AUDITIVA', 'Auditiva'],
    ['INTELECTUAL', 'Intelectual'], ['SORDOCEGUERA', 'Sordoceguera'], ['MULTIPLE', 'Múltiple'], ['NINGUNA', 'No tiene discapacidad'],
  ],
  grupo_etnico: [
    ['AFRO', 'Negro/Afrodescendiente o afrocolombiano'], ['PALENQUERO', 'Palenquero'], ['RAIZAL', 'Raizal'],
    ['RROM', 'Rrom o gitano'], ['INDIGENA', 'Indígena'], ['NINGUNA', 'Ninguna'],
  ],
  hecho_victimizante: [
    ['DESAPARICION', 'Desaparición forzada'], ['SECUESTRO', 'Secuestro'], ['RECLUTAMIENTO', 'Reclutamiento forzado y utilización'],
    ['DESPLAZAMIENTO', 'Desplazamiento forzado'], ['MINAS', 'Minas antipersonal, municiones sin explotar y artefactos explosivos'],
    ['LESIONES', 'Lesiones personales (permanentes o transitorias)'], ['DELITOS_SEXUALES', 'Delitos contra la integridad y libertad sexual'],
    ['DESPOJO', 'Abandono o despojo forzado'], ['DANO_BIENES', 'Daño en bienes muebles o inmuebles (terrorismo)'],
    ['AMENAZA', 'Amenaza a la vida, integridad y seguridad personal'], ['TORTURA', 'Tortura o tratos crueles, inhumanos o degradantes'],
    ['HOMICIDIO', 'Homicidio'], ['NINGUNA', 'Ninguna'], ['NS_NR', 'No sabe / No responde'],
  ],
  condicion_calle: [
    ['HABITANTE_CALLE', 'Habitante de la calle (residencia habitual)'], ['ALTA_PERMANENCIA', 'Alta permanencia en calle (no reside allí)'],
    ['NINGUNA', 'Ninguna de las anteriores'], ['NS_NR', 'No sabe / No responde'],
  ],
  estado_documento: [
    ['VIGENTE', 'Lo tengo vigente'], ['VENCIDO', 'Lo tuve, está vencido o perdido'], ['NUNCA', 'Nunca lo he tenido'], ['TRAMITE', 'En trámite'], ['NO_APLICA', 'No aplica'],
  ],
  estado_civil: [
    ['SOLTERO', 'Soltero(a)'], ['CASADO', 'Casado(a)'], ['VIUDO', 'Viudo(a)'], ['SEPARADO', 'Separado(a) o divorciado(a)'],
    ['PAREJA_MENOS_2', 'Vive en pareja hace menos de dos años'], ['PAREJA_MAS_2', 'Vive en pareja hace más de dos años'],
  ],
  regimen_salud: [['CONTRIBUTIVO', 'Contributivo'], ['BENEFICIARIO', 'Beneficiario'], ['SUBSIDIADO', 'Subsidiado'], ['NO_AFILIADO', 'No está afiliado']],
  parentesco: [
    ['MADRE', 'Madre'], ['PADRE', 'Padre'], ['HERMANOS', 'Hermanos'], ['HIJOS', 'Hijos'], ['PAREJA', 'Pareja'],
    ['FAMILIARES', 'Familiares (tíos, primos, abuelos)'], ['AMIGOS', 'Amigos o compañeros de cuarto'],
  ],
  necesidad_salud: [
    ['SALUD_MENTAL', 'Salud mental y adicciones'], ['ADULTO_MAYOR', 'Adulto mayor en riesgo'], ['DISCAPACIDAD', 'Discapacidad'],
    ['ASEGURAMIENTO', 'Dificultades de aseguramiento'], ['SALUD_SEXUAL', 'Riesgo en salud sexual'], ['RIESGO_SUICIDA', 'Riesgo suicida'],
    ['SALUD_BUCAL', 'Problemas en salud bucal'], ['SALUD_VISUAL', 'Problemas en salud visual'], ['DESNUTRICION', 'Riesgo de desnutrición'], ['NINGUNA', 'Ninguna'],
  ],
  sustancia: [['MARIHUANA', 'Marihuana'], ['TUSI', 'Tusi'], ['PERICO', 'Perico'], ['ALCOHOL', 'Alcohol'], otros],
  forma_tenencia: [
    ['PROPIA', 'Propia'], ['ALQUILADA', 'Alquilada'], ['PRESTADA', 'Prestada'], ['INVADIDA', 'Invadida'],
    ['POSESION', 'En posesión (sin título formal)'], ['SUCESION', 'Sucesión'], ['SIN_DATO', 'Sin dato'], ['NO_APLICA', 'No aplica'],
  ],
  lugar_ejerce: [
    ['CANDELARIA', 'Candelaria (Veracruz, Parque Berrío, Plaza Botero...)'], ['PARQUE_LLERAS', 'Parque Lleras'],
    ['WEBCAM', 'Modelo webcam'], ['LA_RAYA', 'La Raya'], ['OTRO', 'Otro'],
  ],
  nivel_educativo: [
    ['NINGUNO', 'Ninguno'], ['PRIMARIA', 'Primaria'], ['SEXTO', 'Sexto'], ['SEPTIMO', 'Séptimo'], ['OCTAVO', 'Octavo'], ['NOVENO', 'Noveno'],
    ['DECIMO', 'Décimo'], ['BACHILLERATO', 'Bachillerato'], ['BACHILLER_TECNICO', 'Bachiller técnico'], ['TECNICA', 'Técnica/tecnología'], ['PREGRADO', 'Pregrado'],
  ],
  rango_tiempo: [
    ['MENOS_6_MESES', 'Menos de seis meses'], ['6_12_MESES', 'De seis meses a un año'], ['1_2_ANIOS', 'De un año a dos años'], ['MAS_2_ANIOS', 'Más de dos años'],
  ],
  situacion_laboral: [...siNo, ['OCASIONAL', 'Ocasionalmente']],
  campo_ocupacional: [...ocupaciones, otros],
  campo_estudio: [...ocupaciones, ['RETOMAR_ESTUDIOS', 'Retomar educación primaria o secundaria'], otros],
  pasatiempo: [
    ['ARTE', 'Arte y creatividad'], ['DEPORTES', 'Deportes y actividad física'], ['TECNOLOGIA', 'Tecnología y videojuegos'], ['CINE', 'Cine y series'],
    ['MUSICA', 'Música y danza'], ['LECTURA', 'Lectura y escritura'], ['FOTOGRAFIA', 'Fotografía y video'], ['COLECCIONISMO', 'Coleccionismo'],
    ['VOLUNTARIADO', 'Voluntariado y acción social'], ['NINGUNO', 'Ninguno'],
  ],
  si_no_ns: [...siNo, ['NS_NR', 'No sabe / No responde']],
  si_no_pnr: [...siNo, ['PNR', 'Prefiere no responder']],
  si_no_na: [...siNo, ['NO_APLICA', 'No aplica']],
};
