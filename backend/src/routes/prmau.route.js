import { Router } from "express";

import authRequired from "../middlewares/authRequired.js";
import roleRequired from "../middlewares/roleRequired.js";
import { ROLES_ALTA } from "../lib/roles.js";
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

router.use(authRequired);

// Catálogos (lectura) para el formulario de vulnerabilidad.
router.get("/catalogos/parroquias", getVulnParroquias);
router.get("/catalogos/sectores", getVulnSectores);
router.get("/catalogos/manzanas", getVulnManzanas);
router.get("/catalogos/organizaciones", getVulnOrganizaciones);

// Listado de fichas de vulnerabilidad para el modal "Ver registros".
router.get("/vulnerabilidad", roleRequired(...ROLES_ALTA), listVulnerabilidades);

// Envío de formularios PRMAU (alta: admin/editor/transcriptor).
router.post("/vulnerabilidad", roleRequired(...ROLES_ALTA), submitVulnerabilidad);
router.post("/socioeconomico", roleRequired(...ROLES_ALTA), submitSocioeconomico);

export default router;
