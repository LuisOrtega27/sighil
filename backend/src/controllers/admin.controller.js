import bcrypt from "bcryptjs";
import pool from "../database.js";
import { ADMIN_ROLES } from "../lib/roles.js";
import { normalizeCi, statusToFlags, toPublicUser, USER_SELECT } from "../lib/userMap.js";

/* Unica fuente de verdad para el modulo de administracion.
   Todas las consultas son parametrizadas. */

const ESTATUSES = new Set(["pendiente", "activado", "desactivado"]);
const CI_PATTERN = /^\d{1,2}\.\d{3}\.\d{3}$/;
const PHONE_PATTERN = /^\d{4}-\d{7}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,20}$/;
const MIN_PASSWORD_LENGTH = 6;

const FORM_SOURCES = [
    { key: "ficha_eoh", label: "Ficha EOH (SIROH)", table: "ficha_eoh", dateColumn: "fecha_transcripcion" },
    { key: "ficha_vf", label: "Vulnerabilidad Física (PRMAU)", table: "ficha_vf", dateColumn: "fecha_transcripcion" },
    { key: "ficha_se", label: "Socioeconómico (PRMAU)", table: "ficha_se", dateColumn: "fecha_transcripcion" },
];

const isValidId = (value) => Number.isInteger(Number(value)) && Number(value) > 0;

const normalizeUsername = (value) => {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
};

const normalizeUser = (body) => ({
    nombres: typeof body?.nombres === "string" ? body.nombres.trim() : "",
    apellidos: typeof body?.apellidos === "string" ? body.apellidos.trim() : "",
    usuario: normalizeUsername(body?.usuario),
    cedula: typeof body?.cedula === "string" ? body.cedula.trim() : "",
    telefono: typeof body?.telefono === "string" ? body.telefono.trim() : "",
    correo_electronico: typeof body?.correo_electronico === "string" ? body.correo_electronico.trim().toLowerCase() : "",
    direccion_dept_id: body?.direccion_dept_id,
    estatus: typeof body?.estatus === "string" ? body.estatus.trim() : "",
});

const validateUserData = (values) => {
    if (!values.nombres || !values.apellidos || !values.cedula || !values.telefono || !values.correo_electronico) {
        return "Todos los campos personales son obligatorios";
    }
    if (!CI_PATTERN.test(values.cedula)) return "La cédula debe tener el formato 00.000.000";
    if (!PHONE_PATTERN.test(values.telefono)) return "El teléfono debe tener el formato 0000-0000000";
    if (!EMAIL_PATTERN.test(values.correo_electronico)) return "Introduce un correo válido";
    if (values.usuario && !USERNAME_PATTERN.test(values.usuario)) {
        return "El nombre de usuario debe tener entre 3 y 20 caracteres (letras, números, . _ -)";
    }
    if (!isValidId(values.direccion_dept_id)) return "Selecciona un área o departamento válido";
    if (!ESTATUSES.has(values.estatus)) return "Estatus no válido";
    return null;
};

const ensureUnique = async (correo_electronico, ciNumber, excludeId = null) => {
    const params = [correo_electronico, ciNumber];
    let sql = "SELECT id_usuario FROM usuarios_sistema WHERE (correo_electronico = ? OR cedula = ?)";
    if (excludeId !== null) {
        sql += " AND id_usuario <> ?";
        params.push(excludeId);
    }
    const [rows] = await pool.query(sql, params);
    return rows.length === 0;
};

const ensureUsernameAvailable = async (usuario, excludeId = null) => {
    if (!usuario) return true;
    const params = [usuario];
    let sql = "SELECT id_usuario FROM usuarios_sistema WHERE usuario = ?";
    if (excludeId !== null) {
        sql += " AND id_usuario <> ?";
        params.push(excludeId);
    }
    const [rows] = await pool.query(sql, params);
    return rows.length === 0;
};

const findUser = async (id) => {
    const [rows] = await pool.query(`${USER_SELECT} WHERE u.id_usuario = ?`, [id]);
    return toPublicUser(rows[0] ?? null);
};

