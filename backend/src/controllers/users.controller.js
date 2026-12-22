import pool from "../database.js";
import { toPublicUser, USER_SELECT, normalizeCi, statusToFlags } from "../lib/userMap.js";

/* Controller legacy: las rutas /api/users usan admin.controller.js.
   Se conserva actualizado al esquema `usuarios_sistema`. */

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
    const { id } = req.params;
    try {
        const [rows] = await pool.query(`${USER_SELECT} WHERE u.id_usuario = ?`, [id]);
        if (!rows.length) return res.status(404).json({ message: "user not found" });
        res.status(200).json(toPublicUser(rows[0]));
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

const createUser = async (req, res) => {
    const { rol_id, nombre, apellido, username, direccion_id, ci, correo, telefono, contrasena, estatus } = req.body;
    try {
        const flags = statusToFlags(estatus ?? "pendiente");
        const [result] = await pool.query(
            `INSERT INTO usuarios_sistema
                (id_rol, cedula, nombres, apellidos, correo_electronico, password_hash, estado_activo, verificado, telefono, usuario, direccion_dept_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [rol_id ?? 4, normalizeCi(ci), nombre, apellido, correo, contrasena, flags.estado_activo, flags.verificado, telefono, username ?? null, direccion_id ?? null]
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
        const flags = statusToFlags(estatus ?? "pendiente");
        const [result] = await pool.query(
            `UPDATE usuarios_sistema
                SET id_rol = ?, nombres = ?, apellidos = ?, usuario = ?, direccion_dept_id = ?,
                    cedula = ?, correo_electronico = ?, telefono = ?, estado_activo = ?, verificado = ?
              WHERE id_usuario = ?`,
            [rol_id ?? null, nombre, apellido, username ?? null, direccion_id ?? null, normalizeCi(ci), correo, telefono, flags.estado_activo, flags.verificado, id]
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
        const [result] = await pool.query("DELETE FROM usuarios_sistema WHERE id_usuario = ?", [id]);
        if (!result.affectedRows) return res.status(404).json({ message: "user not found" });
        res.status(200).json({ message: "usuario eliminado" });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "internal server error" });
    }
};

export { getUsers, getUser, createUser, updateUser, deleteUser };
