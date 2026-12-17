import { Router } from "express";

import authRequired from "../middlewares/authRequired.js";
import { can } from "../middlewares/roleRequired.js";
import {
  getVulnParroquias,
  getVulnSectores,
  getVulnManzanas,
  getVulnOrganizaciones,
  listVulnerabilidades,
  submitVulnerabilidad,
  submitSocioeconomico,
} from "../controllers/prmau.controller.js";

const router = Router();

/* 1. authRequired exige sesion para todo el modulo PRMAU. */
router.use(authRequired);

// Catálogos (lectura) para el formulario de vulnerabilidad (solo requieren sesion).
router.get("/catalogos/parroquias", getVulnParroquias);
router.get("/catalogos/sectores", getVulnSectores);
router.get("/catalogos/manzanas", getVulnManzanas);
router.get("/catalogos/organizaciones", getVulnOrganizaciones);

/* 2. CASL (can) limita listado y envio a roles con acceso a la ruta /prmau (admin/editor/transcriptor). */
router.get("/vulnerabilidad", can('access', { __caslSubjectType__: 'Route', path: '/prmau' }), listVulnerabilidades);
router.post("/vulnerabilidad", can('access', { __caslSubjectType__: 'Route', path: '/prmau' }), submitVulnerabilidad);
router.post("/socioeconomico", can('access', { __caslSubjectType__: 'Route', path: '/prmau' }), submitSocioeconomico);

/* 3. Si el rol no tiene esa regla en ability.js, can(...) responde 403 y no ejecuta el controlador. */

export default router;