const getUsers = async (_req, res) => {
    try {
        const [rows] = await pool.query(`${USER_SELECT} ORDER BY u.id_usuario`);
        res.status(200).json(rows.map(toPublicUser));
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

const getUser = async (req, res) => {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: "invalid user id" });
    }
    try {
        const user = await findUser(req.params.id);
        if (!user) return res.status(404).json({ message: "user not found" });
        res.status(200).json(user);
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

const createUser = async (req, res) => {
    const values = normalizeUser(req.body);
    const { id_rol: rolId, password } = req.body ?? {};

    const invalid = validateUserData(values);
    if (invalid) return res.status(400).json({ message: invalid });
    if (!isValidId(rolId)) return res.status(400).json({ message: "Rol no válido" });
    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({ message: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres` });
    }

    const ciNumber = normalizeCi(values.cedula);
    if (!ciNumber) return res.status(400).json({ message: "La cédula es inválida" });

    try {
        const [roles] = await pool.query("SELECT id_rol FROM roles_sistema WHERE id_rol = ?", [rolId]);
        if (!roles.length) return res.status(400).json({ message: "Rol no válido" });
        if (!(await ensureUnique(values.correo_electronico, ciNumber))) {
            return res.status(409).json({ message: "El correo o la cédula ya están registrados" });
        }
        if (!(await ensureUsernameAvailable(values.usuario))) {
            return res.status(409).json({ message: "El nombre de usuario ya está en uso" });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const flags = statusToFlags(values.estatus);
        const [result] = await pool.query(
            `INSERT INTO usuarios_sistema
                (id_rol, cedula, nombres, apellidos, correo_electronico, password_hash, estado_activo, verificado, telefono, usuario, direccion_dept_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [Number(rolId), ciNumber, values.nombres, values.apellidos, values.correo_electronico, passwordHash,
             flags.estado_activo, flags.verificado, values.telefono, values.usuario, Number(values.direccion_dept_id)]
        );

        res.status(201).json(await findUser(result.insertId));
    } catch (error) {
        console.log(error.message);
        if (error.code === "23505") {
            return res.status(409).json({ message: "El correo, la cédula o el nombre de usuario ya están registrados" });
        }
        res.status(500).json({ message: "internal server error" });
    }
};

const updateUser = async (req, res) => {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: "invalid user id" });
    }

    const values = normalizeUser(req.body);
    const invalid = validateUserData(values);
    if (invalid) return res.status(400).json({ message: invalid });
    const ciNumber = normalizeCi(values.cedula);
    if (!ciNumber) return res.status(400).json({ message: "La cédula es inválida" });

    try {
        const existing = await findUser(req.params.id);
        if (!existing) return res.status(404).json({ message: "user not found" });

        if (!(await ensureUnique(values.correo_electronico, ciNumber, req.params.id))) {
            return res.status(409).json({ message: "El correo o la cédula ya están registrados" });
        }
        if (!(await ensureUsernameAvailable(values.usuario, req.params.id))) {
            return res.status(409).json({ message: "El nombre de usuario ya está en uso" });
        }

        const flags = statusToFlags(values.estatus);
        await pool.query(
            `UPDATE usuarios_sistema
                SET nombres = ?, apellidos = ?, usuario = ?, cedula = ?, telefono = ?, correo_electronico = ?,
                    direccion_dept_id = ?, estado_activo = ?, verificado = ?
              WHERE id_usuario = ?`,
            [values.nombres, values.apellidos, values.usuario, ciNumber, values.telefono, values.correo_electronico,
             Number(values.direccion_dept_id), flags.estado_activo, flags.verificado, Number(req.params.id)]
        );

        res.status(200).json(await findUser(req.params.id));
    } catch (error) {
        console.log(error.message);
        if (error.code === "23505") {
            return res.status(409).json({ message: "El correo, la cédula o el nombre de usuario ya están registrados" });
        }
        res.status(500).json({ message: "internal server error" });
    }
};

