-- Migración 008: fecha de transcripción en las fichas PRMAU.
-- - fich_vf -> ficha_vf (el esquema actual ya usa el nombre con "a").
-- - ficha_se.fch_transcripcion -> fecha_transcripcion (typo viejo).
-- - agrega fecha_transcripcion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
--   a ficha_vf y ficha_se cuando falta.
-- Idempotente para instalaciones existentes y nuevas.

SET @db := DATABASE();

-- 1) fich_vf -> ficha_vf
SET @hay_vieja := (
  SELECT COUNT(*) FROM information_schema.TABLES
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'fich_vf'
);
SET @hay_nueva := (
  SELECT COUNT(*) FROM information_schema.TABLES
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_vf'
);
SET @sql := IF(
  @hay_vieja = 1 AND @hay_nueva = 0,
  'RENAME TABLE `fich_vf` TO `ficha_vf`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2) ficha_se: fch_transcripcion -> fecha_transcripcion (o agregar si falta)
SET @col_vieja := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_se' AND COLUMN_NAME = 'fch_transcripcion'
);
SET @col_nueva := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_se' AND COLUMN_NAME = 'fecha_transcripcion'
);
SET @sql := IF(
  @col_nueva = 0 AND @col_vieja = 1,
  'ALTER TABLE `ficha_se` CHANGE COLUMN `fch_transcripcion` `fecha_transcripcion` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP',
  IF(
    @col_nueva = 0,
    'ALTER TABLE `ficha_se` ADD COLUMN `fecha_transcripcion` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP',
    'SELECT 1'
  )
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 3) ficha_vf: agregar fecha_transcripcion si falta
SET @col_vf := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_vf' AND COLUMN_NAME = 'fecha_transcripcion'
);
SET @sql := IF(
  @col_vf = 0,
  'ALTER TABLE `ficha_vf` ADD COLUMN `fecha_transcripcion` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
