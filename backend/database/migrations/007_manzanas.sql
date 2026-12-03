-- Migración 007: unifica el catálogo como `manzanas` (plural).
-- Instalaciones anteriores crearon `manzana` (singular); si existe y todavía
-- no hay `manzanas`, se renombra conservando filas, índices y llave foránea.
-- Idempotente para instalaciones existentes y nuevas.

SET @db := DATABASE();

SET @hay_singular := (
  SELECT COUNT(*) FROM information_schema.TABLES
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'manzana'
);

SET @hay_plural := (
  SELECT COUNT(*) FROM information_schema.TABLES
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'manzanas'
);

SET @sql := IF(
  @hay_singular = 1 AND @hay_plural = 0,
  'RENAME TABLE `manzana` TO `manzanas`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
