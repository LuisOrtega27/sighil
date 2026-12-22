/* Unica fuente de verdad de los roles en el backend.
   Coincide con frontend/src/auth/permissions.js.
   Mapeo a roles_sistema (Postgres): 1=ADMIN, 5=SH_ADMIN, 6=SH_EDITOR,
   7=SH_LECTOR, 8=SH_TRANSCRIPTOR, 9=SH_VISITANTE. */

export const ROLES = Object.freeze({
    ADMIN: 1,
    SH_ADMIN: 5,
    EDITOR: 6,
    LECTOR: 7,
    TRANSCRIPTOR: 8,
    VISITANTE: 9,
});

export const ADMIN_ROLES = Object.freeze([ROLES.ADMIN, ROLES.SH_ADMIN]);

/* Pueden modificar fichas existentes. */
export const ROLES_EDICION = Object.freeze([ROLES.ADMIN, ROLES.SH_ADMIN, ROLES.EDITOR]);

/* Pueden crear fichas (y completar el borrador que ellos crearon). */
export const ROLES_ALTA = Object.freeze([
    ...ROLES_EDICION,
    ROLES.TRANSCRIPTOR,
]);

/* Pueden consultar datos sin escribir. */
export const ROLES_CONSULTA = Object.freeze([
    ...ROLES_ALTA,
    ROLES.LECTOR,
]);

/* Todos los roles con sesión válida. */
export const ROLES_TODOS = Object.freeze([
    ...ROLES_CONSULTA,
    ROLES.VISITANTE,
]);
