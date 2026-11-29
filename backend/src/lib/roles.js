/* Unica fuente de verdad de los roles en el backend.
   Coincide con frontend/src/auth/permissions.js. */

export const ROLES = Object.freeze({
    ADMIN: 1,
    EDITOR: 2,
    LECTOR: 3,
    VISITANTE: 4,
    TRANSCRIPTOR: 5,
});

/* Pueden modificar fichas existentes. */
export const ROLES_EDICION = Object.freeze([ROLES.ADMIN, ROLES.EDITOR]);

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
