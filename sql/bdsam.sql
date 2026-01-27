-- --------------------------------------------------------
-- Host:                         localhost
-- Versión del servidor:         10.4.32-MariaDB - mariadb.org binary distribution
-- SO del servidor:              Win64
-- HeidiSQL Versión:             12.8.0.6908
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Volcando estructura de base de datos para bdsam
DROP DATABASE IF EXISTS `bdsam`;
CREATE DATABASE IF NOT EXISTS `bdsam` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;
USE `bdsam`;

-- Volcando estructura para tabla bdsam.agendamientos
DROP TABLE IF EXISTS `agendamientos`;
CREATE TABLE IF NOT EXISTS `agendamientos` (
  `cod_agendamiento` int(10) NOT NULL,
  `fecha_agendamiento` date NOT NULL,
  `hora_agendamiento` time NOT NULL,
  `cod_paciente_agendamiento` int(5) NOT NULL,
  `cod_medico_agendamiento` int(5) NOT NULL,
  `tipo_agendamiento` enum('CONSULTA','ESTUDIO','MOSTRAR RESULTADO','OTROS') NOT NULL,
  `hora_llegada_agendamiento` time DEFAULT NULL,
  `estado_agendamiento` enum('PENDIENTE','ATENDIDO','A CONFIRMAR','CANCELADO') NOT NULL,
  `comentario_agendamiento` varchar(255) DEFAULT NULL,
  `fecha_insercion` date DEFAULT NULL,
  PRIMARY KEY (`cod_agendamiento`) USING BTREE,
  KEY `FK_cita_a_paciente` (`cod_paciente_agendamiento`) USING BTREE,
  KEY `FK_cita_a_medico` (`cod_medico_agendamiento`) USING BTREE,
  CONSTRAINT `FK_cita_a_medico` FOREIGN KEY (`cod_medico_agendamiento`) REFERENCES `medicos` (`cod_medico`) ON UPDATE CASCADE,
  CONSTRAINT `FK_cita_a_paciente` FOREIGN KEY (`cod_paciente_agendamiento`) REFERENCES `pacientes` (`cod_paciente`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.agendamientos: ~1 rows (aproximadamente)
REPLACE INTO `agendamientos` (`cod_agendamiento`, `fecha_agendamiento`, `hora_agendamiento`, `cod_paciente_agendamiento`, `cod_medico_agendamiento`, `tipo_agendamiento`, `hora_llegada_agendamiento`, `estado_agendamiento`, `comentario_agendamiento`, `fecha_insercion`) VALUES
	(1, '2025-07-23', '22:11:00', 1, 1, 'CONSULTA', '00:00:00', 'PENDIENTE', '', '2025-07-23');

-- Volcando estructura para tabla bdsam.cajas
DROP TABLE IF EXISTS `cajas`;
CREATE TABLE IF NOT EXISTS `cajas` (
  `cod_caja` int(5) NOT NULL,
  `cod_usuario_caja` int(10) NOT NULL,
  `fecha_apertura` datetime NOT NULL,
  `fecha_cierre` datetime NOT NULL,
  PRIMARY KEY (`cod_caja`),
  KEY `FK_caja_a_usuarios` (`cod_usuario_caja`) USING BTREE,
  CONSTRAINT `FK_caja_a_usuarios` FOREIGN KEY (`cod_usuario_caja`) REFERENCES `usuarios` (`cod_usuario`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.cajas: ~2 rows (aproximadamente)
REPLACE INTO `cajas` (`cod_caja`, `cod_usuario_caja`, `fecha_apertura`, `fecha_cierre`) VALUES
	(1, 1, '2025-07-22 07:00:00', '0000-00-00 00:00:00'),
	(2, 2, '2025-07-23 13:00:00', '0000-00-00 00:00:00');

-- Volcando estructura para tabla bdsam.compras_cabecera
DROP TABLE IF EXISTS `compras_cabecera`;
CREATE TABLE IF NOT EXISTS `compras_cabecera` (
  `cod_compra_cabecera` int(10) NOT NULL AUTO_INCREMENT,
  `condicion_compra` enum('CONTADO','CREDITO') NOT NULL,
  `cod_proveedor` int(10) NOT NULL DEFAULT 0,
  `fecha_comprobante` date NOT NULL,
  `timbrado_compra` varchar(10) DEFAULT NULL,
  `num_comprobante_compra` varchar(15) DEFAULT NULL,
  `estado_compra` enum('ACTIVO','INACTIVO') NOT NULL,
  PRIMARY KEY (`cod_compra_cabecera`) USING BTREE,
  KEY `FK_cabecera_compra_a_proveedores` (`cod_proveedor`),
  CONSTRAINT `FK_cabecera_compra_a_proveedores` FOREIGN KEY (`cod_proveedor`) REFERENCES `proveedores` (`cod_proveedor`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=49 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;

-- Volcando datos para la tabla bdsam.compras_cabecera: ~2 rows (aproximadamente)
REPLACE INTO `compras_cabecera` (`cod_compra_cabecera`, `condicion_compra`, `cod_proveedor`, `fecha_comprobante`, `timbrado_compra`, `num_comprobante_compra`, `estado_compra`) VALUES
	(1, 'CONTADO', 1, '2025-07-23', '17164666', '001-001-0000100', 'ACTIVO'),
	(2, 'CONTADO', 1, '2025-07-23', '17263144', '001-001-0000101', 'ACTIVO');

-- Volcando estructura para tabla bdsam.compras_detalle
DROP TABLE IF EXISTS `compras_detalle`;
CREATE TABLE IF NOT EXISTS `compras_detalle` (
  `cod_compra_detalle` int(10) NOT NULL AUTO_INCREMENT,
  `cod_compra_cabecera` int(10) NOT NULL,
  `cod_producto_compra` int(5) DEFAULT NULL,
  `cant_producto_compra` float DEFAULT NULL,
  `prec_producto_compra` float DEFAULT NULL,
  `iva_producto_compra` enum('EXENTA','5%','10%') DEFAULT NULL,
  PRIMARY KEY (`cod_compra_detalle`) USING BTREE,
  KEY `FK_detalle_cabecera_compras` (`cod_compra_cabecera`) USING BTREE,
  KEY `FK_compras_productos` (`cod_producto_compra`) USING BTREE,
  CONSTRAINT `FK_compras_detalle_a_compras_cabecera` FOREIGN KEY (`cod_compra_cabecera`) REFERENCES `compras_cabecera` (`cod_compra_cabecera`) ON UPDATE CASCADE,
  CONSTRAINT `FK_compras_detalle_a_productos` FOREIGN KEY (`cod_producto_compra`) REFERENCES `productos` (`cod_producto`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=114 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;

-- Volcando datos para la tabla bdsam.compras_detalle: ~2 rows (aproximadamente)
REPLACE INTO `compras_detalle` (`cod_compra_detalle`, `cod_compra_cabecera`, `cod_producto_compra`, `cant_producto_compra`, `prec_producto_compra`, `iva_producto_compra`) VALUES
	(112, 1, 1, 1, 10000, '5%'),
	(113, 2, 1, 10, 10000, '5%');

-- Volcando estructura para tabla bdsam.consultas
DROP TABLE IF EXISTS `consultas`;
CREATE TABLE IF NOT EXISTS `consultas` (
  `cod_consulta` int(10) NOT NULL,
  `cod_paciente` int(10) NOT NULL,
  `cod_medico` int(10) NOT NULL,
  `cod_especialidad` int(5) NOT NULL,
  `fecha_consulta` datetime DEFAULT NULL,
  `diagnostico_consulta` varchar(255) DEFAULT NULL,
  `informe_consulta` text DEFAULT NULL,
  `precio_consulta` decimal(10,0) DEFAULT NULL,
  `movimiento_cobro` int(10) DEFAULT NULL,
  `estado_consulta` enum('ACTIVO','INACTIVO') DEFAULT 'ACTIVO',
  PRIMARY KEY (`cod_consulta`),
  KEY `FK_consulta_medico` (`cod_medico`),
  KEY `FK_consulta_especialidad` (`cod_especialidad`),
  KEY `FK_consulta_paciente` (`cod_paciente`),
  CONSTRAINT `FK_consulta_especialidad` FOREIGN KEY (`cod_especialidad`) REFERENCES `especialidades` (`cod_especialidad`) ON UPDATE CASCADE,
  CONSTRAINT `FK_consulta_medico` FOREIGN KEY (`cod_medico`) REFERENCES `medicos` (`cod_medico`) ON UPDATE CASCADE,
  CONSTRAINT `FK_consulta_paciente` FOREIGN KEY (`cod_paciente`) REFERENCES `pacientes` (`cod_paciente`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.consultas: ~1 rows (aproximadamente)
REPLACE INTO `consultas` (`cod_consulta`, `cod_paciente`, `cod_medico`, `cod_especialidad`, `fecha_consulta`, `diagnostico_consulta`, `informe_consulta`, `precio_consulta`, `movimiento_cobro`, `estado_consulta`) VALUES
	(4, 1, 1, 1, '2025-07-23 13:49:00', NULL, NULL, 130000, 2, 'ACTIVO');

-- Volcando estructura para tabla bdsam.cuotas_credito_proveedor
DROP TABLE IF EXISTS `cuotas_credito_proveedor`;
CREATE TABLE IF NOT EXISTS `cuotas_credito_proveedor` (
  `cod_cuota_credito_proveedro` int(10) NOT NULL AUTO_INCREMENT,
  `cod_compra_cabecera` int(10) NOT NULL,
  `numero_cuota` int(5) NOT NULL,
  `importe_cuota` float NOT NULL,
  `vencimiento_cuota` date NOT NULL,
  `estado_cuota` enum('ACTIVO','INACTIVO') NOT NULL,
  `nun_pago_cuota` int(10) DEFAULT NULL,
  PRIMARY KEY (`cod_cuota_credito_proveedro`),
  KEY `FK_cuotas_a_compras` (`cod_compra_cabecera`),
  CONSTRAINT `FK_cuotas_a_compras` FOREIGN KEY (`cod_compra_cabecera`) REFERENCES `compras_cabecera` (`cod_compra_cabecera`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.cuotas_credito_proveedor: ~0 rows (aproximadamente)

-- Volcando estructura para tabla bdsam.detalle_movimiento_productos
DROP TABLE IF EXISTS `detalle_movimiento_productos`;
CREATE TABLE IF NOT EXISTS `detalle_movimiento_productos` (
  `cod_detalle_movimiento_producto` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `cod_cabecera_movimiento_producto` int(10) NOT NULL,
  `cod_producto` int(10) DEFAULT NULL,
  `cantidad` decimal(10,0) DEFAULT NULL,
  `precio` decimal(10,0) DEFAULT NULL,
  `iva_producto` enum('EXENTA','5%','10%') DEFAULT NULL,
  PRIMARY KEY (`cod_detalle_movimiento_producto`) USING BTREE,
  KEY `FK_detalle_movimiento_producto_a_producto` (`cod_producto`),
  KEY `FK_detalle_movimineto_producto_a_cabecera` (`cod_cabecera_movimiento_producto`),
  CONSTRAINT `FK_detalle_movimiento_producto_a_producto` FOREIGN KEY (`cod_producto`) REFERENCES `productos` (`cod_producto`) ON UPDATE CASCADE,
  CONSTRAINT `FK_detalle_movimineto_producto_a_cabecera` FOREIGN KEY (`cod_cabecera_movimiento_producto`) REFERENCES `movimiento_productos` (`cod_movimiento_producto`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;

-- Volcando datos para la tabla bdsam.detalle_movimiento_productos: ~0 rows (aproximadamente)

-- Volcando estructura para tabla bdsam.especialidades
DROP TABLE IF EXISTS `especialidades`;
CREATE TABLE IF NOT EXISTS `especialidades` (
  `cod_especialidad` int(5) NOT NULL,
  `nom_especialidad` varchar(50) NOT NULL,
  PRIMARY KEY (`cod_especialidad`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.especialidades: ~11 rows (aproximadamente)
REPLACE INTO `especialidades` (`cod_especialidad`, `nom_especialidad`) VALUES
	(1, 'MEDICINA GENERAL'),
	(2, 'PEDIATRÍA'),
	(3, 'CARDIOLOGÍA'),
	(4, 'NEUMOLOGÍA'),
	(5, 'DERMATOLOGÍA'),
	(6, 'GINECOLOGÍA'),
	(7, 'OFTALMOLOGÍA'),
	(8, 'ORTOPEDIA'),
	(9, 'PSIQUIATRÍA'),
	(10, 'ENDOCRINOLOGÍA'),
	(11, 'UROLOGÍA');

-- Volcando estructura para tabla bdsam.honorario_medico
DROP TABLE IF EXISTS `honorario_medico`;
CREATE TABLE IF NOT EXISTS `honorario_medico` (
  `cod_honorario_medico` int(10) unsigned NOT NULL,
  `cod_medico` int(10) NOT NULL,
  `cod_especialidad` int(10) NOT NULL,
  `costo_medico` decimal(10,0) unsigned NOT NULL,
  `costo_paciente` decimal(10,0) unsigned NOT NULL,
  PRIMARY KEY (`cod_honorario_medico`),
  KEY `FK_honorario_medico_a_medico` (`cod_medico`),
  KEY `FK_honorario_medico_a_especialidad` (`cod_especialidad`),
  CONSTRAINT `FK_honorario_medico_a_especialidad` FOREIGN KEY (`cod_especialidad`) REFERENCES `especialidades` (`cod_especialidad`) ON UPDATE CASCADE,
  CONSTRAINT `FK_honorario_medico_a_medico` FOREIGN KEY (`cod_medico`) REFERENCES `medicos` (`cod_medico`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.honorario_medico: ~10 rows (aproximadamente)
REPLACE INTO `honorario_medico` (`cod_honorario_medico`, `cod_medico`, `cod_especialidad`, `costo_medico`, `costo_paciente`) VALUES
	(2, 2, 1, 100000, 130000),
	(3, 3, 2, 100000, 150000),
	(4, 1, 1, 100000, 130000),
	(5, 4, 4, 200000, 250000),
	(6, 5, 6, 110000, 150000),
	(7, 6, 10, 200000, 250000),
	(8, 7, 10, 170000, 200000),
	(9, 8, 6, 110000, 150000),
	(10, 9, 11, 150000, 190000),
	(11, 11, 11, 150000, 190000);

-- Volcando estructura para tabla bdsam.medicacion
DROP TABLE IF EXISTS `medicacion`;
CREATE TABLE IF NOT EXISTS `medicacion` (
  `cod_medicacion` int(10) NOT NULL,
  `cod_paciente` int(10) NOT NULL,
  `cod_medico` int(10) NOT NULL,
  `fecha_medicacion` datetime NOT NULL,
  `indicacion` text DEFAULT NULL,
  PRIMARY KEY (`cod_medicacion`),
  KEY `FK_medicacion_a_medico` (`cod_medico`),
  KEY `FK_medicacion_a_paciente` (`cod_paciente`),
  CONSTRAINT `FK_medicacion_a_medico` FOREIGN KEY (`cod_medico`) REFERENCES `medicos` (`cod_medico`) ON UPDATE CASCADE,
  CONSTRAINT `FK_medicacion_a_paciente` FOREIGN KEY (`cod_paciente`) REFERENCES `pacientes` (`cod_paciente`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.medicacion: ~0 rows (aproximadamente)

-- Volcando estructura para tabla bdsam.medicos
DROP TABLE IF EXISTS `medicos`;
CREATE TABLE IF NOT EXISTS `medicos` (
  `cod_medico` int(5) NOT NULL,
  `nombre_medico` varchar(50) NOT NULL,
  `apellido_medico` varchar(50) DEFAULT NULL,
  `ci_medico` varchar(15) NOT NULL,
  `fecha_nacimiento_medico` date DEFAULT NULL,
  `sexo_medico` enum('INDEFINIDO','MASCULINO','FEMENINO') NOT NULL,
  `num_registro_medico` varchar(5) DEFAULT NULL,
  `direccion_medico` varchar(100) DEFAULT NULL,
  `telefono_medico` varchar(20) DEFAULT NULL,
  `comentario` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`cod_medico`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.medicos: ~11 rows (aproximadamente)
REPLACE INTO `medicos` (`cod_medico`, `nombre_medico`, `apellido_medico`, `ci_medico`, `fecha_nacimiento_medico`, `sexo_medico`, `num_registro_medico`, `direccion_medico`, `telefono_medico`, `comentario`) VALUES
	(1, 'DR. ALBERTO', 'MENDOZA', '6575664-6', '1980-05-12', 'MASCULINO', '', 'AV. DE LOS ÁNGELES 123', '0998765432', 'SIN ANTECEDENTES MÉDICOS'),
	(2, 'DRA. BEATRIZ', 'LOPEZ', '87654322', '1985-04-20', 'FEMENINO', '17664', 'CALLE VERDE 456', '0987654321', 'EXPERIENCIA EN PSIQUIATRÍA'),
	(3, 'DR. CARLOS', 'GARCÍA', '101010', '1978-02-15', 'MASCULINO', '', 'PASEO DEL RÍO 789', '0976543210', 'ESPECIALISTA EN CARDIOLOGÍA'),
	(4, 'DRA. DANIELA', 'SALAZAR', '34567891', '1990-11-10', 'FEMENINO', 'RM104', 'AV. DE LA LUNA 321', '0965432109', 'ENFOQUE EN GINECOLOGÍA'),
	(5, 'DR. EDUARDO', 'CASTRO', '45678902', '1982-01-25', 'MASCULINO', 'RM105', 'CALLE DEL MAR 654', '0954321098', 'EXPERIENCIA EN NEUMOLOGÍA'),
	(6, 'DRA. FABIOLA', 'HERRERA', '56789013', '1975-06-30', 'FEMENINO', 'RM106', 'AV. DE LA PAZ 987', '0943210987', 'CIRUJANA GENERAL'),
	(7, 'DR. GUSTAVO', 'REYES', '67890124', '1988-09-05', 'MASCULINO', 'RM107', 'CALLE DEL SOL 234', '0932109876', 'ATENCIÓN EN OFTALMOLOGÍA'),
	(8, 'DRA. HILDA', 'VÁSQUEZ', '78901235', '1992-12-22', 'FEMENINO', 'RM108', 'AV. DE LOS HÉROES 876', '0921098765', 'EXPERIENCIA EN DERMATOLOGÍA'),
	(9, 'DR. JAVIER', 'BERMÚDEZ', '89012346', '1983-03-17', 'MASCULINO', 'RM109', 'PASEO DE LOS FLORES 543', '0910987654', 'ATENCIÓN EN ORTOPEDIA'),
	(10, 'DRA. KAREN', 'MARTÍNEZ', '90123457', '1999-08-28', 'FEMENINO', '', 'CALLE DEL CIELO 321', '0909876543', 'ATENCIÓN EN MEDICINA GENERAL'),
	(11, 'DR. CARLOS JAVIER ', 'ROMERO', '6980060', '2004-01-30', 'MASCULINO', '1', 'SAN ALFREDO', '0995654983', 'UROLOGO');

-- Volcando estructura para tabla bdsam.medico_especialidad
DROP TABLE IF EXISTS `medico_especialidad`;
CREATE TABLE IF NOT EXISTS `medico_especialidad` (
  `cod_medico_especialidad` int(5) NOT NULL,
  `cod_medico` int(5) NOT NULL,
  `cod_especialidad` int(5) NOT NULL,
  PRIMARY KEY (`cod_medico_especialidad`),
  KEY `FK_medico_especialidad_a_medico` (`cod_medico`),
  KEY `FK_medico_especialidad_a_especialidad` (`cod_especialidad`),
  CONSTRAINT `FK_medico_especialidad_a_especialidad` FOREIGN KEY (`cod_especialidad`) REFERENCES `especialidades` (`cod_especialidad`) ON UPDATE CASCADE,
  CONSTRAINT `FK_medico_especialidad_a_medico` FOREIGN KEY (`cod_medico`) REFERENCES `medicos` (`cod_medico`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.medico_especialidad: ~10 rows (aproximadamente)
REPLACE INTO `medico_especialidad` (`cod_medico_especialidad`, `cod_medico`, `cod_especialidad`) VALUES
	(2, 2, 1),
	(3, 3, 2),
	(4, 1, 1),
	(5, 4, 4),
	(6, 5, 6),
	(7, 6, 10),
	(8, 7, 10),
	(9, 8, 6),
	(10, 9, 11),
	(11, 11, 11);

-- Volcando estructura para tabla bdsam.metodo_pago_venta
DROP TABLE IF EXISTS `metodo_pago_venta`;
CREATE TABLE IF NOT EXISTS `metodo_pago_venta` (
  `cod_metodo_pago_venta` int(10) NOT NULL AUTO_INCREMENT,
  `cod_venta_metodo_pago` int(11) NOT NULL,
  `metodo_pago_venta` varchar(50) NOT NULL,
  `importe_metodo_pago_venta` float NOT NULL,
  PRIMARY KEY (`cod_metodo_pago_venta`),
  KEY `FK_metodo_pago_a_ventas_cabecera` (`cod_venta_metodo_pago`),
  CONSTRAINT `FK_metodo_pago_a_ventas_cabecera` FOREIGN KEY (`cod_venta_metodo_pago`) REFERENCES `ventas_cabecera` (`cod_venta`) ON DELETE NO ACTION ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=93 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.metodo_pago_venta: ~2 rows (aproximadamente)
REPLACE INTO `metodo_pago_venta` (`cod_metodo_pago_venta`, `cod_venta_metodo_pago`, `metodo_pago_venta`, `importe_metodo_pago_venta`) VALUES
	(91, 1, 'EFECTIVO', 22000),
	(92, 1, 'EFECTIVO', 145000);

-- Volcando estructura para tabla bdsam.movimiento_productos
DROP TABLE IF EXISTS `movimiento_productos`;
CREATE TABLE IF NOT EXISTS `movimiento_productos` (
  `cod_movimiento_producto` int(10) NOT NULL,
  `concepto_movimiento_producto` enum('AJUSTE DE STOCK POSITIVO','AJUSTE DE STOCK NEGATIVO','STOCK INICIAL','FALTANTE','DADO DE BAJA') DEFAULT NULL,
  `fecha_movimiento_producto` datetime DEFAULT NULL,
  `comentario` varchar(255) DEFAULT NULL,
  `estado_movimiento` enum('ACTIVO','INACTIVO') NOT NULL DEFAULT 'ACTIVO',
  PRIMARY KEY (`cod_movimiento_producto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.movimiento_productos: ~0 rows (aproximadamente)

-- Volcando estructura para tabla bdsam.pacientes
DROP TABLE IF EXISTS `pacientes`;
CREATE TABLE IF NOT EXISTS `pacientes` (
  `cod_paciente` int(10) NOT NULL AUTO_INCREMENT,
  `nombre_paciente` varchar(100) NOT NULL,
  `apellido_paciente` varchar(100) DEFAULT NULL,
  `ci_paciente` varchar(20) DEFAULT NULL,
  `fecha_nacimiento_paciente` date DEFAULT NULL,
  `sexo_paciente` enum('INDEFINIDO','FEMENINO','MASCULINO') NOT NULL,
  `telefono_paciente` varchar(20) DEFAULT NULL,
  `direccion_paciente` varchar(100) DEFAULT NULL,
  `razon_paciente` varchar(100) DEFAULT NULL,
  `ruc_paciente` varchar(20) DEFAULT NULL,
  `comentario` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`cod_paciente`)
) ENGINE=InnoDB AUTO_INCREMENT=87 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.pacientes: ~11 rows (aproximadamente)
REPLACE INTO `pacientes` (`cod_paciente`, `nombre_paciente`, `apellido_paciente`, `ci_paciente`, `fecha_nacimiento_paciente`, `sexo_paciente`, `telefono_paciente`, `direccion_paciente`, `razon_paciente`, `ruc_paciente`, `comentario`) VALUES
	(1, 'VICTOR MANUEL', 'JARA LOPEZ', '6741475', '2001-07-24', 'MASCULINO', '', 'CONCEPCION', 'GRUPO SANTA ISABEL Y CIA SA', '80078946-6', 'SG'),
	(2, 'MINICA CELESTE', 'CORONEL BAEZ', '464646', '2025-12-05', 'FEMENINO', '', 'SAGAGD', 'GRUPO SANTA ISABEL Y CIA SA', '80078946-6', 'AADGDASG'),
	(3, 'JUAN', 'PÉREZ', '12345678', '1985-05-12', 'MASCULINO', '0987654321', 'AV. SIEMPRE VIVA 742', 'CONSULTA GENERAL', '12345678901', 'SIN ALERGIAS CONOCIDAS'),
	(4, 'MARÍA', 'GÓMEZ', '87654321', '1990-03-25', 'FEMENINO', '0976543210', 'CALLE FALSA 123', 'CONTROL DE SALUD', '10987654321', 'ALERGIA A LA PENICILINA'),
	(5, 'LUIS', 'MARTÍNEZ', '23456789', '1988-07-30', 'MASCULINO', '0965432109', 'PASEO DE LA REFORMA 456', 'CHEQUEO RUTINARIO', '23456789012', 'DIABÉTICO TIPO 2'),
	(6, 'ANA', 'TORRES', '34567890', '1995-11-15', 'FEMENINO', '0954321098', 'CALLE DE LA PAZ 789', 'DOLOR DE CABEZA', '34567890123', 'SIN ANTECEDENTES MÉDICOS'),
	(7, 'CARLOS', 'SÁNCHEZ', '45678901', '1980-01-20', 'MASCULINO', '0943210987', 'AV. LIBERTADOR 101', 'CONSULTA DE SEGUIMIENTO', '45678901234', 'HIPERTENSO'),
	(8, 'LUCÍA', 'FERNÁNDEZ', '56789012', '1975-06-05', 'FEMENINO', '0932109876', 'CALLE NUEVA 202', 'CHEQUEO ANUAL', '56789012345', 'SIN COMPLICACIONES'),
	(9, 'PEDRO', 'RAMÍREZ', '67890123', '1992-09-10', 'MASCULINO', '0921098765', 'PASEO MARÍTIMO 303', 'CONSULTA POR GRIPE', '67890123456', 'NO FUMA'),
	(10, 'SOFÍA', 'CRUZ', '6741478', '1987-12-12', 'FEMENINO', '', 'CALLE DEL SOL 404', 'CONTROL PRENATAL', '78901234567', 'EMBARAZADA'),
	(11, 'ENRIQUE', 'VARGAS', '3739265', '1993-05-26', 'MASCULINO', '', 'MEDICOS DEL CHACO C/ PEREZ', '', '', 'ALERGICO');

-- Volcando estructura para tabla bdsam.procedimientos_internos
DROP TABLE IF EXISTS `procedimientos_internos`;
CREATE TABLE IF NOT EXISTS `procedimientos_internos` (
  `cod_procedimiento_interno` int(10) NOT NULL,
  `cod_paciente` int(10) NOT NULL,
  `fecha_procedimiento_interno` datetime NOT NULL,
  `cod_producto` int(10) NOT NULL,
  `cantidad` int(5) NOT NULL,
  `precio` decimal(10,0) NOT NULL,
  `cod_medico` int(10) NOT NULL,
  `comentario` text DEFAULT NULL,
  `movimiento_cobro` int(10) DEFAULT NULL,
  `estado_procedimiento` enum('ACTIVO','INACTIVO') DEFAULT 'ACTIVO',
  PRIMARY KEY (`cod_procedimiento_interno`),
  KEY `FK_procedimiento_interno_a_productos` (`cod_producto`),
  KEY `FK_procedimiento_interno_a_medico` (`cod_medico`),
  KEY `FK_procedimiento_interno_a_paciente` (`cod_paciente`),
  CONSTRAINT `FK_procedimiento_interno_a_paciente` FOREIGN KEY (`cod_paciente`) REFERENCES `pacientes` (`cod_paciente`) ON UPDATE CASCADE,
  CONSTRAINT `FK_procedimiento_interno_a_productos` FOREIGN KEY (`cod_producto`) REFERENCES `productos` (`cod_producto`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.procedimientos_internos: ~3 rows (aproximadamente)
REPLACE INTO `procedimientos_internos` (`cod_procedimiento_interno`, `cod_paciente`, `fecha_procedimiento_interno`, `cod_producto`, `cantidad`, `precio`, `cod_medico`, `comentario`, `movimiento_cobro`, `estado_procedimiento`) VALUES
	(2, 1, '2025-07-23 13:39:00', 1, 1, 15000, 0, '', 2, 'ACTIVO'),
	(3, 1, '2025-07-23 13:39:00', 1, 1, 15000, 0, '', 1, 'ACTIVO'),
	(5, 1, '2025-07-23 13:54:00', 3, 1, 7000, 0, '', 1, 'ACTIVO');

-- Volcando estructura para tabla bdsam.productos
DROP TABLE IF EXISTS `productos`;
CREATE TABLE IF NOT EXISTS `productos` (
  `cod_producto` int(10) NOT NULL,
  `codigo_barras_producto` varchar(255) DEFAULT NULL,
  `descripcion_producto` varchar(100) NOT NULL,
  `droga_producto` varchar(100) DEFAULT NULL,
  `fecha_vencimiento_producto` date DEFAULT NULL,
  `precio_unitario_producto` decimal(10,0) NOT NULL,
  `existencia_producto` float DEFAULT 0,
  `tipo_producto` enum('MEDICAMENTO','DESCARTABLE','EQUIPO','HONORARIO','LABORATORIO','ESTUDIO','OTROS') NOT NULL,
  `tipo_iva_producto` enum('10%','5%','EXENTA') NOT NULL,
  `proveedor_producto` int(5) DEFAULT NULL,
  `estado_producto` enum('ACTIVO','INACTIVO') NOT NULL,
  `comentario_producto` varchar(255) DEFAULT '',
  PRIMARY KEY (`cod_producto`),
  KEY `FK_productos_a_proveedores` (`proveedor_producto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.productos: ~14 rows (aproximadamente)
REPLACE INTO `productos` (`cod_producto`, `codigo_barras_producto`, `descripcion_producto`, `droga_producto`, `fecha_vencimiento_producto`, `precio_unitario_producto`, `existencia_producto`, `tipo_producto`, `tipo_iva_producto`, `proveedor_producto`, `estado_producto`, `comentario_producto`) VALUES
	(1, '123', 'NOVALGINA', 'DIPIRONA', '2025-12-31', 15000, 47, 'MEDICAMENTO', '5%', 1, 'ACTIVO', 'MEDICAMENTO PARA LA FIEBRE'),
	(2, '1234', 'OMEPRAZO VILOX', 'OMEPRAZOL', '2024-06-30', 65000, 0, 'MEDICAMENTO', '5%', 3, 'ACTIVO', 'SCAVONE HERMANOS'),
	(3, '3456789012345', 'GUANTE DE PROCEDIMIENTO', NULL, NULL, 7000, 8, 'DESCARTABLE', '5%', 3, 'ACTIVO', 'NIPRO'),
	(4, '4567890123456', 'HONORARIO CONSULTA', '', NULL, 150000, 10, 'HONORARIO', '10%', 4, 'ACTIVO', 'HONORARIO POR CONSULTA MÉDICA'),
	(5, '5678901234567', 'HEMOGRAMA', NULL, NULL, 30000, 10, 'LABORATORIO', '10%', 0, 'ACTIVO', 'SANGRE'),
	(6, '6789012345678', 'PROTEINA C REACTIVA', NULL, NULL, 20000, 10, 'LABORATORIO', '10%', 6, 'ACTIVO', ''),
	(7, '7890123456789', 'PERFIL RENAL', NULL, '2025-08-20', 30000, 10, 'LABORATORIO', '5%', 7, 'ACTIVO', 'ACIDO URICO, ERITRO Y CEDIMENTOS'),
	(8, '8901234567890', 'JERINGA 5CC', NULL, '2025-11-30', 2000, 109, 'DESCARTABLE', '10%', 8, 'ACTIVO', 'JERINGAS DESECHABLES DE 5 ML'),
	(9, '9012345678901', 'VITAMINA C', '', '2024-04-01', 100000, 10, 'LABORATORIO', '10%', 9, 'ACTIVO', 'LAB'),
	(10, '0123456789012', 'ELECTROCARDIOGRAMA', '', '0000-00-00', 100000, 10, 'ESTUDIO', '10%', 10, 'ACTIVO', ''),
	(11, '121263669', 'LEVOMIN', 'DICLOFENAC 400MG', NULL, 30000, 88, 'MEDICAMENTO', '5%', 10, 'ACTIVO', ''),
	(12, '64646668', 'VENDA ENYESADA DE 20CM', '', NULL, 15000, 0, 'DESCARTABLE', '10%', 0, 'ACTIVO', 'GYPSONA'),
	(13, '136464663', 'RAGILON', 'FUROSEMIDA', NULL, 30000, 0, 'MEDICAMENTO', '5%', 4, 'ACTIVO', ''),
	(14, '63464666666666666666', 'KLKLLHKKH', '', NULL, 250003, 0, 'DESCARTABLE', '10%', 1, 'ACTIVO', '');

-- Volcando estructura para tabla bdsam.proveedores
DROP TABLE IF EXISTS `proveedores`;
CREATE TABLE IF NOT EXISTS `proveedores` (
  `cod_proveedor` int(10) NOT NULL,
  `nombre_proveedor` varchar(100) NOT NULL,
  `ruc_proveedor` varchar(20) NOT NULL,
  `correo_proveedor` varchar(100) DEFAULT NULL,
  `telefono_proveedor` varchar(30) DEFAULT NULL,
  `direccion_proveedor` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`cod_proveedor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.proveedores: ~12 rows (aproximadamente)
REPLACE INTO `proveedores` (`cod_proveedor`, `nombre_proveedor`, `ruc_proveedor`, `correo_proveedor`, `telefono_proveedor`, `direccion_proveedor`) VALUES
	(1, 'FARMACIA SALUD S.A.', '80078946-6', 'VENTAS@FARMACIASALUD.COM', '0991234567', 'AV. DE LA SALUD 101'),
	(2, 'MEDICAMENTOS GLOBALES', '23456789012', 'INFO@MEDICAMENTOSGLOBALES.COM', '0987654321', 'CALLE NUEVA 205'),
	(3, 'EQUIPOS MÉDICOS S.R.L.', '34567890123', 'CONTACTO@EQUIPOSMEDICOS.COM', '0976543210', 'PASEO DE LA INNOVACIÓN 315'),
	(4, 'DISTRIBUIDORA DE INSUMOS', '45678901234', 'ATENCION@DISTRIBUIDORAINSUMOS.COM', '0965432109', 'AV. DE LOS INSUMOS 400'),
	(5, 'HOSPITAL SUPPLY CO.', '56789012345', 'VENTAS@HOSPITALSUPPLY.COM', '0954321098', 'CALLE DEL BIENESTAR 500'),
	(6, 'SALUD Y BIENESTAR', '67890123456', 'INFO@SALUDYBIENESTAR.COM', '0943210987', 'AV. DEL BIENESTAR 600'),
	(7, 'PRODUCTOS HOSPITALARIOS', '78901234567', 'CONTACTO@PRODUCTOSHOSPITALARIOS.COM', '0932109876', 'PASEO DE LA SALUD 700'),
	(8, 'INSUMOS MÉDICOS PPT', '89012345678', 'VENTAS@INSUMOSMEDICOSPPT.COM', '0921098765', 'CALLE DE LA SALUD 800'),
	(9, 'MEDICINA Y CIRUGÍA', '90123456789', 'INFO@MEDICINAYCIRUGIA.COM', '0910987654', 'AV. DE LA MEDICINA 900'),
	(10, 'FARMACIA UNIDAD', '01234567890', 'CONTACTO@FARMACIAUNIDAD.COM', '0909876543', 'CALLE PRINCIPAL 1000'),
	(11, 'YPANE SA', '80006365-6', 'FARMAYPANE@GMAIL.COM', '0972662800', 'CONCEPCION - ITACURUBI'),
	(12, 'FARMA KOKE SA', '80077979-4', 'FARMAKOKE@GMAIL.COM', '097276654', 'CONCEPCION - BARRIO REDENSION');

-- Volcando estructura para tabla bdsam.recetas
DROP TABLE IF EXISTS `recetas`;
CREATE TABLE IF NOT EXISTS `recetas` (
  `cod_receta` int(10) NOT NULL,
  `receta` text NOT NULL,
  `fecha_receta` datetime NOT NULL,
  `cod_paciente` int(10) NOT NULL DEFAULT 0,
  `cod_medico` int(10) NOT NULL DEFAULT 0,
  PRIMARY KEY (`cod_receta`) USING BTREE,
  KEY `FK_recetas_a_medicos` (`cod_medico`),
  KEY `FK_recetas_a_pacientes` (`cod_paciente`),
  CONSTRAINT `FK_recetas_a_medicos` FOREIGN KEY (`cod_medico`) REFERENCES `medicos` (`cod_medico`) ON UPDATE CASCADE,
  CONSTRAINT `FK_recetas_a_pacientes` FOREIGN KEY (`cod_paciente`) REFERENCES `pacientes` (`cod_paciente`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.recetas: ~2 rows (aproximadamente)
REPLACE INTO `recetas` (`cod_receta`, `receta`, `fecha_receta`, `cod_paciente`, `cod_medico`) VALUES
	(1, 'IBUPROFENO 400MG\n1 COMPRIMIDO \nCADA 8H POR 3 DIAS', '2025-07-13 12:31:00', 3, 2),
	(2, 'ONDANSETRON 400MG\n1 COMPRIMIDO CADA 8H\nPOR 3 DIAS', '2025-07-20 13:47:00', 1, 5);

-- Volcando estructura para tabla bdsam.usuarios
DROP TABLE IF EXISTS `usuarios`;
CREATE TABLE IF NOT EXISTS `usuarios` (
  `cod_usuario` int(5) NOT NULL,
  `nombre_usuario` varchar(50) DEFAULT NULL,
  `ci_usuario` varchar(10) DEFAULT NULL,
  `telefono_usuario` varchar(20) DEFAULT NULL,
  `correo_usuario` varchar(100) DEFAULT NULL,
  `usuario` varchar(20) DEFAULT NULL,
  `rol_usuario` enum('ADMINISTRADOR','CAJERO','RECEPCIONISTA','STOCK','MEDICO','SECRETARIO') DEFAULT NULL,
  `contraseña` longtext DEFAULT NULL,
  PRIMARY KEY (`cod_usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.usuarios: ~6 rows (aproximadamente)
REPLACE INTO `usuarios` (`cod_usuario`, `nombre_usuario`, `ci_usuario`, `telefono_usuario`, `correo_usuario`, `usuario`, `rol_usuario`, `contraseña`) VALUES
	(1, 'VICTOR MANUEL JARA LOPEZ', '6741475', '0973514283', 'VICTORMANUELJARALOPEZ@GMAIL.COM', 'admin', 'ADMINISTRADOR', 'dbde6603aec96c76dbfe71305d3a3c5c8f4d53c9dbfbbe40724a214b0b5cfb6b5339d73e0a2c90bf8b1e9f6e73332516712a0f2cdb2b6ec24abea1bc828e0b85'),
	(2, 'BETANIA MOLINAS', '3739265', '0973514283', 'EVE@GMAIL.COM', 'cajero', 'CAJERO', 'dbde6603aec96c76dbfe71305d3a3c5c8f4d53c9dbfbbe40724a214b0b5cfb6b5339d73e0a2c90bf8b1e9f6e73332516712a0f2cdb2b6ec24abea1bc828e0b85'),
	(3, 'CARLOS ROMERO', '646464', '6464ADF', 'ASDFADSF', 'recepcionista', 'RECEPCIONISTA', 'dbde6603aec96c76dbfe71305d3a3c5c8f4d53c9dbfbbe40724a214b0b5cfb6b5339d73e0a2c90bf8b1e9f6e73332516712a0f2cdb2b6ec24abea1bc828e0b85'),
	(4, 'ENRIQUE VARGAS', '11111111', '0978664525', 'RAFAELBRISUELA@GMAIL.COM', 'medico', 'MEDICO', 'dbde6603aec96c76dbfe71305d3a3c5c8f4d53c9dbfbbe40724a214b0b5cfb6b5339d73e0a2c90bf8b1e9f6e73332516712a0f2cdb2b6ec24abea1bc828e0b85'),
	(5, 'MONICA CORONEL', '67414', '', '', 'stock', 'STOCK', 'dbde6603aec96c76dbfe71305d3a3c5c8f4d53c9dbfbbe40724a214b0b5cfb6b5339d73e0a2c90bf8b1e9f6e73332516712a0f2cdb2b6ec24abea1bc828e0b85'),
	(6, 'VICTOR JARA', '64646466', '', '', 'secretario', 'SECRETARIO', 'dbde6603aec96c76dbfe71305d3a3c5c8f4d53c9dbfbbe40724a214b0b5cfb6b5339d73e0a2c90bf8b1e9f6e73332516712a0f2cdb2b6ec24abea1bc828e0b85');

-- Volcando estructura para tabla bdsam.ventas_cabecera
DROP TABLE IF EXISTS `ventas_cabecera`;
CREATE TABLE IF NOT EXISTS `ventas_cabecera` (
  `cod_venta` int(10) NOT NULL,
  `cod_paciente_venta` int(10) DEFAULT NULL,
  `nombre_paciente_venta` varchar(100) DEFAULT NULL,
  `ruc_paciente_venta` varchar(20) DEFAULT NULL,
  `fecha_venta` date DEFAULT NULL,
  `cod_caja_venta` int(5) DEFAULT NULL,
  `num_timbrado` varchar(20) DEFAULT NULL,
  `num_factura` int(11) DEFAULT NULL,
  `total_venta` decimal(20,6) DEFAULT NULL,
  `estado_factura` enum('ACTIVO','INACTIVO') DEFAULT 'ACTIVO' COMMENT 'cuando esta en activo significa que la el numero de factura esta activa, no se podra grabar otra venta con el mismo numero de factura',
  `estado_venta` enum('ACTIVO','INACTIVO') DEFAULT 'ACTIVO',
  PRIMARY KEY (`cod_venta`),
  KEY `FK_ventas_a_paciente` (`cod_paciente_venta`) USING BTREE,
  KEY `FK_vantas_a_cajas` (`cod_caja_venta`) USING BTREE,
  CONSTRAINT `FK_vantas_a_cajas` FOREIGN KEY (`cod_caja_venta`) REFERENCES `cajas` (`cod_caja`) ON UPDATE CASCADE,
  CONSTRAINT `FK_ventas_a_paciente` FOREIGN KEY (`cod_paciente_venta`) REFERENCES `pacientes` (`cod_paciente`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.ventas_cabecera: ~2 rows (aproximadamente)
REPLACE INTO `ventas_cabecera` (`cod_venta`, `cod_paciente_venta`, `nombre_paciente_venta`, `ruc_paciente_venta`, `fecha_venta`, `cod_caja_venta`, `num_timbrado`, `num_factura`, `total_venta`, `estado_factura`, `estado_venta`) VALUES
	(1, 1, 'GRUPO SANTA ISABEL Y CIA SA', '80078946-6', '2025-07-23', 2, '17649769', 1, 22000.000000, 'ACTIVO', 'ACTIVO'),
	(2, 1, 'GRUPO SANTA ISABEL Y CIA SA', '80078946-6', '2025-07-23', 2, '17649769', 2, 145000.000000, 'ACTIVO', 'ACTIVO');

-- Volcando estructura para tabla bdsam.ventas_detalle_consultas
DROP TABLE IF EXISTS `ventas_detalle_consultas`;
CREATE TABLE IF NOT EXISTS `ventas_detalle_consultas` (
  `cod_venta_detalle_consulta` int(10) NOT NULL AUTO_INCREMENT,
  `cod_venta_cabecera` int(10) NOT NULL,
  `cod_consulta` int(10) DEFAULT NULL,
  PRIMARY KEY (`cod_venta_detalle_consulta`) USING BTREE,
  KEY `FK_ventas_detalle_producto_a_producto` (`cod_consulta`) USING BTREE,
  KEY `cod_venta_cabecera` (`cod_venta_cabecera`),
  CONSTRAINT `ventas_detalle_consulta_a_consulta` FOREIGN KEY (`cod_consulta`) REFERENCES `consultas` (`cod_consulta`) ON UPDATE CASCADE,
  CONSTRAINT `ventas_detalle_consultas_ibfk_1` FOREIGN KEY (`cod_venta_cabecera`) REFERENCES `ventas_cabecera` (`cod_venta`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=93 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci ROW_FORMAT=DYNAMIC;

-- Volcando datos para la tabla bdsam.ventas_detalle_consultas: ~1 rows (aproximadamente)
REPLACE INTO `ventas_detalle_consultas` (`cod_venta_detalle_consulta`, `cod_venta_cabecera`, `cod_consulta`) VALUES
	(92, 2, 4);

-- Volcando estructura para tabla bdsam.ventas_detalle_procedimiento_interno
DROP TABLE IF EXISTS `ventas_detalle_procedimiento_interno`;
CREATE TABLE IF NOT EXISTS `ventas_detalle_procedimiento_interno` (
  `cod_venta_detalle_procedimiento_interno` int(10) NOT NULL AUTO_INCREMENT,
  `cod_venta_cabecera` int(10) NOT NULL,
  `cod_procedimiento_interno` int(10) DEFAULT NULL,
  PRIMARY KEY (`cod_venta_detalle_procedimiento_interno`) USING BTREE,
  KEY `FK_ventas_detalle_producto_a_producto` (`cod_procedimiento_interno`) USING BTREE,
  KEY `cod_venta_cabecera` (`cod_venta_cabecera`) USING BTREE,
  CONSTRAINT `FK_ventas_detalle_producto_a_procedimiento_interno` FOREIGN KEY (`cod_procedimiento_interno`) REFERENCES `procedimientos_internos` (`cod_procedimiento_interno`) ON UPDATE CASCADE,
  CONSTRAINT `ventas_detalle_procedimiento_interno_ibfk_1` FOREIGN KEY (`cod_venta_cabecera`) REFERENCES `ventas_cabecera` (`cod_venta`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=77 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla bdsam.ventas_detalle_procedimiento_interno: ~3 rows (aproximadamente)
REPLACE INTO `ventas_detalle_procedimiento_interno` (`cod_venta_detalle_procedimiento_interno`, `cod_venta_cabecera`, `cod_procedimiento_interno`) VALUES
	(74, 1, 3),
	(75, 1, 5),
	(76, 2, 2);

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
