-- Migración 009: nombre de usuario en `usuarios`.
-- - agrega username VARCHAR(20) NULL si falta.
-- - agrega índice único (los NULL repetidos están permitidos) si falta.
-- Idempotente para instalaciones existentes y nuevas.

SET @db := DATABASE();

SET @tiene_username := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'usuarios' AND COLUMN_NAME = 'username'
);
SET @sql := IF(
  @tiene_username = 0,
  'ALTER TABLE `usuarios` ADD COLUMN `username` VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL AFTER `apellido`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @tiene_indice := (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'usuarios' AND INDEX_NAME = 'uq_usuarios_username'
);
SET @sql := IF(
  @tiene_indice = 0,
  'ALTER TABLE `usuarios` ADD UNIQUE KEY `uq_usuarios_username` (`username`)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
