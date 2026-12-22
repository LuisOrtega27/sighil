/* Mapeo entre la tabla normalizada `usuarios_sistema` y la forma que
   consume la API/frontend. Centraliza nombres de columnas y el estatus
   derivado de (estado_activo, verificado). */

export const USER_SELECT = `
    SELECT u.id_usuario AS id,
           u.nombres AS nombre,
           u.apellidos AS apellido,
           u.usuario AS username,
           u.cedula::text AS ci,
           u.telefono,
           u.correo_electronico AS correo,
           u.direccion_dept_id AS direccion_id,
           d.nombre AS direccion,
           u.id_rol AS rol_id,
           r.nombre_rol AS rol,
           CASE
             WHEN u.estado_activo = false THEN 'desactivado'
             WHEN u.verificado = true THEN 'activado'
             ELSE 'pendiente'
           END AS estatus,
           u.estado_activo,
           u.verificado
      FROM usuarios_sistema u
      LEFT JOIN sh_direccion_dept d ON d.id = u.direccion_dept_id
      LEFT JOIN roles_sistema r ON r.id_rol = u.id_rol
`;

/* La cédula llega como "00.000.000" desde el frontend; en la BD es bigint. */
export const normalizeCi = (value) => {
    if (value === null || value === undefined) return null;
    const digits = String(value).replace(/\D/g, "");
    if (!digits) return null;
    return Number(digits);
};

export const formatCi = (value) => {
    if (value === null || value === undefined) return null;
    const digits = String(value).replace(/\D/g, "");
    if (!digits) return null;
    // Mantiene el formato original (0.000.000 / 00.000.000) según longitud.
    if (digits.length <= 7) {
        return digits.replace(/^(\d{1})(\d{3})(\d{3})$/, "$1.$2.$3");
    }
    return digits.replace(/^(\d{2})(\d{3})(\d{3})$/, "$1.$2.$3");
};

export const statusToFlags = (estatus) => {
    if (estatus === "desactivado") return { estado_activo: false, verificado: false };
    if (estatus === "activado") return { estado_activo: true, verificado: true };
    return { estado_activo: true, verificado: false }; // pendiente
};

export const toPublicUser = (row) => {
    if (!row) return null;
    const { password_hash, estado_activo, verificado, ...rest } = row;
    return { ...rest, ci: formatCi(rest.ci) ?? rest.ci };
};
