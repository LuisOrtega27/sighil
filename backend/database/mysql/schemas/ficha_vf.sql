-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1:3306
-- Tiempo de generación: 03-12-2026 a las 02:09:27
-- Versión del servidor: 8.4.7
-- Versión de PHP: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `sighil`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ficha_vf`
--

CREATE TABLE IF NOT EXISTS `ficha_vf` (
  `id` int NOT NULL AUTO_INCREMENT,
  `n_ficha` int DEFAULT NULL,
  `fch_transcrip` varchar(9) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `fch_levan` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `cod_catastral` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `cedula` varchar(8) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `apellidos_nombres` varchar(38) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ausente` int DEFAULT NULL,
  `propietario` int DEFAULT NULL,
  `inquilino` int DEFAULT NULL,
  `tlf_local` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `tlf_celular` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `st_alborde` int DEFAULT NULL,
  `st_sobre` int DEFAULT NULL,
  `st_pie` int DEFAULT NULL,
  `st_derrumbes` int DEFAULT NULL,
  `st_arboles` int DEFAULT NULL,
  `st_calle` int DEFAULT NULL,
  `st_terreno1` int DEFAULT NULL,
  `st_botes` int DEFAULT NULL,
  `st_terreno2` int DEFAULT NULL,
  `st_socavacion` int DEFAULT NULL,
  `st_erosivos` int DEFAULT NULL,
  `st_quebradas` varchar(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `st_botaderos` int DEFAULT NULL,
  `st_observacion` varchar(13) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `cv_unifamiliar` int DEFAULT NULL,
  `cv_multifamiliar` int DEFAULT NULL,
  `cv_n_piso` int DEFAULT NULL,
  `cv_n_entrada` int DEFAULT NULL,
  `cv_n_familia` int DEFAULT NULL,
  `cv_lactantes` int DEFAULT NULL,
  `cv_ninos` int DEFAULT NULL,
  `cv_adultos` int DEFAULT NULL,
  `cv_adultos_mayores` int DEFAULT NULL,
  `cv_discapacitado` int DEFAULT NULL,
  `cv_n_personas` int DEFAULT NULL,
  `cv_obsv` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `tcp_zinc` int DEFAULT NULL,
  `tcp_madera` int DEFAULT NULL,
  `tcp_bah_ado` int DEFAULT NULL,
  `tcp_carton` int DEFAULT NULL,
  `tcp_bloque` int DEFAULT NULL,
  `tcp_obsv` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `tct_paja` int DEFAULT NULL,
  `tct_zinc` int DEFAULT NULL,
  `tct_tabelones` int DEFAULT NULL,
  `tct_losa` int DEFAULT NULL,
  `tct_madera` int DEFAULT NULL,
  `eec_acero` int DEFAULT NULL,
  `eec_concreto` int DEFAULT NULL,
  `eec_madera` int DEFAULT NULL,
  `eec_prefabricado` int DEFAULT NULL,
  `eec_ninguno` int DEFAULT NULL,
  `eec_otros` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `eev_acero` int DEFAULT NULL,
  `eev_concreto` int DEFAULT NULL,
  `eev_madera` int DEFAULT NULL,
  `eev_prefabricado` int DEFAULT NULL,
  `eev_ninguno` int DEFAULT NULL,
  `sv_situacion24` int DEFAULT NULL,
  `sv_situacion25` int DEFAULT NULL,
  `sv_situacion26` int DEFAULT NULL,
  `sv_situacion27` int DEFAULT NULL,
  `sv_situacion28` int DEFAULT NULL,
  `sv_situacion29` int DEFAULT NULL,
  `sv_situacion30` int DEFAULT NULL,
  `sv_situacion31` int DEFAULT NULL,
  `sv_situacion32` int DEFAULT NULL,
  `sv_situacion33` int DEFAULT NULL,
  `sv_situacion34` int DEFAULT NULL,
  `sv_situacion35` int DEFAULT NULL,
  `sv_situacion36` int DEFAULT NULL,
  `sv_situacion37` int DEFAULT NULL,
  `sv_situacion38` int DEFAULT NULL,
  `est_subte` int DEFAULT NULL,
  `est_elevado` int DEFAULT NULL,
  `esp_septico` int DEFAULT NULL,
  `esa_empotrada` int DEFAULT NULL,
  `observaciones` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `empadronador` varchar(23) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `vul_baja` int DEFAULT NULL,
  `vul_media` int DEFAULT NULL,
  `vul_alta` int DEFAULT NULL,
  `vul_muy_alta` int DEFAULT NULL,
  `prioridad_refugio` int DEFAULT NULL,
  `situacion_parcela` int DEFAULT NULL,
  `fecha_transcripcion` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
