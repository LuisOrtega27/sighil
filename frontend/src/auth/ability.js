/* Habilidad CASL: fuente unica de autorizacion por rol (frontend).
   Espejo de backend/src/lib/ability.js. Mantener ambas sincronizadas.
   1. defineAbilityFor(role) construye la habilidad segun el rol con reglas can(accion, sujeto, condiciones).
   2. 'access' controla rutas/secciones (Route/SirohSection); 'create' y 'edit' controlan fichas SIROH ('SirohFicha').
   3. detectSubjectType lee __caslSubjectType__ para autorizar objetos planos; emptyAbility() devuelve una habilidad sin permisos (sin sesion/cargando). */
import { AbilityBuilder, createMongoAbility } from '@casl/ability'
import { ROLES } from './permissions'

export const defineAbilityFor = (role) => {
  const { can, build } = new AbilityBuilder(createMongoAbility)
  const r = Number(role)

  // Todos los roles autenticados
  if ([ROLES.ADMIN, ROLES.SH_ADMIN, ROLES.EDITOR, ROLES.LECTOR, ROLES.VISITANTE, ROLES.TRANSCRIPTOR].includes(r)) {
    can('access', 'Route', { path: '/' })
    can('access', 'Route', { path: '/login' })
    can('access', 'Route', { path: '/perfil' })
    can('access', 'Route', { path: '/acceso-denegado' })
    can('access', 'Route', { path: '/siroh' })
    // Geoportal visible para todos dentro de SIROH
    can('access', 'SirohSection', { key: 'geoportal' })
  }

  // Consulta (admin, editor, lector, transcriptor)
  if ([ROLES.ADMIN, ROLES.SH_ADMIN, ROLES.EDITOR, ROLES.LECTOR, ROLES.TRANSCRIPTOR].includes(r)) {
    can('access', 'SirohSection', { key: 'dashboard' })
    can('access', 'SirohSection', { key: 'territorial' })
    can('access', 'SirohSection', { key: 'meteorologia' })
    can('access', 'SirohSection', { key: 'hidrologia' })
    can('access', 'SirohSection', { key: 'morfometria' })
    can('access', 'SirohSection', { key: 'registro-limpiezas' })
    can('access', 'SirohSection', { key: 'saneamiento-hidrico' })
  }

  // Alta (admin, editor, transcriptor) - crear/completar fichas
  if ([ROLES.ADMIN, ROLES.SH_ADMIN, ROLES.EDITOR, ROLES.TRANSCRIPTOR].includes(r)) {
    can('access', 'Route', { path: '/siroh-raw-Form' })
    can('access', 'Route', { path: '/prmau' })
    can('access', 'SirohSection', { key: 'siroh' })
    can('create', 'SirohFicha')
  }

  // Edicion de fichas existentes (admin, editor)
  if ([ROLES.ADMIN, ROLES.SH_ADMIN, ROLES.EDITOR].includes(r)) {
    can('edit', 'SirohFicha')
  }

  // Solo admin
  if (r === ROLES.ADMIN || r === ROLES.SH_ADMIN) {
    can('access', 'Route', { path: '/administracion' })
    can('manage', 'all')
  }

  return build({
    detectSubjectType: (object) => object?.__caslSubjectType__,
  })
}

/* Habilidad vacia (sin sesion / cargando). */
export const emptyAbility = () => defineAbilityFor(null)

/* Helpers para chequear por ruta o seccion sin construir objetos a mano. */
export const canAccessRoute = (ability, path) =>
  ability.can('access', { __caslSubjectType__: 'Route', path })

export const canAccessSirohSection = (ability, key) =>
  ability.can('access', { __caslSubjectType__: 'SirohSection', key })
