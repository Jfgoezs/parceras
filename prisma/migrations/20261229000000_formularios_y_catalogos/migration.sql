-- Catálogos administrables (antes estaban escritos en el frontend)
CREATE TABLE catalogo_items (
    id SERIAL PRIMARY KEY,
    catalogo VARCHAR(50) NOT NULL,
    codigo VARCHAR(60) NOT NULL,
    etiqueta VARCHAR(200) NOT NULL,
    color VARCHAR(20),
    orden INTEGER NOT NULL DEFAULT 0,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_catalogo_items_codigo UNIQUE (catalogo, codigo)
);
CREATE TRIGGER trg_catalogo_items_updated_at
BEFORE UPDATE ON catalogo_items
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Estos valores ahora se validan contra catalogo_items
ALTER TABLE parceras DROP CONSTRAINT ck_parceras_tipo_documento;
ALTER TABLE psicologos DROP CONSTRAINT ck_psicologos_tipo_documento;
ALTER TABLE oportunidades DROP CONSTRAINT oportunidades_tipo_oportunidad_check;

-- Archivado en lugar de borrado
ALTER TABLE parceras ADD COLUMN archivada_at TIMESTAMPTZ;

-- Borrar un psicólogo ya no puede arrastrar a sus parceras
ALTER TABLE parceras DROP CONSTRAINT parceras_psicologo_documento_fkey;
ALTER TABLE parceras ADD CONSTRAINT parceras_psicologo_documento_fkey
    FOREIGN KEY (psicologo_documento) REFERENCES psicologos(documento) ON DELETE RESTRICT;

-- Caracterización: preguntas del formulario 2025-2 que no tenían columna
ALTER TABLE caracterizacion
    ADD COLUMN telefono_emergencia VARCHAR(20),
    ADD COLUMN nombre_emergencia VARCHAR(200),
    ADD COLUMN hechos_victimizantes TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN registro_unico_victimas VARCHAR(30),
    ADD COLUMN explotacion_sexual VARCHAR(30),
    ADD COLUMN trata_personas VARCHAR(30),
    ADD COLUMN condicion_calle VARCHAR(60),
    ADD COLUMN doc_tarjeta_identidad VARCHAR(30),
    ADD COLUMN doc_cedula VARCHAR(30),
    ADD COLUMN doc_ppt VARCHAR(30),
    ADD COLUMN doc_libreta_militar VARCHAR(30),
    ADD COLUMN tiene_hijos BOOLEAN,
    ADD COLUMN edades_hijos VARCHAR(100),
    ADD COLUMN menores_sin_buen_comienzo BOOLEAN,
    ADD COLUMN personas_hogar INTEGER,
    ADD COLUMN parentescos TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN sustancias TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN estrato INTEGER,
    ADD COLUMN estudia_clei BOOLEAN;

-- Preguntas con tercera opción ("No aplica")
ALTER TABLE caracterizacion
    ALTER COLUMN participa_pormisderechos DROP DEFAULT,
    ALTER COLUMN participa_pormisderechos DROP NOT NULL,
    ALTER COLUMN participa_pormisderechos TYPE VARCHAR(30) USING CASE WHEN participa_pormisderechos THEN 'SI' END,
    ALTER COLUMN tiene_saber11 DROP DEFAULT,
    ALTER COLUMN tiene_saber11 DROP NOT NULL,
    ALTER COLUMN tiene_saber11 TYPE VARCHAR(30) USING CASE WHEN tiene_saber11 THEN 'SI' END;

-- Sí/No sin responder debe quedar vacío, no "No"
ALTER TABLE caracterizacion
    ALTER COLUMN inseguridad_alimentaria DROP NOT NULL, ALTER COLUMN inseguridad_alimentaria DROP DEFAULT,
    ALTER COLUMN consume_spa DROP NOT NULL, ALTER COLUMN consume_spa DROP DEFAULT,
    ALTER COLUMN tiene_diploma DROP NOT NULL, ALTER COLUMN tiene_diploma DROP DEFAULT,
    ALTER COLUMN estudia_actualmente DROP NOT NULL, ALTER COLUMN estudia_actualmente DROP DEFAULT,
    ALTER COLUMN experiencia_laboral DROP NOT NULL, ALTER COLUMN experiencia_laboral DROP DEFAULT,
    ALTER COLUMN cuenta_bancaria DROP NOT NULL, ALTER COLUMN cuenta_bancaria DROP DEFAULT,
    ALTER COLUMN tiene_rut DROP NOT NULL, ALTER COLUMN tiene_rut DROP DEFAULT,
    ALTER COLUMN tiene_hoja_vida DROP NOT NULL, ALTER COLUMN tiene_hoja_vida DROP DEFAULT,
    ALTER COLUMN quiere_trabajar DROP NOT NULL, ALTER COLUMN quiere_trabajar DROP DEFAULT,
    ALTER COLUMN quiere_estudiar DROP NOT NULL, ALTER COLUMN quiere_estudiar DROP DEFAULT,
    ALTER COLUMN quiere_emprender DROP NOT NULL, ALTER COLUMN quiere_emprender DROP DEFAULT,
    ALTER COLUMN tiene_emprendimiento DROP NOT NULL, ALTER COLUMN tiene_emprendimiento DROP DEFAULT;

