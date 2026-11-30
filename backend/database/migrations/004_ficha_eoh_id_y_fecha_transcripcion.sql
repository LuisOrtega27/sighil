-- Migración 004: alinea ficha_eoh con el esquema actual.
-- Conserva 001/003 como historial: renombra cod_n -> id y agrega fecha_transcripcion.
-- Idempotente para BD nuevas (001+003+004) y existentes.

SET @db := DATABASE();

-- cod_n -> id (PK auto-incremental)
SET @tiene_cod_n := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_eoh' AND COLUMN_NAME = 'cod_n'
);
SET @sql := IF(
  @tiene_cod_n > 0,
  'ALTER TABLE `ficha_eoh` RENAME COLUMN `cod_n` TO `id`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- fecha_transcripcion: usada por búsqueda/orden en SIROH
SET @tiene_fecha := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_eoh' AND COLUMN_NAME = 'fecha_transcripcion'
);
SET @sql := IF(
  @tiene_fecha = 0,
  'ALTER TABLE `ficha_eoh` ADD COLUMN `fecha_transcripcion` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
