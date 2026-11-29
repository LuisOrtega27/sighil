import { Router } from "express";

import authRequired from "../middlewares/authRequired.js";
import roleRequired from "../middlewares/roleRequired.js";
import { ROLES_ALTA, ROLES_EDICION } from "../lib/roles.js";
import {
    getInspeccion,
    searchInspecciones,
    createInspeccion,
    updateInspeccion,
} from "../controllers/siroh.controller.js";

const router = Router();

router.use(authRequired);

/* La busqueda es de solo lectura; el detalle por id alimenta el modal de
   edicion, por eso queda reservado a administrador/editor. */
router.get("/inspecciones", roleRequired(...ROLES_ALTA), searchInspecciones);
router.get("/inspecciones/:id", roleRequired(...ROLES_EDICION), getInspeccion);

/* El transcriptor puede crear y completar su borrador; el controlador
   impide que modifique fichas ajenas o ya cerradas. */
router.post("/inspecciones", roleRequired(...ROLES_ALTA), createInspeccion);
router.patch("/inspecciones/:id", roleRequired(...ROLES_ALTA), updateInspeccion);

export default router;
