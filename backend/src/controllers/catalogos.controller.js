import pool from "../database.js";

/* Catalogos basicos del formulario SIROH. Todas las consultas van
   parametrizadas y los endpoints estan protegidos por authRequired. */

const getCuencas = async (req, res) => {
    console.log(req)
    try {
        const [rows] = await pool.query(
            "SELECT id, nombre FROM cuencas ORDER BY id"
        );
        res.status(200).json(rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "internal server error"});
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
             FROM subcuencas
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

const getEstados = async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id, codigo, nombre FROM estados ORDER BY nombre"
        );
        res.status(200).json(rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "internal server error" });
    }
};

/* Municipios, parroquias y sectores son jerarquicos: el filtro por la
   entidad padre es opcional para poder pedir el catalogo completo. */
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
        console.log(error);
        res.status(500).json({ message: "internal server error" });
    }
};

/* Parroquias es un catalogo independiente: no se filtra por subcuenca,
   pero si puede filtrarse por municipio. */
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
        console.log(error);
        res.status(500).json({ message: "internal server error" });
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
        console.log(error);
        res.status(500).json({ message: "internal server error" });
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