const changeRole = async (req, res) => {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: "invalid user id" });
    }

    const rolId = Number(req.body?.id_rol);
    if (!isValidId(rolId)) return res.status(400).json({ message: "Rol no válido" });

    try {
        const [roles] = await pool.query("SELECT id_rol FROM roles_sistema WHERE id_rol = ?", [rolId]);
        if (!roles.length) return res.status(400).json({ message: "Rol no válido" });

        const [rows] = await pool.query("SELECT id_rol FROM usuarios_sistema WHERE id_usuario = ?", [req.params.id]);
        const target = rows[0];
        if (!target) return res.status(404).json({ message: "user not found" });

        const isSelf = Number(req.params.id) === Number(req.user.id_usuario);
        const wasAdmin = ADMIN_ROLES.includes(Number(target.id_rol));
        const willBeAdmin = ADMIN_ROLES.includes(rolId);

        if (isSelf && !willBeAdmin) {
            return res.status(403).json({ message: "No puedes quitarte el rol de administrador" });
        }
        if (wasAdmin && !willBeAdmin) {
            const [admins] = await pool.query(
                "SELECT COUNT(*) AS total FROM usuarios_sistema WHERE id_rol = ANY(?)",
                [ADMIN_ROLES]
            );
            if (Number(admins[0].total) <= 1) {
                return res.status(403).json({ message: "No puedes desactivar al último administrador" });
            }
        }

        await pool.query("UPDATE usuarios_sistema SET id_rol = ? WHERE id_usuario = ?", [rolId, Number(req.params.id)]);
        res.status(200).json(await findUser(req.params.id));
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

/* El administrador puede fijar la clave de otro usuario sin conocer la actual.
   Su propia clave se cambia en /api/profile, donde sí se exige la vigente. */
const changeUserPassword = async (req, res) => {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: "invalid user id" });
    }
    if (Number(req.params.id) === Number(req.user.id_usuario)) {
        return res.status(403).json({ message: "Usa Mi perfil para cambiar tu propia clave" });
    }

    const { contrasenaNueva, confirmarContrasena } = req.body ?? {};
    if (typeof contrasenaNueva !== "string" || contrasenaNueva.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({ message: `La nueva clave debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres` });
    }
    if (contrasenaNueva !== confirmarContrasena) {
        return res.status(400).json({ message: "Las claves no coinciden" });
    }

    try {
        const [rows] = await pool.query("SELECT id_usuario FROM usuarios_sistema WHERE id_usuario = ?", [req.params.id]);
        if (!rows.length) return res.status(404).json({ message: "user not found" });

        const passwordHash = await bcrypt.hash(contrasenaNueva, 10);
        await pool.query(
            "UPDATE usuarios_sistema SET password_hash = ? WHERE id_usuario = ?",
            [passwordHash, Number(req.params.id)]
        );

        res.status(200).json({ message: "Clave actualizada correctamente" });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

const deleteUser = async (req, res) => {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: "invalid user id" });
    }

    try {
        const [rows] = await pool.query("SELECT id_rol FROM usuarios_sistema WHERE id_usuario = ?", [req.params.id]);
        const target = rows[0];
        if (!target) return res.status(404).json({ message: "user not found" });

        if (Number(req.params.id) === Number(req.user.id_usuario)) {
            return res.status(403).json({ message: "No puedes eliminar tu propio usuario" });
        }
        if (ADMIN_ROLES.includes(Number(target.id_rol))) {
            const [admins] = await pool.query(
                "SELECT COUNT(*) AS total FROM usuarios_sistema WHERE id_rol = ANY(?)",
                [ADMIN_ROLES]
            );
            if (Number(admins[0].total) <= 1) {
                return res.status(403).json({ message: "No puedes eliminar al último administrador" });
            }
        }

        await pool.query("DELETE FROM usuarios_sistema WHERE id_usuario = ?", [Number(req.params.id)]);
        res.status(200).json({ message: "usuario eliminado" });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

/* ---- Estadisticas (sin cambios de dominio) ---- */
const toDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const buildDateKeys = (days) => {
    if (!days) return [];
    const today = new Date();
    const keys = [];
    for (let offset = days - 1; offset >= 0; offset -= 1) {
        keys.push(toDateKey(new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() - offset
        )));
    }
    return keys;
};

const tableExists = async (table) => {
    const [rows] = await pool.query(
        `SELECT COUNT(*) AS existe
           FROM information_schema.tables
          WHERE table_schema = current_schema() AND table_name = ?`,
        [table]
    );
    return Number(rows[0].existe) > 0;
};

const buildByDay = (rows, dateKeys) => {
    const counts = new Map(
        rows.filter((row) => row.dia).map((row) => [row.dia, Number(row.total)])
    );
    if (dateKeys.length) {
        return dateKeys.map((date) => ({ date, count: counts.get(date) ?? 0 }));
    }
    return [...counts.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, count]) => ({ date, count }));
};

const formStats = async (source, dateKeys) => {
    const base = {
        key: source.key,
        label: source.label,
        available: false,
        total: 0,
        sinFecha: 0,
        byDay: dateKeys.map((date) => ({ date, count: 0 })),
    };

    if (!(await tableExists(source.table))) {
        return { ...base, message: "Tabla no disponible — pendiente de migración" };
    }

    const [rows] = await pool.query(
        `SELECT DATE_FORMAT(??, '%Y-%m-%d') AS dia, COUNT(*) AS total
           FROM ??
          GROUP BY dia
          ORDER BY dia`,
        [source.dateColumn, source.table]
    );

    const sinFecha = rows
        .filter((row) => !row.dia)
        .reduce((sum, row) => sum + Number(row.total), 0);
    const total = rows.reduce((sum, row) => sum + Number(row.total), 0);

    return {
        ...base,
        available: true,
        total,
        sinFecha,
        byDay: buildByDay(rows, dateKeys),
    };
};

const getStats = async (req, res) => {
    const requested = Number(req.query.days ?? 7);
    const days = requested === 0 || String(req.query.days).toLowerCase() === "all"
        ? 0
        : [7, 30].includes(requested) ? requested : 7;

    try {
        const dateKeys = buildDateKeys(days);
        const forms = [];
        for (const source of FORM_SOURCES) {
            forms.push(await formStats(source, dateKeys));
        }

        const dates = days
            ? dateKeys
            : [...new Set(forms.flatMap((form) => form.byDay.map((day) => day.date)))].sort();

        res.status(200).json({
            range: { days, from: dateKeys[0] ?? null, to: toDateKey(new Date()) },
            dates,
            forms,
        });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

export {
    getUsers,
    getUser,
    createUser,
    updateUser,
    changeRole,
    changeUserPassword,
    deleteUser,
    getStats,
};
