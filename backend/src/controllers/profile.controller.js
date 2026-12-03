import bcrypt from "bcryptjs";
import pool from "../database.js";

/* Columnas visibles del perfil. Nunca se devuelve `contrasena` (ni el hash). */
const PROFILE_COLUMNS = "id, nombre, apellido, username, ci, telefono, correo, direccion_id, rol_id, estatus";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,20}$/;
const MIN_PASSWORD_LENGTH = 6;

const getProfile = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT ${PROFILE_COLUMNS} FROM usuarios WHERE id = ?`,
            [req.user.id]
        );

        if (!rows.length) return res.status(404).json({ message: "user not found" });

        res.status(200).json(rows[0]);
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
            "SELECT id FROM usuarios WHERE LOWER(correo) = ? AND id <> ?",
            [correo, userId]
        );
        if (duplicates.length) {
            return res.status(409).json({ message: "El correo ya está registrado" });
        }

        if (username) {
            const [usernames] = await pool.query(
                "SELECT id FROM usuarios WHERE username = ? AND id <> ?",
                [username, userId]
            );
            if (usernames.length) {
                return res.status(409).json({ message: "El nombre de usuario ya está en uso" });
            }
        }

        await pool.query(
            `UPDATE usuarios
                SET correo = ?, username = ?
              WHERE id = ?`,
            [correo, username, userId]
        );

        const [rows] = await pool.query(
            `SELECT ${PROFILE_COLUMNS} FROM usuarios WHERE id = ?`,
            [userId]
        );

        res.status(200).json(rows[0]);
    } catch (error) {
        console.log(error.message);
        if (error.code === "ER_DUP_ENTRY") {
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
        /* authRequired consulta la fila completa en cada request, así que el
           hash vigente ya está disponible en req.user. */
        const isMatch = await bcrypt.compare(contrasenaActual, req.user.contrasena ?? "");
        if (!isMatch) {
            return res.status(400).json({ message: "La clave actual es incorrecta" });
        }

        const passwordHash = await bcrypt.hash(contrasenaNueva, 10);
        await pool.query(
            "UPDATE usuarios SET contrasena = ? WHERE id = ?",
            [passwordHash, req.user.id]
        );

        res.status(200).json({ message: "Contraseña actualizada correctamente" });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

export { getProfile, updateProfile, changePassword };
