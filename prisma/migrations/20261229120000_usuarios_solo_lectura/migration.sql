-- Cuentas públicas de la demo: pueden ver todo lo de su rol, pero no modificar
ALTER TABLE usuarios ADD COLUMN solo_lectura BOOLEAN NOT NULL DEFAULT FALSE;
