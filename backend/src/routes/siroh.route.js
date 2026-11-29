import { Router } from "express";

import authRequired from "../middlewares/authRequired.js";
import roleRequired from "../middlewares/roleRequired.js";
import { ROLES_ALTA } from "../lib/roles.js";
import {
    getInspeccion,
    searchInspecciones,
    createInspeccion,
    updateInspeccion,
} from "../controllers/siroh.controller.js";

const router = Router();

router.use(authRequired);

/* Tanto la busqueda como el detalle por id son de solo lectura: alimentan
   "Ver fichas" y la carga del formulario (edicion o consulta). */
router.get("/inspecciones", roleRequired(...ROLES_ALTA), searchInspecciones);
router.get("/inspecciones/:id", roleRequired(...ROLES_ALTA), getInspeccion);

/* El transcriptor puede crear y completar su borrador; el controlador
   impide que modifique fichas ajenas o ya cerradas. */
router.post("/inspecciones", roleRequired(...ROLES_ALTA), createInspeccion);
router.patch("/inspecciones/:id", roleRequired(...ROLES_ALTA), updateInspeccion);

export default router;
