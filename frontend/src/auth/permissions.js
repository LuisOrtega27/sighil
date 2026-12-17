/* Roles del sistema (fuente de verdad compartida con ability.js y backend).
   Roles: 1 = administrador, 2 = editor, 3 = lector, 4 = visitante,
   5 = transcriptor (crea registros, pero no edita los existentes).
   La autorizacion de rutas/acciones se define con CASL en auth/ability.js. */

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
