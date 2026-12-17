/* Middleware de autorizacion por rol/accion (CASL).
   Uso: router.post("/algo", authRequired, roleRequired(...ROLES_ALTA), controller)
       router.post("/algo", authRequired, can('edit','SirohFicha'), controller)
   Los grupos de roles se definen en ../lib/roles.js; la habilidad en ../lib/ability.js.
   1. roleRequired(...roles) permite el paso solo si req.user.rol_id esta en la lista (chequeo directo por rol).
   2. can(action, subject) reconstruye la habilidad del rol con defineAbilityFor(req.user.rol_id) y evalua ability.can(action, subject).
   3. Ambos exigen sesion (401 sin req.user) y responden 403 cuando el permiso no alcanza; se encadenan tras authRequired. */
import { defineAbilityFor } from '../lib/ability.js'

const roleRequired = (...allowedRoles) => (req,res,next)=>{
    if(!req.user) return res.status(401).json({message: "user is not authenticated"});

    if(!allowedRoles.includes(Number(req.user.rol_id))){
        return res.status(403).json({message: "you do not have permission for this action"});
    }

    next()
}

/* Autorizacion por accion/sujeto CASL. Ej: can('edit', 'SirohFicha') */
export const can = (action, subject) => (req, res, next) => {
    if(!req.user) return res.status(401).json({message: "user is not authenticated"});

    const ability = defineAbilityFor(req.user.rol_id)
    if(!ability.can(action, subject)){
        return res.status(403).json({message: "you do not have permission for this action"});
    }

    next()
}

export default roleRequired;
