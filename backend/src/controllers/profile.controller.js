import bcrypt from "bcryptjs";
import pool from "../database.js";
import { formatCi, normalizeCi, toPublicUser, USER_SELECT } from "../lib/userMap.js";

/* Nunca se devuelve `password_hash`. */
const PROFILE_SELECT = `
    SELECT u.id_usuario AS id,
           u.nombres AS nombre,
           u.apellidos AS apellido,
           u.usuario AS username,
           u.cedula::text AS ci,
           u.telefono,
           u.correo_electronico AS correo,
           u.direccion_dept_id AS direccion_id,
           u.id_rol AS rol_id,
           CASE
             WHEN u.estado_activo = false THEN 'desactivado'
             WHEN u.verificado = true THEN 'activado'
             ELSE 'pendiente'
           END AS estatus
      FROM usuarios_sistema u
`;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,20}$/;
const MIN_PASSWORD_LENGTH = 6;

const getProfile = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `${PROFILE_SELECT} WHERE u.id_usuario = ?`,
            [req.user.id]
        );

        if (!rows.length) return res.status(404).json({ message: "user not found" });

        res.status(200).json(toPublicUser(rows[0]));
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

/* Desde /perfil se cambian el correo y el nombre de usuario: cualquier otro
   campo del body se ignora. El resto de datos, el rol y el estatus se
   gestionan en /api/admin. */
const updateProfile = async (req, res) => {
    const correo = typeof req.body?.correo === "string" ? req.body.correo.trim().toLowerCase() : "";
    const rawUsername = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const username = rawUsername || null;
    const userId = req.user.id;

    if (!correo) {
        return res.status(400).json({ message: "El correo es obligatorio" });
    }
    if (!EMAIL_PATTERN.test(correo)) {
        return res.status(400).json({ message: "Introduce un correo válido" });
    }
    if (username && !USERNAME_PATTERN.test(username)) {
        return res.status(400).json({ message: "El nombre de usuario debe tener entre 3 y 20 caracteres (letras, números, . _ -)" });
    }

    try {
        const [duplicates] = await pool.query(
            "SELECT id_usuario FROM usuarios_sistema WHERE LOWER(correo_electronico) = ? AND id_usuario <> ?",
            [correo, userId]
        );
        if (duplicates.length) {
            return res.status(409).json({ message: "El correo ya está registrado" });
        }

        if (username) {
            const [usernames] = await pool.query(
                "SELECT id_usuario FROM usuarios_sistema WHERE usuario = ? AND id_usuario <> ?",
                [username, userId]
            );
            if (usernames.length) {
                return res.status(409).json({ message: "El nombre de usuario ya está en uso" });
            }
        }

        await pool.query(
            `UPDATE usuarios_sistema
                SET correo_electronico = ?, usuario = ?
              WHERE id_usuario = ?`,
            [correo, username, userId]
        );

        const [rows] = await pool.query(
            `${PROFILE_SELECT} WHERE u.id_usuario = ?`,
            [userId]
        );

        res.status(200).json(toPublicUser(rows[0]));
    } catch (error) {
        console.log(error.message);
        if (error.code === "23505") {
            return res.status(409).json({ message: "El correo o el nombre de usuario ya están registrados" });
        }
        res.status(500).json({ message: "internal server error" });
    }
};

/* La clave se cambia aparte: se exige la actual para evitar que cualquiera con
   la sesión iniciada pueda tomar la cuenta sin conocerla. */
const changePassword = async (req, res) => {
    const { contrasenaActual, contrasenaNueva, confirmarContrasena } = req.body ?? {};

    if (typeof contrasenaActual !== "string" || !contrasenaActual) {
        return res.status(400).json({ message: "La clave actual es obligatoria" });
    }
    if (typeof contrasenaNueva !== "string" || contrasenaNueva.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({ message: `La nueva clave debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres` });
    }
    if (contrasenaNueva !== confirmarContrasena) {
        return res.status(400).json({ message: "Las claves nuevas no coinciden" });
    }

    try {
        /* authRequired carga el hash vigente en req.user. */
        const isMatch = await bcrypt.compare(contrasenaActual, req.user.password_hash ?? "");
        if (!isMatch) {
            return res.status(400).json({ message: "La clave actual es incorrecta" });
        }

        const passwordHash = await bcrypt.hash(contrasenaNueva, 10);
        await pool.query(
            "UPDATE usuarios_sistema SET password_hash = ? WHERE id_usuario = ?",
            [passwordHash, req.user.id]
        );

        res.status(200).json({ message: "Contraseña actualizada correctamente" });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

export { getProfile, updateProfile, changePassword };
