import pool from "../database.js";

/* Catalogos basicos. Cuencas/subcuencas migradas a sh_cuencas/sh_subcuencas.
   Los catalogos territoriales (estados/municipios/parroquias/sectores) aún no
   existen como tablas en el esquema Postgres actual; se responden vacíos para
   no romper el frontend hasta que se definan. */

const safeEmpty = async (res, fallback = []) => res.status(200).json(fallback);

const getCuencas = async (_req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id, nombre FROM sh_cuencas ORDER BY id"
        );
        res.status(200).json(rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "internal server error" });
    }
};

const getSubcuencas = async (req, res) => {
    const { cuenca_id: cuencaId } = req.query;

    if (!cuencaId || Number.isNaN(Number(cuencaId))) {
        return res.status(400).json({ message: "cuenca_id is required" });
    }

    try {
        const [rows] = await pool.query(
            `SELECT id, nombre, codigo, abreviatura
             FROM sh_subcuencas
             WHERE cuenca_id = ?
             ORDER BY codigo, id`,
            [cuencaId]
        );
        res.status(200).json(rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "internal server error" });
    }
};

const getEstados = async (_req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id, codigo, nombre FROM estados ORDER BY nombre"
        );
        res.status(200).json(rows);
    } catch (error) {
        // tabla no migrada aún
        console.log(error.message);
        return safeEmpty(res);
    }
};

const getMunicipios = async (req, res) => {
    const { estado_id: estadoId } = req.query;
    try {
        let sql = "SELECT id, estado_id, codigo, nombre FROM municipios";
        const params = [];
        if (estadoId !== undefined && estadoId !== "") {
            if (Number.isNaN(Number(estadoId))) {
                return res.status(400).json({ message: "estado_id is invalid" });
            }
            sql += " WHERE estado_id = ?";
            params.push(estadoId);
        }
        sql += " ORDER BY nombre";
        const [rows] = await pool.query(sql, params);
        res.status(200).json(rows);
    } catch (error) {
        console.log(error.message);
        return safeEmpty(res);
    }
};

const getParroquias = async (req, res) => {
    const { municipio_id: municipioId } = req.query;
    try {
        let sql = "SELECT id, municipio_id, codigo, nombre FROM parroquias";
        const params = [];
        if (municipioId !== undefined && municipioId !== "") {
            if (Number.isNaN(Number(municipioId))) {
                return res.status(400).json({ message: "municipio_id is invalid" });
            }
            sql += " WHERE municipio_id = ?";
            params.push(municipioId);
        }
        sql += " ORDER BY nombre";
        const [rows] = await pool.query(sql, params);
        res.status(200).json(rows);
    } catch (error) {
        console.log(error.message);
        return safeEmpty(res);
    }
};

const getSectores = async (req, res) => {
    const { parroquia_id: parroquiaId } = req.query;
    try {
        let sql = "SELECT id, parroquia_id, codigo, nombre FROM sectores";
        const params = [];
        if (parroquiaId !== undefined && parroquiaId !== "") {
            if (Number.isNaN(Number(parroquiaId))) {
                return res.status(400).json({ message: "parroquia_id is invalid" });
            }
            sql += " WHERE parroquia_id = ?";
            params.push(parroquiaId);
        }
        sql += " ORDER BY nombre";
        const [rows] = await pool.query(sql, params);
        res.status(200).json(rows);
    } catch (error) {
        console.log(error.message);
        return safeEmpty(res);
    }
};

export {
    getCuencas,
    getSubcuencas,
    getEstados,
    getMunicipios,
    getParroquias,
    getSectores,
};
