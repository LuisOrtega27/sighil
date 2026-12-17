import { Router } from "express";

import authRequired from "../middlewares/authRequired.js";
import { can } from "../middlewares/roleRequired.js";
import {
    getInspeccion,
    searchInspecciones,
    createInspeccion,
    updateInspeccion,
} from "../controllers/siroh.controller.js";

const router = Router();

/* 1. authRequired valida la sesion; sin usuario la cadena corta con 401. */
router.use(authRequired);

/* 2. CASL (can) autoriza por seccion SIROH: solo roles con acceso a la seccion 'siroh' (admin/editor/transcriptor) pasan. */
router.get("/inspecciones", can('access', { __caslSubjectType__: 'SirohSection', key: 'siroh' }), searchInspecciones);
router.get("/inspecciones/:id", can('access', { __caslSubjectType__: 'SirohSection', key: 'siroh' }), getInspeccion);

/* 3. La ruta permite crear/completar; la regla fina (p. ej. transcriptor solo su borrador) se refuerza en el controlador. */
router.post("/inspecciones", can('access', { __caslSubjectType__: 'SirohSection', key: 'siroh' }), createInspeccion);
router.patch("/inspecciones/:id", can('access', { __caslSubjectType__: 'SirohSection', key: 'siroh' }), updateInspeccion);

export default router;
