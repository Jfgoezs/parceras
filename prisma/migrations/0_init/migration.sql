-- Esquema original (parceras.sql) sin los DROP TABLE. Si las tablas ya existen: npx prisma migrate resolve --applied 0_init

-- =========================
-- =========================

-- =========================
-- Función trigger updated_at
-- =========================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =========================
-- Tabla usuarios (auth)
-- - Sin username
-- - Con email único
-- - Con nombre_completo para mostrar en UI
-- =========================
CREATE TABLE public.usuarios (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(150) UNIQUE NOT NULL,
    nombre_completo VARCHAR(200) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL CHECK (rol IN ('ADMIN', 'PSICOLOGO')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_usuarios_updated_at
BEFORE UPDATE ON public.usuarios
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Índices útiles
CREATE INDEX IF NOT EXISTS idx_usuarios_rol ON public.usuarios (rol);

-- =========================
-- Tabla psicologos
-- - PK = documento (tu requisito #6)
-- - usuario_id 1:1 con usuarios
-- - updated_at + trigger (tu requisito #3)
-- - Sin email aquí (vive en usuarios)
-- =========================
CREATE TABLE public.psicologos (
    documento VARCHAR(20) PRIMARY KEY,
    tipo_documento VARCHAR(20) NOT NULL DEFAULT 'CC',
    usuario_id BIGINT UNIQUE NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,

    telefono VARCHAR(20),
    especialidad VARCHAR(100),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_psicologos_tipo_documento
      CHECK (tipo_documento IN ('CC','CE','TI','PA','NIT','PEP','PPT'))
);

CREATE TRIGGER trg_psicologos_updated_at
BEFORE UPDATE ON public.psicologos
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- (usuario_id ya es UNIQUE => ya tiene índice implícito)

-- =========================
-- Tabla parceras (Momento 1)
-- - PK = documento (tu requisito #6)
-- - Documento queda único globalmente por PK (tu requisito #2)
-- - Relación con psicologos por documento
-- =========================
CREATE TABLE public.parceras (
    documento VARCHAR(20) PRIMARY KEY,
    tipo_documento VARCHAR(20) NOT NULL DEFAULT 'CC',

    psicologo_documento VARCHAR(20) NOT NULL
      REFERENCES public.psicologos(documento) ON DELETE CASCADE,

    nombre_completo VARCHAR(200) NOT NULL,
    edad INTEGER,
    fecha_nacimiento DATE,
    genero VARCHAR(20),

    telefono VARCHAR(20),
    telefono_emergencia VARCHAR(20),

    nacionalidad VARCHAR(50),
    direccion TEXT,
    barrio VARCHAR(100),
    comuna VARCHAR(100),
    sector VARCHAR(100),

    numero_hijos INTEGER NOT NULL DEFAULT 0,
    parcera_referente VARCHAR(200),
    correo VARCHAR(100),

    escolaridad VARCHAR(100),
    emprendimiento TEXT,
    oportunidad_acercada TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_parceras_tipo_documento
      CHECK (tipo_documento IN ('CC','CE','TI','PA','NIT','PEP','PPT'))
);

CREATE TRIGGER trg_parceras_updated_at
BEFORE UPDATE ON public.parceras
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Índices (velocidad por FK + filtros típicos)
CREATE INDEX IF NOT EXISTS idx_parceras_psicologo_documento ON public.parceras (psicologo_documento);
CREATE INDEX IF NOT EXISTS idx_parceras_nombre ON public.parceras (nombre_completo);

-- =========================
-- Tabla caracterizacion (Momento 2)
-- RELACIÓN 1:1 con Parceras
-- - PK = parcera_documento (también es la cédula)
-- =========================
CREATE TABLE public.caracterizacion (
    parcera_documento VARCHAR(20) PRIMARY KEY
      REFERENCES public.parceras(documento) ON DELETE CASCADE,

    -- Información general
    profesional_encargada VARCHAR(200) NOT NULL,
    tipo_documento VARCHAR(20),
    numero_documento VARCHAR(20),
    primer_nombre VARCHAR(100),
    segundo_nombre VARCHAR(100),
    primer_apellido VARCHAR(100),
    segundo_apellido VARCHAR(100),
    fecha_nacimiento DATE,
    sexo VARCHAR(20),
    identidad_genero VARCHAR(50),
    orientacion_sexual VARCHAR(50),
    telefono VARCHAR(20),
    celular VARCHAR(20),
    correo VARCHAR(100),
    nacionalidad VARCHAR(50),

    -- Discapacidad y grupos especiales
    tiene_discapacidad BOOLEAN NOT NULL DEFAULT FALSE,
    tipo_discapacidad VARCHAR(100),
    grupo_etnico VARCHAR(100),
    victima_conflicto BOOLEAN NOT NULL DEFAULT FALSE,
    situacion_calle BOOLEAN NOT NULL DEFAULT FALSE,
    estado_civil VARCHAR(50),
    regimen_salud VARCHAR(100),
    eps VARCHAR(100),

    -- Información familiar
    numero_hijos INTEGER NOT NULL DEFAULT 0,
    vive_con_hijos BOOLEAN NOT NULL DEFAULT FALSE,
    composicion_hogar TEXT,

    -- Salud y vulneraciones
    necesidades_salud TEXT,
    participa_pormisderechos BOOLEAN NOT NULL DEFAULT FALSE,
    inseguridad_alimentaria BOOLEAN NOT NULL DEFAULT FALSE,
    consume_spa BOOLEAN NOT NULL DEFAULT FALSE,
    observaciones_salud TEXT,

    -- Ubicación y vivienda
    direccion TEXT,
    barrio VARCHAR(100),
    comuna VARCHAR(100),
    forma_tenencia VARCHAR(100),
    lugar_ejerce VARCHAR(200),

    -- Educación
    nivel_educativo VARCHAR(100),
    tiene_diploma BOOLEAN NOT NULL DEFAULT FALSE,
    tiene_saber11 BOOLEAN NOT NULL DEFAULT FALSE,
    estudia_actualmente BOOLEAN NOT NULL DEFAULT FALSE,
    tiempo_sin_estudiar VARCHAR(50),

    -- Situación laboral
    situacion_laboral_actual VARCHAR(100),
    experiencia_laboral BOOLEAN NOT NULL DEFAULT FALSE,
    campos_experiencia TEXT,
    tiempo_experiencia VARCHAR(50),
    cuenta_bancaria BOOLEAN NOT NULL DEFAULT FALSE,
    tiene_rut BOOLEAN NOT NULL DEFAULT FALSE,
    tiene_hoja_vida BOOLEAN NOT NULL DEFAULT FALSE,

    -- Intereses
    quiere_trabajar BOOLEAN NOT NULL DEFAULT FALSE,
    campos_interes_trabajo TEXT,
    quiere_estudiar BOOLEAN NOT NULL DEFAULT FALSE,
    campos_interes_estudio TEXT,
    quiere_emprender BOOLEAN NOT NULL DEFAULT FALSE,
    campos_interes_emprendimiento TEXT,

    -- Emprendimiento actual
    tiene_emprendimiento BOOLEAN NOT NULL DEFAULT FALSE,
    tipo_emprendimiento VARCHAR(200),

    -- Pasatiempos
    pasatiempos TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_caracterizacion_updated_at
BEFORE UPDATE ON public.caracterizacion
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- (PK ya indexa parcera_documento)

-- =========================
-- Tabla seguimientos (Momento 3)
-- - SIN duplicar documento/nombre (tu requisito #1)
-- =========================
CREATE TABLE public.seguimientos (
    id BIGSERIAL PRIMARY KEY,
    parcera_documento VARCHAR(20) NOT NULL
      REFERENCES public.parceras(documento) ON DELETE CASCADE,

    -- Datos generales
    profesional_psicosocial VARCHAR(200),
    fecha_acompanamiento DATE NOT NULL DEFAULT CURRENT_DATE,
    duracion_minutos INTEGER,

    -- Consulta alimentaria
    familia_sin_comida_30dias BOOLEAN NOT NULL DEFAULT FALSE,

    -- Factores de riesgo
    violencia_intrafamiliar BOOLEAN NOT NULL DEFAULT FALSE,
    violencia_sexual BOOLEAN NOT NULL DEFAULT FALSE,
    consumo_sustancias BOOLEAN NOT NULL DEFAULT FALSE,
    autolesiones_conducta_suicida BOOLEAN NOT NULL DEFAULT FALSE,
    amenazas BOOLEAN NOT NULL DEFAULT FALSE,
    tendencias_depresivas BOOLEAN NOT NULL DEFAULT FALSE,
    tendencias_ansiosas BOOLEAN NOT NULL DEFAULT FALSE,
    ninguna BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_seguimientos_duracion_min
      CHECK (duracion_minutos IS NULL OR duracion_minutos >= 0)
);

CREATE TRIGGER trg_seguimientos_updated_at
BEFORE UPDATE ON public.seguimientos
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Índices
CREATE INDEX IF NOT EXISTS idx_seguimientos_parcera_documento ON public.seguimientos (parcera_documento);
CREATE INDEX IF NOT EXISTS idx_seguimientos_parcera_fecha ON public.seguimientos (parcera_documento, fecha_acompanamiento);

-- =========================
-- Tabla evidencias para seguimientos
-- =========================
CREATE TABLE public.seguimiento_evidencias (
    id BIGSERIAL PRIMARY KEY,
    seguimiento_id BIGINT NOT NULL REFERENCES public.seguimientos(id) ON DELETE CASCADE,

    ruta_archivo VARCHAR(500) NOT NULL,
    nombre_original VARCHAR(255) NOT NULL,
    tipo_mime VARCHAR(100),
    tamanio_bytes BIGINT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_evidencias_tamanio
      CHECK (tamanio_bytes IS NULL OR tamanio_bytes >= 0)
);

CREATE INDEX IF NOT EXISTS idx_evidencias_seguimiento_id ON public.seguimiento_evidencias (seguimiento_id);

-- =========================
-- Tabla oportunidades (Momento 4)
-- =========================
CREATE TABLE public.oportunidades (
    id BIGSERIAL PRIMARY KEY,
    parcera_documento VARCHAR(20) NOT NULL
      REFERENCES public.parceras(documento) ON DELETE CASCADE,

    tipo_oportunidad VARCHAR(50) NOT NULL
      CHECK (tipo_oportunidad IN ('EDUCACION', 'EMPLEABILIDAD', 'EMPRENDIMIENTO', 'VISITA', 'OTRA')),

    descripcion TEXT NOT NULL,

    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
      CHECK (estado IN ('pendiente', 'en_proceso', 'cerrada')),

    origen TEXT,
    fecha_registro DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_cierre DATE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_oportunidades_fechas
      CHECK (fecha_cierre IS NULL OR fecha_cierre >= fecha_registro)
);

CREATE TRIGGER trg_oportunidades_updated_at
BEFORE UPDATE ON public.oportunidades
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Índices
CREATE INDEX IF NOT EXISTS idx_oportunidades_parcera_documento ON public.oportunidades (parcera_documento);
CREATE INDEX IF NOT EXISTS idx_oportunidades_estado ON public.oportunidades (estado);
CREATE INDEX IF NOT EXISTS idx_oportunidades_tipo ON public.oportunidades (tipo_oportunidad);

