import { Router } from "express";

import authRequired from "../middlewares/authRequired.js";
import { can } from "../middlewares/roleRequired.js";
import {
    getUsers,
    getUser,
    createUser,
    updateUser,
    changeRole,
    changeUserPassword,
    deleteUser,
    getStats,
} from "../controllers/admin.controller.js";

/* Todo el modulo queda detrás de sesión válida y rol administrador. */
const router = Router();

/* 1. router.use aplica a todas las rutas: exige sesion (authRequired) y permiso CASL de acceso a /administracion.
   2. can(...) reconstruye la habilidad del rol; solo el admin cumple esta regla (manage/all en ability.js).
   3. Cada endpoint hereda esta guarda, asi ninguna accion de usuarios/stats queda expuesta sin ser admin. */
router.use(authRequired, can('access', { __caslSubjectType__: 'Route', path: '/administracion' }));

router.get("/users", getUsers);
router.get("/users/:id", getUser);
router.post("/users", createUser);
router.put("/users/:id", updateUser);
router.patch("/users/:id/role", changeRole);
router.patch("/users/:id/password", changeUserPassword);
router.delete("/users/:id", deleteUser);
router.get("/stats", getStats);

export default router;
