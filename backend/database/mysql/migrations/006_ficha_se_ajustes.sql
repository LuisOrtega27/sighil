-- Migración 006: ajustes de ficha_se para el formulario socioeconómico.
-- - ocupantes: array JSON serializado (una entrada por fila con datos).
-- - cod_catastral: el formulario maneja 36 caracteres.
-- - riesgos: guardan el texto del radio seleccionado y pueden superar
--   los 50 caracteres originales, por eso pasan a TEXT.
-- Idempotente para instalaciones existentes y nuevas.

SET @db := DATABASE();

-- ocupantes
SET @tiene_ocupantes := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_se' AND COLUMN_NAME = 'ocupantes'
);
SET @sql := IF(
  @tiene_ocupantes = 0,
  'ALTER TABLE `ficha_se` ADD COLUMN `ocupantes` JSON NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- cod_catastral: 36 caracteres (00-000-000-U00-000-000-000-000-00-00)
SET @tiene_cod_catastral := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_se' AND COLUMN_NAME = 'cod_catastral'
);
SET @sql := IF(
  @tiene_cod_catastral > 0,
  'ALTER TABLE `ficha_se` MODIFY COLUMN `cod_catastral` VARCHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- riesgo_vivienda: texto del radio seleccionado -> TEXT
SET @tiene_riesgo_vivienda := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_se' AND COLUMN_NAME = 'riesgo_vivienda'
);
SET @sql := IF(
  @tiene_riesgo_vivienda > 0,
  'ALTER TABLE `ficha_se` MODIFY COLUMN `riesgo_vivienda` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- riesgo_terreno: texto del radio seleccionado -> TEXT
SET @tiene_riesgo_terreno := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_se' AND COLUMN_NAME = 'riesgo_terreno'
);
SET @sql := IF(
  @tiene_riesgo_terreno > 0,
  'ALTER TABLE `ficha_se` MODIFY COLUMN `riesgo_terreno` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- drenajes_quebradas: texto del radio seleccionado -> TEXT
SET @tiene_drenajes := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_se' AND COLUMN_NAME = 'drenajes_quebradas'
);
SET @sql := IF(
  @tiene_drenajes > 0,
  'ALTER TABLE `ficha_se` MODIFY COLUMN `drenajes_quebradas` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
