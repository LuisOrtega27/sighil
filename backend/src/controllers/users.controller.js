import pool from "../database.js";

/* Controller legacy: las rutas /api/users usan admin.controller.js.
   Se conserva actualizado al esquema `usuarios` para evitar consultas obsoletas
   si vuelve a montarse en el futuro. */

const USER_COLUMNS = "id, rol_id, nombre, apellido, username, direccion_id, ci, correo, telefono, estatus, fcreacion";

const getUsers = async (_req, res) => {
    try {
        const [rows] = await pool.query(`SELECT ${USER_COLUMNS} FROM usuarios ORDER BY id`);
        res.status(200).json(rows);
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

const getUser = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await pool.query(
            `SELECT ${USER_COLUMNS} FROM usuarios WHERE id = ?`,
            [id]
        );
        if (!rows.length) return res.status(404).json({ message: "user not found" });
        res.status(200).json(rows[0]);
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

const createUser = async (req, res) => {
    const { rol_id, nombre, apellido, username, direccion_id, ci, correo, telefono, contrasena, estatus } = req.body;

    try {
        const [result] = await pool.query(
            `INSERT INTO usuarios
                (rol_id, nombre, apellido, username, direccion_id, ci, correo, telefono, contrasena, estatus)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [rol_id ?? null, nombre, apellido, username ?? null, direccion_id, ci, correo, telefono, contrasena, estatus ?? "pendiente"]
        );
        res.status(201).json({ id: result.insertId });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

const updateUser = async (req, res) => {
    const { id } = req.params;
    const { rol_id, nombre, apellido, username, direccion_id, ci, correo, telefono, estatus } = req.body;

    try {
        const [result] = await pool.query(
            `UPDATE usuarios
                SET rol_id = ?, nombre = ?, apellido = ?, username = ?, direccion_id = ?,
                    ci = ?, correo = ?, telefono = ?, estatus = ?
              WHERE id = ?`,
            [rol_id ?? null, nombre, apellido, username ?? null, direccion_id, ci, correo, telefono, estatus, id]
        );
        if (!result.affectedRows) return res.status(404).json({ message: "user not found" });
        res.status(200).json({ message: "usuario actualizado" });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

const deleteUser = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await pool.query("DELETE FROM usuarios WHERE id = ?", [id]);
        if (!result.affectedRows) return res.status(404).json({ message: "user not found" });
        res.status(200).json({ message: "usuario eliminado" });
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
    deleteUser
};
