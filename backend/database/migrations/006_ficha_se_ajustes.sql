-- Migración 006: ajustes de ficha_se para el formulario socioeconómico.
-- - ocupantes: array JSON serializado (una entrada por fila con datos).
-- - cod_catastral: el formulario maneja 36 caracteres.
-- - riesgos: el formulario guarda varios checks en JSON, por eso pasan a TEXT.
-- Idempotente para instalaciones existentes y nuevas.

SET @db := DATABASE();

-- ocupantes
SET @tiene_ocupantes := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ficha_se' AND COLUMN_NAME = 'ocupantes'
);
SET @sql := IF(
  @tiene_ocupantes = 0,
  'ALTER TABLE `ficha_se` ADD COLUMN `ocupantes` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL AFTER `empadronador_ci`',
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

-- riesgo_vivienda: varios checks -> JSON en TEXT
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

-- riesgo_terreno: varios checks -> JSON en TEXT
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

-- drenajes_quebradas: varios checks -> JSON en TEXT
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