-- Preguntas de selección múltiple: de texto a lista, conservando lo escrito
ALTER TABLE caracterizacion
    ALTER COLUMN necesidades_salud TYPE TEXT[] USING CASE WHEN COALESCE(necesidades_salud,'')='' THEN '{}' ELSE ARRAY[necesidades_salud] END,
    ALTER COLUMN lugar_ejerce TYPE TEXT[] USING CASE WHEN COALESCE(lugar_ejerce,'')='' THEN '{}' ELSE ARRAY[lugar_ejerce::text] END,
    ALTER COLUMN campos_experiencia TYPE TEXT[] USING CASE WHEN COALESCE(campos_experiencia,'')='' THEN '{}' ELSE ARRAY[campos_experiencia] END,
    ALTER COLUMN campos_interes_trabajo TYPE TEXT[] USING CASE WHEN COALESCE(campos_interes_trabajo,'')='' THEN '{}' ELSE ARRAY[campos_interes_trabajo] END,
    ALTER COLUMN campos_interes_estudio TYPE TEXT[] USING CASE WHEN COALESCE(campos_interes_estudio,'')='' THEN '{}' ELSE ARRAY[campos_interes_estudio] END,
    ALTER COLUMN campos_interes_emprendimiento TYPE TEXT[] USING CASE WHEN COALESCE(campos_interes_emprendimiento,'')='' THEN '{}' ELSE ARRAY[campos_interes_emprendimiento] END,
    ALTER COLUMN pasatiempos TYPE TEXT[] USING CASE WHEN COALESCE(pasatiempos,'')='' THEN '{}' ELSE ARRAY[pasatiempos] END;
ALTER TABLE caracterizacion
    ALTER COLUMN necesidades_salud SET DEFAULT '{}', ALTER COLUMN necesidades_salud SET NOT NULL,
    ALTER COLUMN lugar_ejerce SET DEFAULT '{}', ALTER COLUMN lugar_ejerce SET NOT NULL,
    ALTER COLUMN campos_experiencia SET DEFAULT '{}', ALTER COLUMN campos_experiencia SET NOT NULL,
    ALTER COLUMN campos_interes_trabajo SET DEFAULT '{}', ALTER COLUMN campos_interes_trabajo SET NOT NULL,
    ALTER COLUMN campos_interes_estudio SET DEFAULT '{}', ALTER COLUMN campos_interes_estudio SET NOT NULL,
    ALTER COLUMN campos_interes_emprendimiento SET DEFAULT '{}', ALTER COLUMN campos_interes_emprendimiento SET NOT NULL,
    ALTER COLUMN pasatiempos SET DEFAULT '{}', ALTER COLUMN pasatiempos SET NOT NULL;

-- Valores antiguos equivalentes a los códigos de los catálogos
UPDATE parceras SET genero = 'FEMENINO' WHERE genero = 'F';
UPDATE parceras SET genero = 'MASCULINO' WHERE genero = 'M';
UPDATE parceras SET comuna = lpad(substring(comuna from '^Comuna (\d{1,2})$'), 2, '0') WHERE comuna ~ '^Comuna \d{1,2}$';
UPDATE caracterizacion SET comuna = lpad(substring(comuna from '^Comuna (\d{1,2})$'), 2, '0') WHERE comuna ~ '^Comuna \d{1,2}$';
UPDATE caracterizacion SET sexo = CASE sexo WHEN 'FEMENINO' THEN 'MUJER' WHEN 'MASCULINO' THEN 'HOMBRE' ELSE sexo END;
