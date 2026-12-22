/* Roles del sistema (fuente de verdad compartida con ability.js y backend).
   Mapeo a roles_sistema (Postgres): 1=ADMIN, 5=SH_ADMIN, 6=SH_EDITOR,
   7=SH_LECTOR, 8=SH_TRANSCRIPTOR, 9=SH_VISITANTE. */

export const ROLES = Object.freeze({
  ADMIN: 1,
  SH_ADMIN: 5,
  EDITOR: 6,
  LECTOR: 7,
  TRANSCRIPTOR: 8,
  VISITANTE: 9,
})

export const ROLE_LABELS = Object.freeze({
  [ROLES.ADMIN]: "Administrador",
  [ROLES.SH_ADMIN]: "Admin. SH",
  [ROLES.EDITOR]: "Editor SH",
  [ROLES.LECTOR]: "Lector SH",
  [ROLES.TRANSCRIPTOR]: "Transcriptor SH",
  [ROLES.VISITANTE]: "Visitante SH",
})
