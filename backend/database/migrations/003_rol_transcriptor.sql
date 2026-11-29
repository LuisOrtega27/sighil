-- Migración 003: rol transcriptor y control de alta de fichas EOH.
-- El transcriptor puede crear registros y completarlos una sola vez;
-- administrador/editor conservan la edición libre. El rol 5 ya existe en
-- algunas instalaciones,
-- por eso el INSERT es idempotente.

INSERT IGNORE INTO `roles` (`id`, `nombre`) VALUES (5, 'transcriptor');

-- Dueño del registro: permite al transcriptor completar solo sus propias filas.
ALTER TABLE `ficha_eoh`
    ADD COLUMN `user_id` INT NULL DEFAULT NULL AFTER `cod_n`;

-- 0 = borrador pendiente de completar, 1 = registro cerrado para transcriptor.
ALTER TABLE `ficha_eoh`
    ADD COLUMN `finalizado` TINYINT(1) NOT NULL DEFAULT 0 AFTER `user_id`;
