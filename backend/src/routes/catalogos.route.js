import { Router } from "express";

import authRequired from "../middlewares/authRequired.js";
import {
    getCuencas,
    getSubcuencas,
    getEstados,
    getMunicipios,
    getParroquias,
    getSectores,
} from "../controllers/catalogos.controller.js";
import { getVulnManzanas } from "../controllers/prmau.controller.js";

const router = Router();

router.use(authRequired);

router.get("/cuencas", getCuencas);
router.get("/subcuencas", getSubcuencas);
router.get("/estados", getEstados);
router.get("/municipios", getMunicipios);
router.get("/parroquias", getParroquias);
router.get("/parroquias", getVulnManzanas);
router.get("/sectores", getSectores);

export default router;
