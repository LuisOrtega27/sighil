-- Migración 005: catálogo de manzanas para el código catastral PRMAU.
-- Jerarquía: estados -> municipios -> parroquias -> sectores -> manzanas.
-- La tabla canónica es `manzanas` (plural), igual que el dump de schemas/.
-- Para instalaciones que venían con la tabla `manzana` singular ver 007.

CREATE TABLE IF NOT EXISTS `manzanas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sector_id` int NOT NULL,
  `codigo` varchar(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_manzanas_sectores` (`sector_id`),
  CONSTRAINT `fk_manzanas_sectores` FOREIGN KEY (`sector_id`) REFERENCES `sectores` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos de prueba: 001, 002 y 003 por cada sector, solo si la tabla está
-- vacía. Así no se pisan las manzanas reales ya cargadas en la instalación.
SET @total_manzanas = (SELECT COUNT(*) FROM `manzanas`);

INSERT INTO `manzanas` (`sector_id`, `codigo`, `nombre`)
SELECT s.`id`, m.`codigo`, CONCAT('Manzana ', m.`codigo`)
FROM `sectores` AS s
CROSS JOIN (
  SELECT '001' AS `codigo`
  UNION ALL SELECT '002'
  UNION ALL SELECT '003'
) AS m
WHERE @total_manzanas = 0;
