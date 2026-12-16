/* Matriz unica de permisos del sistema.
   Roles: 1 = administrador, 2 = editor, 3 = lector, 4 = visitante,
   5 = transcriptor (crea registros, pero no edita los existentes). */

export const ROLES = Object.freeze({
  ADMIN: 1,
  EDITOR: 2,
  LECTOR: 3,
  VISITANTE: 4,
  TRANSCRIPTOR: 5,
})

export const ROLE_LABELS = Object.freeze({
  [ROLES.ADMIN]: "Administrador",
  [ROLES.EDITOR]: "Editor",
  [ROLES.LECTOR]: "Lector",
  [ROLES.VISITANTE]: "Visitante",
  [ROLES.TRANSCRIPTOR]: "Transcriptor",
})

const TODOS = [ROLES.ADMIN, ROLES.EDITOR, ROLES.LECTOR, ROLES.VISITANTE, ROLES.TRANSCRIPTOR]
/* Pueden modificar fichas existentes. */
const EDICION = [ROLES.ADMIN, ROLES.EDITOR]
/* Pueden dar de alta registros (y completar el borrador que crearon). */
const ALTA = [...EDICION, ROLES.TRANSCRIPTOR]
const CONSULTA = [...ALTA, ROLES.LECTOR]
const SOLO_ADMIN = [ROLES.ADMIN]

/* Rutas de React Router. /siroh se permite a todos porque adentro se filtran
   los modulos: el visitante solo ve el Geoportal. */
export const ROUTE_ACCESS = Object.freeze({
  "/": TODOS,
  "/login": TODOS,
  "/siroh": TODOS,
  "/siroh-raw-Form": ALTA,
  "/prmau": ALTA,
  "/perfil": TODOS,
  "/administracion": SOLO_ADMIN,
  "/acceso-denegado": TODOS,
})

/* Secciones internas de la pagina /siroh (ids del sidebar original). */
export const SIROH_SECTION_ACCESS = Object.freeze({
  dashboard: CONSULTA,
  territorial: CONSULTA,
  geoportal: TODOS,
  siroh: ALTA,
  meteorologia: CONSULTA,
  hidrologia: CONSULTA,
  morfometria: CONSULTA,
})

/* "Editar ficha" requiere permiso de escritura sobre una fila ya existente.
   "Abrir" desde "Ver fichas" usa SIROH_SECTION_ACCESS.siroh: el transcriptor
   puede cargar la ficha, pero el formulario queda en modo consulta. */
export const SIROH_EDIT_ACCESS = Object.freeze(EDICION)

export const canAccess = (allowedRoles, role) => {
  if (!allowedRoles) return true
  return allowedRoles.includes(Number(role))
}
